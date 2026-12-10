import asyncio
import contextlib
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


async def _mark_failed(
    repo: FindingsRepo, redis: ArqRedis, job_id: str, message: str
) -> None:
    await repo.set_status(job_id, JobStatus.FAILED, message)
    await _publish(redis, JobEvent(job_id=job_id, status=JobStatus.FAILED, error=message))


async def run_audit(ctx: dict[str, Any], payload: dict[str, Any]) -> None:
    job = JobRequest.model_validate(payload)
    repo: FindingsRepo = ctx["repo"]
    service: AuditService = ctx["audit_service"]
    redis: ArqRedis = ctx["redis"]
    logger = log.bind(job_id=job.job_id, repo=job.repo_name, pr=job.pr_number)

    try:
        await repo.set_status(job.job_id, JobStatus.ANALYZING)
        await _publish(redis, JobEvent(job_id=job.job_id, status=JobStatus.ANALYZING))

        # The graph runs analyze_diff and verify_lines in one call, so we publish
        # VERIFYING once both are done, just before the results are saved.
        result = await service.audit(job.diff)
        await repo.set_status(job.job_id, JobStatus.VERIFYING)
        await _publish(redis, JobEvent(job_id=job.job_id, status=JobStatus.VERIFYING))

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
    except asyncio.CancelledError:
        # A redeploy or restart cancels running jobs. Don't leave the UI spinning forever.
        logger.warning("audit_cancelled")
        with contextlib.suppress(Exception):
            await _mark_failed(
                repo, redis, job.job_id, "Audit interrupted by a worker restart"
            )
        raise
    except Exception as exc:
        logger.exception("audit_failed")
        # Only the error type goes to the DB and the browser, never the raw message.
        await _mark_failed(
            repo, redis, job.job_id, f"Audit failed ({type(exc).__name__})"
        )