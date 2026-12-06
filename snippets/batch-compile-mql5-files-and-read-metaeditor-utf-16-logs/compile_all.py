r"""Batch compile MQL5 files with MetaEditor and check each UTF-16 log.

Usage:
  python compile_all.py "C:\Program Files\MetaTrader 5\MetaEditor64.exe" "C:\YOUR_SOURCE_DIR"
  Optional third argument: an MQL5 folder to pass as /include.
"""
import re
import subprocess
import sys
from pathlib import Path

RESULT_RE = re.compile(r"Result:?\s*(\d+)\s+error\S*\s*,\s*(\d+)\s+warning", re.I)
ERROR_RE = re.compile(r"\)\s*:\s*error\s+\d+", re.I)
TIMEOUT_SECONDS = 300


def read_log(path):
    raw = Path(path).read_bytes()
    if raw[:2] in (b"\xff\xfe", b"\xfe\xff"):  # UTF-16 byte order mark
        return raw.decode("utf-16", errors="replace")
    encoding = "utf-16-le" if b"\x00" in raw[:64] else "utf-8"
    return raw.decode(encoding, errors="replace")


def parse_log(text):
    """Return (errors, warnings, error_lines). errors is None without a Result line."""
    error_lines = [ln.strip() for ln in text.splitlines() if ERROR_RE.search(ln)]
    matches = RESULT_RE.findall(text)
    if not matches:
        return None, None, error_lines
    errors, warnings = (int(n) for n in matches[-1])
    return errors, warnings, error_lines


def compile_one(metaeditor, src, log, include=None):
    log = Path(log)
    log.parent.mkdir(parents=True, exist_ok=True)
    log.unlink(missing_ok=True)  # a stale log must never count as a pass
    cmd = f'"{metaeditor}" /compile:"{src}" /log:"{log}"'
    if include:
        cmd += f' /include:"{include}"'
    result = {"file": str(src), "ok": False, "lines": []}
    try:
        subprocess.run(cmd, timeout=TIMEOUT_SECONDS)  # exit code ignored on purpose
    except subprocess.TimeoutExpired:
        return {**result, "reason": "timeout"}
    if not log.is_file():
        return {**result, "reason": "no log written"}
    errors, warnings, lines = parse_log(read_log(log))
    if errors is None:
        return {**result, "reason": "no Result line in log", "lines": lines}
    ok = errors == 0 and not lines
    return {**result, "ok": ok, "lines": lines,
            "reason": f"{errors} errors, {warnings} warnings"}


def main(metaeditor, source_dir, include=None):
    root = Path(source_dir).resolve()
    log_dir = root / "_compile_logs"
    sources = sorted(root.rglob("*.mq5"))
    failed = 0
    for src in sources:
        log = log_dir / ("__".join(src.relative_to(root).parts) + ".log")
        result = compile_one(metaeditor, src, log, include)
        print("PASS" if result["ok"] else "FAIL", result["file"], "-", result["reason"])
        for line in result["lines"]:
            print("   ", line)
        failed += not result["ok"]
    print(f"{len(sources) - failed}/{len(sources)} files compiled with 0 errors")
    return 1 if failed or not sources else 0


if __name__ == "__main__":
    if len(sys.argv) in (3, 4):
        sys.exit(main(*sys.argv[1:]))
    print("usage: python compile_all.py <MetaEditor64.exe> <source_dir> [include_dir]")
