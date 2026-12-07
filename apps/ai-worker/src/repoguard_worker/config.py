from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    groq_api_key: SecretStr | None = None
    groq_model: str = "openai/gpt-oss-120b"
    gemini_api_key: SecretStr | None = None
    gemini_model: str = "gemini-3.5-flash-lite"
    max_diff_chars: int = 15000

    # Optional so the evals and unit tests still run without a database.
    # The worker checks them at startup (main.py), not here.
    database_url: str | None = None
    redis_url: str = "redis://localhost:6379"
    internal_secret: SecretStr | None = None


def get_settings() -> Settings:
    return Settings()