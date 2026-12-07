import uuid

import asyncpg

from repoguard_worker.schemas.audit import AuditReport
from repoguard_worker.schemas.events import JobStatus

_SET_STATUS = """
UPDATE "AuditJob"
SET status = $2::"JobStatus", error = $3, "updatedAt" = now()
WHERE id = $1
"""

_INSERT_FINDING = """
INSERT INTO "Finding"
  (id, "jobId", "filePath", "lineNumber", severity, category,
   title, explanation, "suggestedFix")
VALUES ($1, $2, $3, $4, $5::"Severity", $6::"Category", $7, $8, $9)
"""

_COMPLETE_JOB = """
UPDATE "AuditJob"
SET status = 'COMPLETED', "riskScore" = $2, summary = $3,
    error = NULL, "updatedAt" = now()
WHERE id = $1
"""


class FindingsRepo:
    """All SQL for audit results lives here. Prisma owns the schema."""

    def __init__(self, pool: asyncpg.Pool) -> None:
        self._pool = pool

    async def set_status(
        self, job_id: str, status: JobStatus, error: str | None = None
    ) -> None:
        await self._pool.execute(_SET_STATUS, job_id, status.value, error)

    async def save_report(self, job_id: str, report: AuditReport) -> None:
        rows = [
            (
                str(uuid.uuid4()),
                job_id,
                f.file_path,
                f.line_number,
                f.severity.value,
                f.category.value,
                f.title,
                f.explanation,
                f.suggested_fix,
            )
            for f in report.findings
        ]
        async with self._pool.acquire() as conn, conn.transaction():
            # Delete first, so a retried job never saves duplicate findings.
            await conn.execute('DELETE FROM "Finding" WHERE "jobId" = $1', job_id)
            if rows:
                await conn.executemany(_INSERT_FINDING, rows)
            await conn.execute(_COMPLETE_JOB, job_id, report.risk_score, report.summary)