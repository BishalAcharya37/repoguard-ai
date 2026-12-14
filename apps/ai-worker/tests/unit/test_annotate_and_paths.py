import logging
import re

import pytest

from repoguard_worker.graph.nodes.verify_lines import verify_findings
from repoguard_worker.schemas.audit import AuditReport, Category, Finding, Severity
from repoguard_worker.services.diff_parser import annotate_diff, parse_diff


def make_diff(*lines: str) -> str:
    return "\n".join(lines) + "\n"


NEW_FILES = make_diff(
    "diff --git a/demo/db.ts b/demo/db.ts",
    "new file mode 100644",
    "index 0000000..1111111",
    "--- /dev/null",
    "+++ b/demo/db.ts",
    "@@ -0,0 +1,2 @@",
    "+export const a = 1;",
    "+export const b = 2;",
    "diff --git a/demo/users.ts b/demo/users.ts",
    "new file mode 100644",
    "index 0000000..2222222",
    "--- /dev/null",
    "+++ b/demo/users.ts",
    "@@ -0,0 +1,3 @@",
    "+import { db } from './db';",
    "+const q = 'x' + name;",
    "+send(q);",
)

MIXED = make_diff(
    "diff --git a/m.py b/m.py",
    "--- a/m.py",
    "+++ b/m.py",
    "@@ -1,3 +1,3 @@",
    " a",
    "-b",
    "+B",
    " c",
    "@@ -10,2 +10,3 @@",
    " x",
    "+y",
    " z",
)


def finding(path: str, line: int) -> Finding:
    return Finding(
        file_path=path,
        line_number=line,
        severity=Severity.CRITICAL,
        category=Category.SECURITY,
        title="t",
        explanation="e",
        suggested_fix="f",
    )


def report(*findings: Finding) -> AuditReport:
    return AuditReport(risk_score=50, summary="s", findings=list(findings))


def test_new_file_hunk_lines_are_parsed_per_file() -> None:
    files = parse_diff(NEW_FILES)
    assert files["demo/db.ts"].added_lines == {1, 2}
    assert files["demo/users.ts"].added_lines == {1, 2, 3}


def test_annotate_prefixes_real_line_numbers_and_file_marker() -> None:
    lines = annotate_diff(NEW_FILES).splitlines()
    assert "=== FILE: demo/users.ts ===" in lines
    assert "    2 +const q = 'x' + name;" in lines


def test_annotated_numbers_match_the_parser() -> None:
    files = parse_diff(MIXED + NEW_FILES)
    numbered: dict[str, set[int]] = {}
    added: dict[str, set[int]] = {}
    current = ""
    for line in annotate_diff(MIXED + NEW_FILES).splitlines():
        marker = re.match(r"^=== FILE: (.+) ===$", line)
        if marker:
            current = marker.group(1)
            continue
        m = re.match(r"^ *(\d+) ([ +])", line)
        if m:
            n = int(m.group(1))
            numbered.setdefault(current, set()).add(n)
            if m.group(2) == "+":
                added.setdefault(current, set()).add(n)
    for path, fd in files.items():
        assert numbered[path] == fd.new_lines
        assert added[path] == fd.added_lines


def test_stray_b_prefix_is_normalized() -> None:
    result = verify_findings(report(finding("b/demo/users.ts", 2)), NEW_FILES)
    assert result.dropped == 0
    assert result.report.findings[0].file_path == "demo/users.ts"


def test_prefix_does_not_rescue_a_bad_line() -> None:
    result = verify_findings(report(finding("b/demo/users.ts", 99)), NEW_FILES)
    assert result.dropped == 1


def test_prefix_does_not_rescue_an_unknown_file() -> None:
    result = verify_findings(report(finding("b/demo/nope.ts", 1)), NEW_FILES)
    assert result.dropped == 1


def test_drop_is_logged(caplog: pytest.LogCaptureFixture) -> None:
    with caplog.at_level(logging.WARNING):
        verify_findings(report(finding("demo/users.ts", 99)), NEW_FILES)
    assert "reason=line_not_in_diff" in caplog.text
    assert "line_number=99" in caplog.text
    assert "valid_lines=1-3" in caplog.text