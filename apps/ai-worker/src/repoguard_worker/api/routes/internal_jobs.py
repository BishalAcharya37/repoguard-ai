from fastapi import APIRouter, Depends, status

from repoguard_worker.api.deps import ArqDep
from repoguard_worker.core.security import require_internal_secret
from repoguard_worker.schemas.audit import JobRequest

router = APIRouter(
    prefix="/internal",
    tags=["internal"],
    dependencies=[Depends(require_internal_secret)],
)


@router.post("/jobs", status_code=status.HTTP_202_ACCEPTED)
async def enqueue_job(body: JobRequest, arq: ArqDep) -> dict[str, str]:
    # _job_id makes this idempotent: sending the same job twice queues it once.
    job = await arq.enqueue_job("run_audit", body.model_dump(), _job_id=body.job_id)
    return {"job_id": body.job_id, "enqueued": "new" if job else "duplicate"}