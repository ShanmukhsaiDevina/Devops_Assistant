"""Rule-based CI log failure detector.

This module is the SINGLE SOURCE of rule-based detection logic for both:
    * FastAPI endpoints (loaded via importlib without executing opsdroid code)
    * Opsdroid ChatOps skills (should import from here instead of redefining rules)

Keep the public surface minimal and stable:
    - SNIPPET_TAIL_LINES (int): how many trailing lines we consider a short snippet
    - detect(text) -> (title, advice)
    - is_generic_title(title) -> bool

Adding new patterns:
    Append to _RULES in order of specificity. Earlier rules win. Prefer
    anchored or distinctive substrings to avoid false positives. If advice
    needs captured text, use a capture group and "{0}" placeholder.

Generic fallback:
    When no rules match, detect() returns a title containing the phrase
    "Couldn't auto-detect the exact cause". is_generic_title() relies on these
    substrings ("auto-detect" + "cause") so keep them intact when editing.

NOTE: Avoid importing opsdroid or other heavy dependencies here.
"""

import re

SNIPPET_TAIL_LINES = 40  # Exported constant used by log endpoints/snippet extraction

_RULES = [  # (regex, title, advice)
    # High-specificity Python errors
    (r"Traceback \(most recent call last\)", "Python exception",
     "A Python traceback was detected. Check the last exception line and fix the root cause (missing import/path/None)."),
    (r"ModuleNotFoundError: ([\w\.\-]+)", "Python module not found",
     "Install the missing package (e.g., `pip install {0}`) or add it to your requirements."),
    # Pip distribution errors (added)
    (r"Could not find a version that satisfies the requirement ([\w\.\-]+)", "Python package not found on index",
     "Package `{0}` is not published (typo or private). Verify the name or add the correct source index."),
    (r"No matching distribution found for ([\w\.\-]+)", "No matching distribution",
     "No build found for `{0}` (platform/version mismatch or typo). Check PyPI name and Python version."),
    # Test failures
    (r"pytest (?:FAILURES|ERRORS)", "Pytest failures",
     "Unit tests failed. Re-run locally with `pytest -q` and fix the failing tests."),
    (r"AssertionError(:.*)?", "Assertion in tests",
     "An assertion failed. Compare expected vs actual in the lines above."),
    # npm and command issues
    (r"npm ERR! (?P<err>.*)", "npm error",
     "An npm command failed. Read the first npm ERR! lines; try `npm ci` to reset dependencies."),
    (r"command not found: ([\w\-\_\.]+)", "Command not found",
     "The CI runner couldn’t find this command. Install it or add it to PATH."),
    # Shell command missing in Docker build (added)
    (r"/bin/sh: .*: not found", "Shell command not found",
     "A command in the Docker build isn’t installed. Install the package or correct the command name."),
    # File/path and permission issues
    (r"No such file or directory: ['\"]?([^'\"]+)['\"]?", "Missing file/path",
     "A required file/path is missing. Verify the path and ensure it is checked out or generated."),
    (r"Permission denied", "Permission denied",
     "A file/command lacked permissions. Use `chmod +x` for scripts or adjust permissions."),
    # Docker build non-zero code (added)
    (r"returned a non-zero code: (\d+)", "Docker build failed",
     "Docker build exited with code {0}. Inspect the failing RUN step above."),
    # Flake8 style violations (added) - multiline start-of-line pattern
    (r"^[^:\n]+:\d+:\d+:\s+E\d{3}\b.*", "Flake8 style violations",
     "Flake8 reported style errors (E-codes). Fix listed lines or run `flake8 .` locally to see all issues."),
    # Generic exit code fallback (replaces old exit\s+1 rule)
    (r"exit code (\d+)", "Process exited with code {0}",
     "CI step ended with code {0}. Review the preceding error lines for the root cause."),
]

def detect(text: str):
    """Return (title, advice) for the first matching rule, else a generic suggestion.

    The first matching pattern short-circuits further evaluation. For performance
    on large logs this is acceptable because we only inspect a limited tail/snippet.
    """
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
    """Return True when detection result is generic / uncertain.

    Implementation detail: we look for the substrings "auto-detect" AND "cause".
    If the fallback title text changes, update this predicate AND downstream
    AI-triggering code which depends on it.
    """
    t = (title or "").lower()
    return "auto-detect" in t and "cause" in t