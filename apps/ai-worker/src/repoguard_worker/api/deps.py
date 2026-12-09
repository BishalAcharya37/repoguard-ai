from typing import Annotated

from arq.connections import ArqRedis
from fastapi import Depends, Request

from repoguard_worker.services.audit_service import AuditService


def get_arq(request: Request) -> ArqRedis:
    arq: ArqRedis = request.app.state.arq
    return arq


def get_audit_service(request: Request) -> AuditService:
    service: AuditService = request.app.state.audit_service
    return service


ArqDep = Annotated[ArqRedis, Depends(get_arq)]
AuditServiceDep = Annotated[AuditService, Depends(get_audit_service)]