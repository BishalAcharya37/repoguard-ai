from langchain_core.language_models.chat_models import BaseChatModel
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq

from repoguard_worker.config import Settings
from repoguard_worker.core.errors import ConfigError


def build_groq(settings: Settings) -> ChatGroq:
    if settings.groq_api_key is None:
        raise ConfigError("GROQ_API_KEY is not set")
    return ChatGroq(
        model=settings.groq_model,
        api_key=settings.groq_api_key,
        temperature=0,
    )


def build_gemini(settings: Settings) -> ChatGoogleGenerativeAI:
    if settings.gemini_api_key is None:
        raise ConfigError("GEMINI_API_KEY is not set")
    return ChatGoogleGenerativeAI(
        model=settings.gemini_model,
        google_api_key=settings.gemini_api_key,
    )


def build_llms(settings: Settings) -> list[BaseChatModel]:
    """Providers in priority order: Groq first, Gemini as fallback (if a key is set)."""
    llms: list[BaseChatModel] = [build_groq(settings)]
    if settings.gemini_api_key is not None:
        llms.append(build_gemini(settings))
    return llms