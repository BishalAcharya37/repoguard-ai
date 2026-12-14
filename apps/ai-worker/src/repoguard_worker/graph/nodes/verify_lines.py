from __future__ import annotations

import logging
from dataclasses import dataclass

from repoguard_worker.schemas.audit import AuditReport, Finding
from repoguard_worker.services.diff_parser import FileDiff, line_in_diff, parse_diff

logger = logging.getLogger(__name__)

_PATH_PREFIXES = ("b/", "a/", "./")
_MAX_FILES_LOGGED = 10


@dataclass(frozen=True)
class VerifyResult:
    report: AuditReport
    dropped: int


def _resolve_path(files: dict[str, FileDiff], raw: str) -> str | None:
    """Return the real diff path for a model-supplied path, or None.

    An exact match always wins. A stray "b/", "a/" or "./" prefix is stripped only
    if the result is a file that really exists in the diff.
    """
    path = raw.strip()
    if path in files:
        return path
    for prefix in _PATH_PREFIXES:
        if path.startswith(prefix) and path[len(prefix) :] in files:
            return path[len(prefix) :]
    return None


def _log_drop(
    finding: Finding, reason: str, files: dict[str, FileDiff], resolved: str | None
) -> None:
    valid = ""
    if resolved is not None and files[resolved].new_lines:
        lines = files[resolved].new_lines
        valid = f"{min(lines)}-{max(lines)}"
    logger.warning(
        "verifier dropped finding reason=%s file_path=%s line_number=%d title=%s "
        "valid_lines=%s known_files=%s",
        reason,
        finding.file_path,
        finding.line_number,
        finding.title,
        valid,
        list(files)[:_MAX_FILES_LOGGED],
    )


def verify_findings(report: AuditReport, diff: str) -> VerifyResult:
    """Keep only findings whose file and line really exist in the diff.

    Pure Python, zero tokens. Everything else is dropped, logged and counted.
    """
    files = parse_diff(diff)
    kept: list[Finding] = []
    for finding in report.findings:
        path = _resolve_path(files, finding.file_path)
        if path is None:
            _log_drop(finding, "unknown_file", files, None)
            continue
        if not line_in_diff(files, path, finding.line_number):
            _log_drop(finding, "line_not_in_diff", files, path)
            continue
        if path != finding.file_path:
            finding = finding.model_copy(update={"file_path": path})
        kept.append(finding)
    return VerifyResult(
        report=report.model_copy(update={"findings": kept}),
        dropped=len(report.findings) - len(kept),
    )