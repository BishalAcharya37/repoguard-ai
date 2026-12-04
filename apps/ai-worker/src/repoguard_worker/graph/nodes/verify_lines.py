from __future__ import annotations

from dataclasses import dataclass

from repoguard_worker.schemas.audit import AuditReport
from repoguard_worker.services.diff_parser import line_in_diff, parse_diff


@dataclass(frozen=True)
class VerifyResult:
    report: AuditReport
    dropped: int


def verify_findings(report: AuditReport, diff: str) -> VerifyResult:
    """Keep only findings whose file and line really exist in the diff.

    Pure Python, zero tokens. Everything else is dropped and counted.
    """
    files = parse_diff(diff)
    kept = [f for f in report.findings if line_in_diff(files, f.file_path, f.line_number)]
    return VerifyResult(
        report=report.model_copy(update={"findings": kept}),
        dropped=len(report.findings) - len(kept),
    )