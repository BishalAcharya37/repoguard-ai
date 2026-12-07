import hmac

from fastapi import Header, HTTPException, status

from repoguard_worker.config import get_settings


def require_internal_secret(
    x_internal_secret: str | None = Header(default=None),
) -> None:
    """FastAPI dependency: only NestJS (which knows the secret) may call /internal/*."""
    expected = get_settings().internal_secret
    if expected is None or x_internal_secret is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Unauthorized")
    if not hmac.compare_digest(
        x_internal_secret.encode(), expected.get_secret_value().encode()
    ):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Unauthorized")