from repoguard_worker.graph.nodes.verify_lines import verify_findings
from repoguard_worker.schemas.audit import AuditReport, Category, Finding, Severity
from repoguard_worker.services.diff_parser import parse_diff


def make_diff(*lines: str) -> str:
    return "\n".join(lines) + "\n"


def finding(path: str, line: int) -> Finding:
    return Finding(
        file_path=path,
        line_number=line,
        severity=Severity.HIGH,
        category=Category.SECURITY,
        title="t",
        explanation="e",
        suggested_fix="f",
    )


def report(*findings: Finding) -> AuditReport:
    return AuditReport(risk_score=50, summary="s", findings=list(findings))


SIMPLE = make_diff(
    "diff --git a/a.py b/a.py",
    "--- a/a.py",
    "+++ b/a.py",
    "@@ -1,2 +1,3 @@",
    " x",
    "+y",
    " z",
)

MULTI_HUNK = make_diff(
    "diff --git a/m.py b/m.py",
    "--- a/m.py",
    "+++ b/m.py",
    "@@ -1,2 +1,2 @@",
    " a",
    "-b",
    "+B",
    "@@ -10,2 +10,3 @@",
    " x",
    "+y",
    " z",
)

RENAMED = make_diff(
    "diff --git a/old.py b/new.py",
    "similarity index 90%",
    "rename from old.py",
    "rename to new.py",
    "--- a/old.py",
    "+++ b/new.py",
    "@@ -1,1 +1,2 @@",
    " a",
    "+b",
)


def test_valid_line_is_kept() -> None:
    result = verify_findings(report(finding("a.py", 2)), SIMPLE)
    assert len(result.report.findings) == 1
    assert result.dropped == 0


def test_line_outside_every_hunk_is_dropped() -> None:
    result = verify_findings(report(finding("a.py", 99)), SIMPLE)
    assert result.report.findings == []
    assert result.dropped == 1


def test_unknown_file_is_dropped() -> None:
    result = verify_findings(report(finding("nope.py", 1)), SIMPLE)
    assert result.dropped == 1


def test_renamed_file_uses_new_path() -> None:
    kept = verify_findings(report(finding("new.py", 2)), RENAMED)
    old = verify_findings(report(finding("old.py", 2)), RENAMED)
    assert kept.dropped == 0
    assert old.dropped == 1


def test_multiple_hunks() -> None:
    r = report(finding("m.py", 2), finding("m.py", 11), finding("m.py", 5))
    result = verify_findings(r, MULTI_HUNK)
    assert [f.line_number for f in result.report.findings] == [2, 11]
    assert result.dropped == 1


def test_parser_tracks_added_and_context_lines() -> None:
    fd = parse_diff(MULTI_HUNK)["m.py"]
    assert fd.added_lines == {2, 11}
    assert fd.new_lines == {1, 2, 10, 11, 12}