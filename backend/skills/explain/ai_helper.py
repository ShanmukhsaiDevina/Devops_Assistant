"""AIHelper: LLM-backed CI failure summarization.

Used as a fallback when rule-based detection (see `detector.py`) is generic/uncertain.

Integration points:
    * Opsdroid ChatOps skill (interactive /explain command)
    * FastAPI endpoints `/explain` and `/runs/{id}/analysis` (only invoked when
        `is_generic_title(title)` returns True)

Public contract:
    AIHelper().summarize_logs(full_log_text: str) -> dict with keys:
        ok (bool)              True when model produced a usable answer
        backend (str)          "ollama" | "openai" (selected backend)
        title (str)            One-line root cause summary (may be heuristic)
        explanation (str)      2–3 sentence elaboration
        fixes (list[str])      Actionable bullet list (0+ items)
        raw (str)              Original model output (for debugging)
        reason (str|None)      Failure reason when ok=False

Non-intrusive improvements: adjust environment variables to tune context
length, tokens, temperature without modifying code. Keep function signatures
stable; API depends on them.
"""

from __future__ import annotations
import os
import json
import time
from typing import Dict, Any, Optional, Tuple

import requests

DEFAULT_BACKEND = os.getenv("LLM_BACKEND", "ollama").strip().lower()  # "ollama" | "openai"
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.1:8b")
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
OPENAI_BASE_URL = os.getenv("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")

# Where to reach Ollama. Works for local or dockerized setups:
# - host machine: http://127.0.0.1:11434
# - docker-to-host on mac/win: http://host.docker.internal:11434
OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://127.0.0.1:11434").rstrip("/")

# Hard safety/timeouts so the bot stays responsive
REQUEST_TIMEOUT_SECS = float(os.getenv("LLM_TIMEOUT_SECS", "12"))  # per HTTP request
OVERALL_BUDGET_SECS = float(os.getenv("LLM_BUDGET_SECS", "15"))   # entire summarize call

# Tunables for the summary
MAX_LAST_LINES = int(os.getenv("LLM_LOG_TAIL_LINES", "300"))  # keep costs low, keep context tight
MAX_TOKENS = int(os.getenv("LLM_MAX_TOKENS", "350"))          # short, actionable output
TEMPERATURE = float(os.getenv("LLM_TEMPERATURE", "0.2"))

SYSTEM_PROMPT = (
    "You are a DevOps assistant embedded in a ChatOps bot. "
    "Given raw CI logs, produce a terse, developer-facing explanation of the MOST LIKELY failure cause, "
    "and 2–4 concrete fix steps. "
    "Be specific, avoid fluff, and reference exact errors/paths if visible. "
    "Output must use plain text section markers exactly as: "
    "Title: <one-line root cause>\\n"
    "Explanation: <2–3 sentences>\\n"
    "Suggested Fixes:\\n"
    "- <bullet>\\n"
    "- <bullet>\\n"
    "- <bullet (optional)> "
    "(No bold/Markdown for the headers; use dash bullets.)"
)

USER_PROMPT_TEMPLATE = """Summarize the CI failure from the final ~{tail_lines} log lines.

CONTEXT:
- CI provider: GitHub Actions (typical)
- Audience: developers
- Output format:
  Title: <one-line root cause>
  Explanation: <2–3 sentences>
  Suggested Fixes:
  - <bullet>
  - <bullet>
  - <bullet (optional)>

LOG TAIL START
{log_tail}
LOG TAIL END
"""

