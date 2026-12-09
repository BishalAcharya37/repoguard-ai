from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from arq import create_pool
from arq.connections import RedisSettings
from fastapi import FastAPI

from repoguard_worker.api.routes import audit_sync, health, internal_jobs
from repoguard_worker.config import get_settings
from repoguard_worker.graph.builder import build_graph
from repoguard_worker.llm.providers import build_llms
from repoguard_worker.services.audit_service import AuditService
from repoguard_worker.services.cache_service import InMemoryCache


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    settings = get_settings()
    app.state.arq = await create_pool(RedisSettings.from_dsn(settings.redis_url))
    graph = build_graph(build_llms(settings), settings.max_diff_chars)
    app.state.audit_service = AuditService(graph, InMemoryCache())
    yield
    await app.state.arq.aclose()


def create_app() -> FastAPI:
    app = FastAPI(title="RepoGuard worker", lifespan=lifespan)
    app.include_router(health.router)
    app.include_router(internal_jobs.router)
    app.include_router(audit_sync.router)
    return app


app = create_app()