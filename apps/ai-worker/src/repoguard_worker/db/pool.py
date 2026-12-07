import asyncpg

from repoguard_worker.config import Settings


async def create_pool(settings: Settings) -> asyncpg.Pool:
    if settings.database_url is None:
        raise RuntimeError("DATABASE_URL is not set")
    return await asyncpg.create_pool(
        dsn=settings.database_url,
        min_size=1,
        max_size=5,
        command_timeout=30,
        # Neon closes idle connections, so recycle them before it does.
        max_inactive_connection_lifetime=30,
    )