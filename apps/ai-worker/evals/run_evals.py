import asyncio
import json
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

from repoguard_worker.config import get_settings
from repoguard_worker.graph.builder import build_graph
from repoguard_worker.llm.providers import build_llms
from repoguard_worker.schemas.audit import AuditReport, Finding, Severity

EVALS_DIR = Path(__file__).parent
CASES_DIR = EVALS_DIR / "cases"
EXPECTED_DIR = EVALS_DIR / "expected"
LINE_TOLERANCE = 1
PAUSE_SECONDS = 2.0


@dataclass
class CaseResult:
    name: str
    bugs: int
    caught: int
    false_positives: int
    critical_on_clean: int
    dropped: int
    error: str | None = None
    fp_details: list[str] = field(default_factory=list)


def matches(finding: Finding, bug: dict[str, Any]) -> bool:
    cats = bug["category"]
    allowed = cats if isinstance(cats, list) else [cats]
    return (
        finding.file_path == bug["file_path"]
        and bug["line_start"] - LINE_TOLERANCE
        <= finding.line_number
        <= bug["line_end"] + LINE_TOLERANCE
        and finding.category.value in allowed
    )


async def run_case(graph: Any, name: str) -> CaseResult:
    diff = (CASES_DIR / f"{name}.diff").read_text(encoding="utf-8")
    expected = json.loads((EXPECTED_DIR / f"{name}.json").read_text(encoding="utf-8"))
    bugs: list[dict[str, Any]] = expected["bugs"]
    try:
        state = await graph.ainvoke({"diff": diff, "report": None, "dropped": 0})
    except Exception as exc:  # noqa: BLE001  keep the eval run going if one case fails
        return CaseResult(name, len(bugs), 0, 0, 0, 0, error=str(exc)[:120])
    report: AuditReport = state["report"]
    findings = report.findings
    caught = sum(1 for b in bugs if any(matches(f, b) for f in findings))
    fps = [f for f in findings if not any(matches(f, b) for b in bugs)]
    critical_on_clean = (
        sum(1 for f in findings if f.severity == Severity.CRITICAL) if not bugs else 0
    )
    details = [
        f"{f.severity.value} {f.category.value} {f.file_path}:{f.line_number} {f.title}"
        for f in fps
    ]
    return CaseResult(
        name, len(bugs), caught, len(fps), critical_on_clean, state["dropped"],
        fp_details=details,
    )


async def main() -> None:
    settings = get_settings()
    graph = build_graph(build_llms(settings), settings.max_diff_chars)
    names = sorted(p.stem for p in CASES_DIR.glob("*.diff"))
    results: list[CaseResult] = []
    print(f"{'case':28} {'bugs':>4} {'caught':>6} {'FP':>3} {'crit-clean':>10} {'dropped':>7}")
    for name in names:
        r = await run_case(graph, name)
        results.append(r)
        print(
            f"{r.name:28} {r.bugs:>4} {r.caught:>6} {r.false_positives:>3} "
            f"{r.critical_on_clean:>10} {r.dropped:>7}" + (f"  ERROR: {r.error}" if r.error else "")
        )
        for detail in r.fp_details:
            print(f"      FP: {detail}")
        await asyncio.sleep(PAUSE_SECONDS)

    total_bugs = sum(r.bugs for r in results)
    total_caught = sum(r.caught for r in results)
    total_fp = sum(r.false_positives for r in results)
    summary = {
        "cases": len(results),
        "bugs": total_bugs,
        "caught": total_caught,
        "recall": round(total_caught / total_bugs, 3) if total_bugs else None,
        "false_positives": total_fp,
        "false_positives_per_diff": round(total_fp / len(results), 2) if results else None,
        "critical_on_clean": sum(r.critical_on_clean for r in results),
        "verifier_dropped": sum(r.dropped for r in results),
        "errors": sum(1 for r in results if r.error),
    }
    print("\nSUMMARY")
    for key, value in summary.items():
        print(f"  {key}: {value}")
    out = {"summary": summary, "cases": [asdict(r) for r in results]}
    (EVALS_DIR / "results.json").write_text(json.dumps(out, indent=2), encoding="utf-8")


if __name__ == "__main__":
    asyncio.run(main())