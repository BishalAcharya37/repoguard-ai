import time
from dataclasses import dataclass
from typing import Any

from repoguard_worker.core.metrics import (
    AUDIT_DURATION_SECONDS,
    AUDITS_TOTAL,
    VERIFIER_DROPPED_TOTAL,
)
from repoguard_worker.schemas.audit import AuditReport
from repoguard_worker.services.cache_service import CachedAudit, InMemoryCache, diff_cache_key


@dataclass(frozen=True)
class AuditResult:
    report: AuditReport
    dropped: int
    cached: bool


class AuditService:
    def __init__(self, graph: Any, cache: InMemoryCache) -> None:
        self._graph = graph
        self._cache = cache

    async def audit(self, diff: str) -> AuditResult:
        key = diff_cache_key(diff)
        hit = self._cache.get(key)
        if hit is not None:
            cached = CachedAudit.model_validate_json(hit)
            AUDITS_TOTAL.labels(cached="true").inc()
            return AuditResult(cached.report, cached.dropped, cached=True)

        started = time.perf_counter()
        state = await self._graph.ainvoke({"diff": diff, "report": None, "dropped": 0})
        AUDIT_DURATION_SECONDS.observe(time.perf_counter() - started)
        report: AuditReport = state["report"]
        dropped: int = state["dropped"]
        AUDITS_TOTAL.labels(cached="false").inc()
        VERIFIER_DROPPED_TOTAL.inc(dropped)
        self._cache.set(key, CachedAudit(report=report, dropped=dropped).model_dump_json())
        return AuditResult(report, dropped, cached=False)