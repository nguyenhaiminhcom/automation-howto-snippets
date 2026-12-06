"""Tests for compile_all.py. MetaEditor is not run: subprocess.run is replaced by a fake
that writes the log MetaEditor would write (UTF-16 LE with a byte order mark)."""
import io
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import compile_all  # noqa: E402

PASS_LOG = "x.mq5 : information: compiling\r\nResult: 0 errors, 0 warnings, 120 msec elapsed\r\n"
FAIL_LOG = ("x.mq5(12,5) : error 256: undeclared identifier 'foo'\r\n"
            "Result: 1 errors, 2 warnings, 98 msec elapsed\r\n")


def fake_metaeditor(log_text_for):
    def run(cmd, timeout):
        log = cmd.split('/log:"', 1)[1].split('"', 1)[0]
        src = cmd.split('/compile:"', 1)[1].split('"', 1)[0]
        text = log_text_for(Path(src).name)
        if text is not None:
            Path(log).write_bytes(b"\xff\xfe" + text.encode("utf-16-le"))
    return run


class ReadAndParse(unittest.TestCase):
    def test_reads_utf16_with_and_without_bom_and_utf8(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "a.log"
            for raw in (b"\xff\xfe" + PASS_LOG.encode("utf-16-le"), PASS_LOG.encode("utf-16-le"), PASS_LOG.encode("utf-8")):
                p.write_bytes(raw)
                self.assertIn("Result: 0 errors", compile_all.read_log(p))

    def test_parse_result_and_error_lines(self):
        self.assertEqual(compile_all.parse_log(PASS_LOG), (0, 0, []))
        errors, warnings, lines = compile_all.parse_log(FAIL_LOG)
        self.assertEqual((errors, warnings), (1, 2))
        self.assertEqual(len(lines), 1)
        self.assertEqual(compile_all.parse_log("no result here"), (None, None, []))


class Main(unittest.TestCase):
    def run_main(self, log_text_for):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / "Experts").mkdir()
            for name in ("Good.mq5", "Bad.mq5", "Silent.mq5"):
                (root / "Experts" / name).write_text("// source", encoding="utf-8")
            out = io.StringIO()
            with mock.patch.object(compile_all.subprocess, "run", fake_metaeditor(log_text_for)), redirect_stdout(out):
                code = compile_all.main("MetaEditor64.exe", d)
            return code, out.getvalue()

    def test_reports_pass_fail_and_missing_log(self):
        logs = {"Good.mq5": PASS_LOG, "Bad.mq5": FAIL_LOG, "Silent.mq5": None}
        code, out = self.run_main(logs.get)
        self.assertEqual(code, 1)
        self.assertRegex(out, r"PASS .*Good\.mq5 - 0 errors, 0 warnings")
        self.assertRegex(out, r"FAIL .*Bad\.mq5 - 1 errors, 2 warnings")
        self.assertRegex(out, r"FAIL .*Silent\.mq5 - no log written")
        self.assertIn("1/3 files compiled with 0 errors", out)

    def test_all_pass_returns_zero(self):
        code, out = self.run_main(lambda name: PASS_LOG)
        self.assertEqual(code, 0)
        self.assertIn("3/3 files compiled", out)


if __name__ == "__main__":
    unittest.main()
