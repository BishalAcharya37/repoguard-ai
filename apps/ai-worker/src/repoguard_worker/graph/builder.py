from typing import Any

from langchain_core.language_models.chat_models import BaseChatModel
from langgraph.graph import END, START, StateGraph

from repoguard_worker.graph.nodes.analyze_diff import make_analyze_diff
from repoguard_worker.graph.nodes.verify_lines import verify_findings
from repoguard_worker.graph.state import AuditState


def verify_node(state: AuditState) -> dict[str, Any]:
    report = state["report"]
    if report is None:
        raise ValueError("verify_lines ran before analyze_diff produced a report")
    result = verify_findings(report, state["diff"])
    return {"report": result.report, "dropped": result.dropped}


def build_graph(llms: list[BaseChatModel], max_diff_chars: int) -> Any:
    graph = StateGraph(AuditState)
    graph.add_node("analyze_diff", make_analyze_diff(llms, max_diff_chars))  # type: ignore[call-overload]
    graph.add_node("verify_lines", verify_node)
    graph.add_edge(START, "analyze_diff")
    graph.add_edge("analyze_diff", "verify_lines")
    graph.add_edge("verify_lines", END)
    return graph.compile()