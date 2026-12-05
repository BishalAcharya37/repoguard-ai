import hashlib

from pydantic import BaseModel

from repoguard_worker.graph.prompts import SYSTEM_PROMPT
from repoguard_worker.schemas.audit import AuditReport


class CachedAudit(BaseModel):
    report: AuditReport
    dropped: int


def diff_cache_key(diff: str) -> str:
    """SHA-256 of prompt + diff, so a prompt change never serves stale results."""
    digest = hashlib.sha256()
    digest.update(SYSTEM_PROMPT.encode("utf-8"))
    digest.update(b"\0")
    digest.update(diff.encode("utf-8"))
    return digest.hexdigest()


class InMemoryCache:
    """Per-process cache. We swap this for Redis once the worker runs with Redis."""

    def __init__(self) -> None:
        self._store: dict[str, str] = {}

    def get(self, key: str) -> str | None:
        return self._store.get(key)

    def set(self, key: str, value: str) -> None:
        self._store[key] = value