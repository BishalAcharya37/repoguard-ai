from typing import Any

from prometheus_client import REGISTRY

from repoguard_worker.schemas.audit import AuditReport
from repoguard_worker.services.audit_service import AuditService
from repoguard_worker.services.cache_service import InMemoryCache, diff_cache_key


class FakeGraph:
    def __init__(self) -> None:
        self.calls = 0

    async def ainvoke(self, state: dict[str, Any]) -> dict[str, Any]:
        self.calls += 1
        return {"report": AuditReport(risk_score=5, summary="s"), "dropped": 2}


async def test_second_call_hits_cache() -> None:
    graph = FakeGraph()
    service = AuditService(graph, InMemoryCache())
    first = await service.audit("diff one")
    second = await service.audit("diff one")
    assert graph.calls == 1
    assert not first.cached
    assert second.cached
    assert second.dropped == 2


async def test_different_diff_misses_cache() -> None:
    graph = FakeGraph()
    service = AuditService(graph, InMemoryCache())
    await service.audit("diff one")
    await service.audit("diff two")
    assert graph.calls == 2


def test_cache_key_is_stable_and_diff_specific() -> None:
    assert diff_cache_key("a") == diff_cache_key("a")
    assert diff_cache_key("a") != diff_cache_key("b")
    
    
async def test_audit_records_metrics() -> None:
    def count(cached: str) -> float:
        return REGISTRY.get_sample_value("repoguard_audits_total", {"cached": cached}) or 0.0

    before_miss, before_hit = count("false"), count("true")
    service = AuditService(FakeGraph(), InMemoryCache())
    await service.audit("metrics diff")
    await service.audit("metrics diff")
    assert count("false") == before_miss + 1
    assert count("true") == before_hit + 1