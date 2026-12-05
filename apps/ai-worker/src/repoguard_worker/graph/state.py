from typing import TypedDict

from repoguard_worker.schemas.audit import AuditReport


class AuditState(TypedDict):
    diff: str
    report: AuditReport | None
    dropped: int