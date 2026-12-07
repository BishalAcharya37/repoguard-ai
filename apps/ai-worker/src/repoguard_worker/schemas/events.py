from enum import StrEnum

from pydantic import BaseModel


class JobStatus(StrEnum):
    """Must match the Prisma JobStatus enum exactly."""

    QUEUED = "QUEUED"
    FETCHING_DIFF = "FETCHING_DIFF"
    ANALYZING = "ANALYZING"
    VERIFYING = "VERIFYING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"


class JobEvent(BaseModel):
    """Published on Redis Pub/Sub, forwarded to the browser by NestJS over SSE."""

    job_id: str
    status: JobStatus
    risk_score: int | None = None
    error: str | None = None


def channel_for(job_id: str) -> str:
    return f"audit:{job_id}"