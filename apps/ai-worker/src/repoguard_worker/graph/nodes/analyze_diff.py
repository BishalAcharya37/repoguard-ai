from collections.abc import Callable, Coroutine
from typing import Any

from langchain_core.language_models.chat_models import BaseChatModel
from langchain_core.messages import HumanMessage, SystemMessage

from repoguard_worker.graph.prompts import SYSTEM_PROMPT
from repoguard_worker.graph.state import AuditState
from repoguard_worker.llm.structured import invoke_report
from repoguard_worker.services.diff_parser import annotate_diff


def make_analyze_diff(
    llms: list[BaseChatModel], max_chars: int
) -> Callable[[AuditState], Coroutine[Any, Any, dict[str, Any]]]:
    async def analyze_diff(state: AuditState) -> dict[str, Any]:
        diff = annotate_diff(state["diff"])[:max_chars]
        report = await invoke_report(
            llms,
            [
                SystemMessage(content=SYSTEM_PROMPT),
                HumanMessage(content=f"Audit this diff:\n\n{diff}"),
            ],
        )
        return {"report": report}

    return analyze_diff