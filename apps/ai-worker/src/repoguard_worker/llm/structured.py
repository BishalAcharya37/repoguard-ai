import logging

from groq import BadRequestError
from langchain_core.exceptions import OutputParserException
from langchain_core.language_models.chat_models import BaseChatModel
from langchain_core.messages import BaseMessage, HumanMessage
from pydantic import ValidationError

from repoguard_worker.core.errors import StructuredOutputError
from repoguard_worker.core.metrics import LLM_PROVIDER_FAILURES_TOTAL, LLM_RETRIES_TOTAL
from repoguard_worker.schemas.audit import AuditReport

logger = logging.getLogger(__name__)

MAX_ATTEMPTS = 2


async def _ask(llm: BaseChatModel, messages: list[BaseMessage]) -> AuditReport:
    """One provider. Retry once on invalid output, feeding the error back."""
    structured = llm.with_structured_output(AuditReport, method="json_schema")
    convo = list(messages)
    last_error: Exception | None = None
    for attempt in range(MAX_ATTEMPTS):
        try:
            result = await structured.ainvoke(convo)
            if isinstance(result, AuditReport):
                return result
            return AuditReport.model_validate(result)
        except (BadRequestError, ValidationError, OutputParserException) as exc:
            last_error = exc
            if attempt < MAX_ATTEMPTS - 1:
                LLM_RETRIES_TOTAL.inc()
            hint = f"Your previous output was invalid ({str(exc)[:300]}). Return valid JSON only."
            convo = [*messages, HumanMessage(content=hint)]
    raise StructuredOutputError("LLM returned invalid output after retry") from last_error


async def invoke_report(llms: list[BaseChatModel], messages: list[BaseMessage]) -> AuditReport:
    """Try each provider in order. Any failure moves on to the next one."""
    last_error: Exception | None = None
    for llm in llms:
        try:
            return await _ask(llm, messages)
        except Exception as exc:  # noqa: BLE001  any provider failure -> try the next one
            last_error = exc
            LLM_PROVIDER_FAILURES_TOTAL.labels(provider=type(llm).__name__).inc()
            logger.warning(
                "provider %s failed (%s), trying next", type(llm).__name__, type(exc).__name__
            )
    raise StructuredOutputError("all LLM providers failed") from last_error