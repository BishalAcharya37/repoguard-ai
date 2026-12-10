from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

import structlog
from arq import create_pool
from arq.connections import RedisSettings
from fastapi import FastAPI, Response
from prometheus_client import CONTENT_TYPE_LATEST, generate_latest

from repoguard_worker.api.routes import audit_sync, health, internal_jobs
from repoguard_worker.config import get_settings
from repoguard_worker.core.errors import ConfigError
from repoguard_worker.core.logging import configure_logging
from repoguard_worker.graph.builder import build_graph
from repoguard_worker.llm.providers import build_llms
from repoguard_worker.services.audit_service import AuditService
from repoguard_worker.services.cache_service import InMemoryCache

log = structlog.get_logger()


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    settings = get_settings()
    # Fail at boot, not with a 401 on every request after a bad deploy.
    if settings.internal_secret is None:
        raise ConfigError("INTERNAL_SECRET is not set")
    app.state.arq = await create_pool(RedisSettings.from_dsn(settings.redis_url))
    graph = build_graph(build_llms(settings), settings.max_diff_chars)
    app.state.audit_service = AuditService(graph, InMemoryCache())
    log.info("api_started")
    yield
    await app.state.arq.aclose()
    log.info("api_stopped")


def create_app() -> FastAPI:
    configure_logging()
    app = FastAPI(title="RepoGuard worker", lifespan=lifespan)
    app.include_router(health.router)
    app.include_router(internal_jobs.router)
    app.include_router(audit_sync.router)

    @app.get("/metrics", include_in_schema=False)
    async def metrics() -> Response:
        return Response(generate_latest(), media_type=CONTENT_TYPE_LATEST)

    return app


app = create_app()
