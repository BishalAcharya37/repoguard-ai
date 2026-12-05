import asyncio
import sys
from pathlib import Path

from repoguard_worker.config import get_settings
from repoguard_worker.graph.builder import build_graph
from repoguard_worker.llm.providers import build_llms


async def run(diff_path: str) -> None:
    settings = get_settings()
    diff = Path(diff_path).read_text(encoding="utf-8")
    graph = build_graph(build_llms(settings), settings.max_diff_chars)
    state = await graph.ainvoke({"diff": diff, "report": None, "dropped": 0})
    report = state["report"]
    sys.stdout.write(report.model_dump_json(indent=2) + "\n")
    sys.stdout.write(f"\nDropped by verifier: {state['dropped']}\n")


def main() -> None:
    if len(sys.argv) != 2:
        sys.stderr.write("usage: python -m repoguard_worker.run_local <file.diff>\n")
        raise SystemExit(2)
    asyncio.run(run(sys.argv[1]))


if __name__ == "__main__":
    main()