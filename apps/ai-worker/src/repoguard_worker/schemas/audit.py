from enum import StrEnum

from pydantic import BaseModel, Field


class Severity(StrEnum):
    CRITICAL = "CRITICAL"
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"


class Category(StrEnum):
    SECURITY = "SECURITY"
    CONCURRENCY = "CONCURRENCY"
    RELIABILITY = "RELIABILITY"


class Finding(BaseModel):
    file_path: str
    line_number: int = Field(ge=1)
    severity: Severity
    category: Category
    title: str
    explanation: str
    suggested_fix: str


class AuditReport(BaseModel):
    risk_score: int = Field(ge=0, le=100)
    summary: str
    findings: list[Finding] = Field(default_factory=list)


class AuditRequest(BaseModel):
    diff: str
    repo_name: str | None = None
    pr_number: int | None = None
    
    


class JobRequest(BaseModel):
    """Body of POST /internal/jobs, sent by NestJS."""

    job_id: str
    diff: str
    repo_name: str
    pr_number: int
    
    


class AuditResponse(BaseModel):
    """Body returned by POST /internal/audit-sync."""

    report: AuditReport
    dropped: int
    cached: bool