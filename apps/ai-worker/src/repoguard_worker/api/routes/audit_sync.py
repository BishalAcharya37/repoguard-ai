import structlog
from fastapi import APIRouter, Depends, HTTPException, status

from repoguard_worker.api.deps import AuditServiceDep
from repoguard_worker.core.security import require_internal_secret
from repoguard_worker.schemas.audit import AuditRequest, AuditResponse

log = structlog.get_logger()

router = APIRouter(
    prefix="/internal",
    tags=["internal"],
    dependencies=[Depends(require_internal_secret)],
)


@router.post("/audit-sync")
async def audit_sync(body: AuditRequest, service: AuditServiceDep) -> AuditResponse:
    try:
        result = await service.audit(body.diff)
    except Exception as exc:
        log.exception("audit_sync_failed", repo=body.repo_name, pr=body.pr_number)
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "Audit failed") from exc
    return AuditResponse(
        report=result.report, dropped=result.dropped, cached=result.cached
    )