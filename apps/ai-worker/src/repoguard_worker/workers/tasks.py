from typing import Any

import structlog
from arq.connections import ArqRedis

from repoguard_worker.repositories.findings_repo import FindingsRepo
from repoguard_worker.schemas.audit import JobRequest
from repoguard_worker.schemas.events import JobEvent, JobStatus, channel_for
from repoguard_worker.services.audit_service import AuditService

log = structlog.get_logger()


async def _publish(redis: ArqRedis, event: JobEvent) -> None:
    await redis.publish(channel_for(event.job_id), event.model_dump_json())


async def run_audit(ctx: dict[str, Any], payload: dict[str, Any]) -> None:
    job = JobRequest.model_validate(payload)
    repo: FindingsRepo = ctx["repo"]
    service: AuditService = ctx["audit_service"]
    redis: ArqRedis = ctx["redis"]
    logger = log.bind(job_id=job.job_id, repo=job.repo_name, pr=job.pr_number)

    try:
        await repo.set_status(job.job_id, JobStatus.ANALYZING)
        await _publish(redis, JobEvent(job_id=job.job_id, status=JobStatus.ANALYZING))

        result = await service.audit(job.diff)

        # Save first, publish second: the DB is the source of truth for late SSE clients.
        await repo.save_report(job.job_id, result.report)
        await _publish(
            redis,
            JobEvent(
                job_id=job.job_id,
                status=JobStatus.COMPLETED,
                risk_score=result.report.risk_score,
            ),
        )
        logger.info(
            "audit_completed",
            findings=len(result.report.findings),
            dropped=result.dropped,
            cached=result.cached,
        )
    except Exception as exc:
        logger.exception("audit_failed")
        # Only the error type goes to the DB and the browser, never the raw message.
        message = f"Audit failed ({type(exc).__name__})"
        await repo.set_status(job.job_id, JobStatus.FAILED, message)
        await _publish(
            redis, JobEvent(job_id=job.job_id, status=JobStatus.FAILED, error=message)
        )