# skills/explain/detector.py
# Standalone detector used by both the API and the Opsdroid skill.
# NOTE: no imports from opsdroid here!

import re

SNIPPET_TAIL_LINES = 40

_RULES = [
    (r"Traceback \(most recent call last\)", "Python exception",
     "A Python traceback was detected. Check the last exception line and fix the root cause (missing import/path/None)."),
    (r"ModuleNotFoundError: ([\w\.\-]+)", "Python module not found",
     "Install the missing package (e.g., `pip install {0}`) or add it to your requirements."),
    (r"pytest (?:FAILURES|ERRORS)", "Pytest failures",
     "Unit tests failed. Re-run locally with `pytest -q` and fix the failing tests."),
    (r"AssertionError(:.*)?", "Assertion in tests",
     "An assertion failed. Compare expected vs actual in the lines above."),
    (r"npm ERR! (?P<err>.*)", "npm error",
     "An npm command failed. Read the first npm ERR! lines; try `npm ci` to reset dependencies."),
    (r"command not found: ([\w\-\_\.]+)", "Command not found",
     "The CI runner couldn’t find this command. Install it or add it to PATH."),
    (r"No such file or directory: ['\"]?([^'\"]+)['\"]?", "Missing file/path",
     "A required file/path is missing. Verify the path and ensure it is checked out or generated."),
    (r"Permission denied", "Permission denied",
     "A file/command lacked permissions. Use `chmod +x` for scripts or adjust permissions."),
    (r"exit\s+1\b", "Process exited with code 1",
     "Generic failure. Look a few lines above for the real error."),
]

def detect(text: str):
    """Return (title, advice) for the first matching rule, else a generic suggestion."""
    for pat, title, advice in _RULES:
        m = re.search(pat, text, flags=re.IGNORECASE | re.MULTILINE)
        if m:
            captured = ""
            if m.groups():
                for g in m.groups():
                    if g:
                        captured = str(g).strip(": ").strip()
                        break
            if "{0}" in advice and captured:
                advice = advice.format(captured)
            return title, advice
    return ("Couldn't auto-detect the exact cause",
            "Scan the last lines above for the first clear error. Next: enable the LLM summary for a concise explanation.")

def is_generic_title(title: str) -> bool:
    """True when detection is generic/uncertain."""
    t = (title or "").lower()
    return "auto-detect" in t and "cause" in t