from typing import Any, ClassVar

from arq.connections import RedisSettings

from repoguard_worker.config import get_settings
from repoguard_worker.core.logging import configure_logging
from repoguard_worker.db.pool import create_pool
from repoguard_worker.graph.builder import build_graph
from repoguard_worker.llm.providers import build_llms
from repoguard_worker.repositories.findings_repo import FindingsRepo
from repoguard_worker.services.audit_service import AuditService
from repoguard_worker.services.cache_service import InMemoryCache
from repoguard_worker.workers.tasks import run_audit


async def startup(ctx: dict[str, Any]) -> None:
    configure_logging()
    settings = get_settings()
    pool = await create_pool(settings)
    graph = build_graph(build_llms(settings), settings.max_diff_chars)
    ctx["pool"] = pool
    ctx["repo"] = FindingsRepo(pool)
    ctx["audit_service"] = AuditService(graph, InMemoryCache())


async def shutdown(ctx: dict[str, Any]) -> None:
    await ctx["pool"].close()


class WorkerSettings:
    functions: ClassVar[list[Any]] = [run_audit]
    on_startup = startup
    on_shutdown = shutdown
    redis_settings = RedisSettings.from_dsn(get_settings().redis_url)
    max_tries = 1  # the task handles its own failures; no blind retries on the LLM
    job_timeout = 300