class AIHelper:
    def __init__(self,
                 backend: Optional[str] = None,
                 ollama_model: Optional[str] = None,
                 openai_model: Optional[str] = None):
        self.backend = (backend or DEFAULT_BACKEND).lower()
        self.ollama_model = ollama_model or OLLAMA_MODEL
        self.openai_model = openai_model or OPENAI_MODEL

    # Public API
    def summarize_logs(self, full_log_text: str) -> Dict[str, Any]:
        """Return dict with keys: ok(bool), title(str), explanation(str), fixes(list[str]), raw(str), backend(str), reason(str|None)."""
        start = time.time()
        log_tail = self._last_n_lines(full_log_text, MAX_LAST_LINES)

        prompt = USER_PROMPT_TEMPLATE.format(tail_lines=MAX_LAST_LINES, log_tail=log_tail)

        try:
            if self.backend == "openai":
                if not OPENAI_API_KEY:
                    return self._fail("OPENAI_API_KEY not set but LLM_BACKEND=openai")
                text = self._call_openai_chat(SYSTEM_PROMPT, prompt,
                                              timeout=REQUEST_TIMEOUT_SECS,
                                              overall_deadline=start + OVERALL_BUDGET_SECS)
                return self._postprocess(text, backend="openai")

            # default: ollama
            text = self._call_ollama_chat(SYSTEM_PROMPT, prompt,
                                          timeout=REQUEST_TIMEOUT_SECS,
                                          overall_deadline=start + OVERALL_BUDGET_SECS)
            return self._postprocess(text, backend="ollama")

        except requests.Timeout:
            return self._fail("llm_timeout")
        except Exception as e:
            return self._fail(f"llm_error: {type(e).__name__}: {e}")

    # ---------------- internal helpers ----------------

    def _last_n_lines(self, s: str, n: int) -> str:
        if not s:
            return ""
        # efficient tail without splitting entire giant string if possible
        # but simple splitlines is fine for logs up to a few MB
        lines = s.splitlines()[-n:]
        return "\n".join(lines)

    def _deadline_left(self, overall_deadline: float) -> float:
        return max(0.0, overall_deadline - time.time())

    def _call_ollama_chat(self, system: str, user: str, timeout: float, overall_deadline: float) -> str:
        """
        POST /api/chat
        {
          "model":"llama3.1:8b",
          "messages":[{"role":"system","content":...},{"role":"user","content":...}],
          "stream":false,
          "options":{"temperature":0.2}
        }
        """
        # if we’re out of budget, bail fast
        if self._deadline_left(overall_deadline) <= 0.05:
            raise requests.Timeout("overall budget exhausted before Ollama call")

        url = f"{OLLAMA_HOST}/api/chat"
        payload = {
            "model": self.ollama_model,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user}
            ],
            "stream": False,
            "options": {
                "temperature": TEMPERATURE
            }
        }
        resp = requests.post(url, json=payload, timeout=min(timeout, self._deadline_left(overall_deadline)))
        resp.raise_for_status()
        data = resp.json()
        # Ollama returns {"message":{"role":"assistant","content":"..."}, ...}
        message = data.get("message", {})
        return message.get("content", "").strip()

    def _call_openai_chat(self, system: str, user: str, timeout: float, overall_deadline: float) -> str:
        """
        POST https://api.openai.com/v1/chat/completions
        Headers: Authorization: Bearer <key>
        JSON: {model, messages, temperature, max_tokens}
        """
        if self._deadline_left(overall_deadline) <= 0.05:
            raise requests.Timeout("overall budget exhausted before OpenAI call")

        url = f"{OPENAI_BASE_URL}/chat/completions"
        headers = {
            "Authorization": f"Bearer {OPENAI_API_KEY}",
            "Content-Type": "application/json",
        }
        payload = {
            "model": self.openai_model,
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": user}
            ],
            "temperature": TEMPERATURE,
            "max_tokens": MAX_TOKENS,
        }
        resp = requests.post(url, headers=headers, json=payload, timeout=min(timeout, self._deadline_left(overall_deadline)))
        resp.raise_for_status()
        data = resp.json()
        # OpenAI returns choices[0].message.content
        choices = data.get("choices") or []
        if not choices:
            return ""
        content = choices[0].get("message", {}).get("content", "")
        return (content or "").strip()

    def _postprocess(self, text: str, backend: str) -> Dict[str, Any]:
        """
        Parse the assistant text into {title, explanation, fixes}.
        We accept free-form but try to split by headings.
        """
        if not text:
            return self._fail("empty_llm_response", backend=backend)

        title, explanation, fixes = self._extract_sections(text)

        # Light normalization for cosmetic suffixes the model sometimes adds
        t = (title or "").strip()
        if "dependency" in t.lower() and t.lower().endswith(" installed"):
            t = t[: -len(" installed")].rstrip()
        title = t

        return {
            "ok": True,
            "backend": backend,
            "title": title or "Possible CI Failure Cause",
            "explanation": explanation or text.strip(),
            "fixes": fixes or [],
            "raw": text.strip(),
            "reason": None
        }

    def _extract_sections(self, text: str) -> Tuple[str, str, list]:
        # Tolerant to Markdown formatting like **Title:** and bullets starting with -, •, or *
        title, explanation = "", ""
        fixes = []

        def strip_md(s: str) -> str:
            # remove simple Markdown emphasis characters and extra whitespace
            s = s.strip()
            # remove surrounding ** or * tokens commonly used for bold/italics
            while s.startswith("*"):
                s = s[1:].lstrip()
            while s.endswith("*"):
                s = s[:-1].rstrip()
            s = s.replace("**", "")
            return s.strip()

        lines = [l.rstrip() for l in text.splitlines() if l.strip()]
        buf = []
        current = None

        def flush_buf_to(field):
            nonlocal title, explanation, fixes, buf
            content = "\n".join(buf).strip()
            if not content:
                buf = []
                return
            if field == "title" and not title:
                title = content
            elif field == "explanation" and not explanation:
                explanation = content
            elif field == "fixes" and content:
                for b in content.splitlines():
                    b = b.strip()
                    # normalize bullet markers
                    if b.startswith(("-", "•", "*")):
                        b = b[1:].strip()
                    if b:
                        fixes.append(b)
            buf = []

        for raw in lines:
            cleaned = strip_md(raw)
            low = cleaned.lower()

            if low.startswith("title:"):
                flush_buf_to(current or "explanation")
                current = "title"
                buf = [cleaned.split(":", 1)[1].strip()]
                continue

            if low.startswith("explanation:"):
                flush_buf_to(current or "title")
                current = "explanation"
                buf = [cleaned.split(":", 1)[1].strip()]
                continue

            # allow "Suggested Fixes" with or without colon
            if low.startswith("suggested fixes"):
                flush_buf_to(current or "explanation")
                current = "fixes"
                after = ""
                if ":" in cleaned:
                    after = cleaned.split(":", 1)[1].strip()
                buf = [after] if after else []
                continue

            # bullets (accept -, •, or *)
            if cleaned.startswith(("-", "•", "*")):
                if current != "fixes":
                    flush_buf_to(current or "explanation")
                    current = "fixes"
                    buf = []
                buf.append(cleaned)
                continue

            # Otherwise accumulate into current section
            buf.append(cleaned)

        flush_buf_to(current or "explanation")

        if not title and lines:
            # Fallback: take the first non-empty, de-markdowned line as a title
            title = strip_md(lines[0])[:120]

        return title.strip(), explanation.strip(), fixes

    def _fail(self, reason: str, backend: Optional[str] = None) -> Dict[str, Any]:
        return {
            "ok": False,
            "backend": backend or self.backend,
            "title": "",
            "explanation": "",
            "fixes": [],
            "raw": "",
            "reason": reason
        }