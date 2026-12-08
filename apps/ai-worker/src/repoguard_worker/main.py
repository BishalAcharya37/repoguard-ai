from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from arq import create_pool
from arq.connections import RedisSettings
from fastapi import FastAPI

from repoguard_worker.api.routes import health, internal_jobs
from repoguard_worker.config import get_settings


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    settings = get_settings()
    app.state.arq = await create_pool(RedisSettings.from_dsn(settings.redis_url))
    yield
    await app.state.arq.aclose()


def create_app() -> FastAPI:
    app = FastAPI(title="RepoGuard worker", lifespan=lifespan)
    app.include_router(health.router)
    app.include_router(internal_jobs.router)
    return app


app = create_app()