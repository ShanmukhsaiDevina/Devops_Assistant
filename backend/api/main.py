# FastAPI service that proxies GitHub Actions and reuses your detector logic.

import os, io, zipfile, json, urllib.request, urllib.error, heapq, ssl, certifi
from fastapi import FastAPI, HTTPException, Body

from fastapi.middleware.cors import CORSMiddleware

# --- Load detector.py directly by path to avoid executing skills/explain/__init__.py (which imports opsdroid) ---
import importlib.util

REPO_ROOT = os.path.dirname(os.path.dirname(__file__))              # .../chatops-bot
DETECTOR_PATH = os.path.join(REPO_ROOT, "skills", "explain", "detector.py")
AI_HELPER_PATH = os.path.join(REPO_ROOT, "skills", "explain", "ai_helper.py")

spec = importlib.util.spec_from_file_location("detector_standalone", DETECTOR_PATH)
detector = importlib.util.module_from_spec(spec)
spec.loader.exec_module(detector)

ai_spec = importlib.util.spec_from_file_location("ai_helper_standalone", AI_HELPER_PATH)
ai_helper_mod = importlib.util.module_from_spec(ai_spec)
ai_spec.loader.exec_module(ai_helper_mod)

# Access functions/consts via the loaded module (no package __init__ executed)
detect = detector.detect
is_generic_title = detector.is_generic_title
SNIPPET_TAIL_LINES = detector.SNIPPET_TAIL_LINES
AIHelper = ai_helper_mod.AIHelper
# ---------------------------------------------------------------------------------------------------------------



def gh_req(url, token, as_bytes=False):
    headers = {
        "Authorization": f"Bearer {token}",
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
    }
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=60, context=ssl.create_default_context(cafile=certifi.where())) as r:
        return r.read() if as_bytes else json.loads(r.read().decode("utf-8"))

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("ALLOWED_ORIGIN", "*")],  # dev: allow all
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

TOKEN = os.getenv("GITHUB_TOKEN", "")
OWNER = os.getenv("GH_OWNER", "")
REPO  = os.getenv("GH_REPO", "")
LOG_TAIL_LINES = int(os.getenv("LOG_TAIL_LINES", "300"))  # keep default 300

def _fetch_logs(run_id: int):
    """Download and parse logs for a run.

    Returns dict with keys: combined(str), tail(str), snippet(str), size(int).
    """
    if not (TOKEN and OWNER and REPO):
        raise HTTPException(500, "Missing GITHUB_TOKEN / GH_OWNER / GH_REPO")
    url = f"https://api.github.com/repos/{OWNER}/{REPO}/actions/runs/{run_id}/logs"
    try:
        zip_bytes = gh_req(url, TOKEN, as_bytes=True)
        with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
            largest = heapq.nlargest(3, zf.infolist(), key=lambda i: i.file_size)
            combined = ""
            for f in largest:
                combined += zf.read(f).decode("utf-8", errors="replace") + "\n"
        lines = combined.splitlines()
        tail = "\n".join(lines[-LOG_TAIL_LINES:])
        snippet = "\n".join(lines[-SNIPPET_TAIL_LINES:])
        return {"combined": combined, "tail": tail, "snippet": snippet, "size": len(combined)}
    except urllib.error.HTTPError as e:
        raise HTTPException(e.code, e.read().decode("utf-8", errors="replace"))

@app.get("/health")
def health():
    return {"ok": True}

@app.get("/runs")
def list_runs(status: str = "failure", per_page: int = 10):
    if not (TOKEN and OWNER and REPO):
        raise HTTPException(500, "Missing GITHUB_TOKEN / GH_OWNER / GH_REPO")
    url = f"https://api.github.com/repos/{OWNER}/{REPO}/actions/runs?status={status}&per_page={per_page}"
    try:
        data = gh_req(url, TOKEN)
        out = []
        for r in data.get("workflow_runs", []):
            out.append({
                "id": r["id"],
                "name": r.get("name"),
                "html_url": r.get("html_url"),
                "status": r.get("status"),
                "conclusion": r.get("conclusion"),
                "created_at": r.get("created_at"),
                "head_branch": r.get("head_branch"),
            })
        return out
    except urllib.error.HTTPError as e:
        raise HTTPException(e.code, e.read().decode("utf-8", errors="replace"))

@app.get("/runs/{run_id}/logs")
def run_logs(run_id: int):
    logs = _fetch_logs(run_id)
    return {"tail": logs["tail"], "snippet": logs["snippet"], "size": logs["size"]}

@app.post("/explain")
def explain(payload: dict = Body(...)):
    raw = payload.get("rawLog", "")
    if not raw:
        raise HTTPException(400, "rawLog is required")
    title, advice = detect(raw)
    backend = "rule-based"
    fixes = [advice]
    
    # Always attempt AI explanation
    ai = AIHelper()
    try:
        ai_out = ai.summarize_logs(raw)
    except Exception:
        ai_out = {"ok": False}
    if ai_out.get("ok"):
        backend = ai_out.get("backend", "ai-powered")
        return {
            "title": ai_out.get("title") or title,
            "explanation": ai_out.get("explanation") or advice,
            "fixes": ai_out.get("fixes") or fixes,
            "backend": backend,
        }
    
    return {"title": title, "explanation": advice, "fixes": fixes, "backend": backend}

@app.get("/runs/{run_id}/analysis")
def analyze_run(run_id: int):
    """Fetch logs for a given run and return an explanation payload.

    This wraps the existing detector logic so the frontend can call
    `/runs/{id}/analysis` directly without having to send raw logs.
    """
    logs = _fetch_logs(run_id)  # may raise HTTPException
    raw = logs.get("snippet") or logs.get("tail") or ""
    if not raw:
        raise HTTPException(500, "No log content available for this run")
    title, advice = detect(raw)
    backend = "rule-based"
    fixes = [advice]
    
    # Always attempt AI explanation with combined logs
    ai = AIHelper()
    try:
        ai_out = ai.summarize_logs(logs.get("combined", raw))
    except Exception:
        ai_out = {"ok": False}
    if ai_out.get("ok"):
        backend = ai_out.get("backend", "ai-powered")
        return {
            "title": ai_out.get("title") or title,
            "explanation": ai_out.get("explanation") or advice,
            "fixes": ai_out.get("fixes") or fixes,
            "backend": backend,
        }
    
    return {"title": title, "explanation": advice, "fixes": fixes, "backend": backend}


@app.get("/runs/{run_id}/explain")
def explain_run(run_id: int):
    """Alias endpoint so `/runs/{id}/explain` behaves the same as `/runs/{id}/analysis`."""
    return analyze_run(run_id)

@app.get("/llm-test")
def llm_test():
    """Test endpoint to verify AIHelper integration with a hard-coded sample log."""
    fake_log = """
Step 3/5 : RUN npm install
 ---> Running in abc123
npm ERR! code ENOTFOUND
npm ERR! errno ENOTFOUND
npm ERR! network request to https://registry.npmjs.org/fake-package failed
Error: Process completed with exit code 1.
"""
    try:
        ai = AIHelper()
        result = ai.summarize_logs(fake_log)
        return result
    except Exception as e:
        raise HTTPException(500, f"AIHelper test failed: {type(e).__name__}: {e}")