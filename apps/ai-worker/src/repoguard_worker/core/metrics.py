from prometheus_client import Counter, Histogram

AUDITS_TOTAL = Counter("repoguard_audits_total", "Audits run", ["cached"])
VERIFIER_DROPPED_TOTAL = Counter(
    "repoguard_verifier_dropped_total", "Findings dropped by the line verifier"
)
LLM_RETRIES_TOTAL = Counter(
    "repoguard_llm_retries_total", "Retries after invalid structured output"
)
LLM_PROVIDER_FAILURES_TOTAL = Counter(
    "repoguard_llm_provider_failures_total",
    "LLM provider failures (each triggers a fallback if another provider is left)",
    ["provider"],
)
AUDIT_DURATION_SECONDS = Histogram(
    "repoguard_audit_duration_seconds", "Latency of uncached audits in seconds"
)