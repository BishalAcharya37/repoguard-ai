# RepoGuard AI

**An AI pull request checker that never shows made-up results.**

Most AI code review tools make up line numbers and bugs. After a few wrong
answers, people stop trusting them. RepoGuard fixes this with one simple rule:
every finding is checked against the real diff by plain code. If the file or
line is not in the diff, the finding is thrown away.

It can also fail a CI build when it finds a CRITICAL bug, so a dangerous PR
cannot be merged.

- **Live demo:** https://repoguard-ai-phi.vercel.app
- **Red PR (blocked by RepoGuard):** [PR #1](https://github.com/BishalAcharya37/repoguard-ai/pull/1)
- **Green PR (passed by RepoGuard):** [PR #2](https://github.com/BishalAcharya37/repoguard-ai/pull/2)


## Try it in 30 seconds

1. Open the live demo.
2. Click **Try Sample Buggy PR** for an instant result, or paste any public
   GitHub PR link and click **Audit PR**.
3. Watch the three steps run, then read the findings.

No login. No API key. The first request after a quiet period can take about a
minute, because the free servers on Render need to wake up.

## How it works

```
GitHub PR link / GitHub Actions
          |
     NestJS API  --- POST /internal/jobs --->  FastAPI  -->  Redis queue  -->  Worker (LangGraph)
          |                                                                        |
          |                                     analyze_diff (AI) -> verify_lines (plain Python)
          |                                                                        |
          +<------------- Redis Pub/Sub (live status) ----------------------------+
          |                                                                        |
     Postgres (Neon) <---------------- findings and reports -----------------------+
          |
     Next.js page (live progress over SSE)
```

1. **Fetch the diff.** The API gets the raw diff from GitHub (public PRs only).
2. **AI scan.** The model looks for race conditions, missing transactions, SQL
   injection, SSRF, missing `await`, unhandled promises and hardcoded secrets.
3. **Line check.** Plain Python reads the `@@` hunk headers. A finding is kept
   only if its file and line really exist in the diff. Everything else is
   dropped. This step uses zero AI tokens.
4. **Block the merge.** In CI, any CRITICAL finding returns HTTP `422`, and the
   GitHub check fails.

### Why the line check matters

When I first tested the live PR, the AI found all three bugs, but the checker
dropped all three. The model was counting line numbers by itself and getting
them wrong, so the PR passed when it should not have.

The fix was simple. Before the diff goes to the model, each line gets its real
new-file line number printed in front of it, and each file gets a clear name.
The model now copies the number instead of counting. The checker stayed strict.
It is the reason the results can be trusted, so I did not loosen it.

## Results

Measured on 13 test diffs: 8 with a known bug and 5 clean ones.

| What I measured | Result |
|---|---|
| Real bugs caught | **7 out of 8 (87.5%)** |
| False positives per diff | **0.15** (2 in total) |
| CRITICAL findings on clean diffs | **0** |
| Findings dropped by the line check | **0** |

Before the line-number fix, the same eval caught 6 out of 8 (75%), and the
checker dropped 2 findings.

Run it yourself:

```bash
cd apps/ai-worker
python evals/run_evals.py
```

The full numbers are saved in `apps/ai-worker/evals/results.json`.

**In progress:** I am adding more eval cases. 13 diffs is a small set, so
treat these numbers as a first measurement, not a final score.

## Use it in your own repo

1. Open the live demo, scroll to **Block bad PRs in CI** and click
   **Generate API key**. Copy it. It is shown only once.
2. In your repo, go to Settings, Secrets and variables, Actions, and add a
   secret called `REPOGUARD_API_KEY`.
3. Copy the workflow from the same page into `.github/workflows/repoguard.yml`.

Only a hash of your key is stored. The raw key is never saved.

This repo uses RepoGuard on its own pull requests. Look at PR #1 and PR #2.

## What is inside

| Path | What it does | Tech |
|---|---|---|
| `apps/ai-worker` | The AI brain and the line check | Python 3.12, FastAPI, LangGraph, ARQ |
| `apps/api` | Public API, CI gate, live progress | NestJS, Prisma |
| `apps/web` | The one-page website | Next.js, Tailwind |

The AI model is `openai/gpt-oss-120b` on Groq, with Google `gemini-3.5-flash-lite`
as a backup. Data is in Neon Postgres. The queue is Redis.

Good habits in the code:
- Prisma owns the database. The Python worker never changes the schema.
- Every outside input is checked with Pydantic (worker) or class-validator (API).
- Same audit twice? The result comes from a cache (SHA-256 of the diff), so
  the AI is not paid for twice.
- If the first model fails, the backup model takes over. If the model returns
  broken output, it is retried once.
- The worker and the API talk with a shared secret. Public routes are rate limited.

## Observability

- Health checks: `/health` on the worker and `/api/health` on the API.
- The worker writes JSON logs. Every dropped finding is logged with the file,
  the line and the reason.

## Run it on your computer

You need Python 3.12, Node 22, a Postgres database (Neon works well) and Redis.

```bash
# Worker
cd apps/ai-worker
pip install -e ".[dev]"
pytest && ruff check . && mypy src

# API
cd apps/api
npm ci && npx prisma generate && npm test

# Web
cd apps/web
npm ci && npm run dev
```

Environment variables:

| Service | Variables |
|---|---|
| Worker | `GROQ_API_KEY`, `GEMINI_API_KEY`, `DATABASE_URL`, `REDIS_URL`, `INTERNAL_SECRET` |
| API | `DATABASE_URL`, `DIRECT_URL`, `REDIS_URL`, `INTERNAL_SECRET`, `WORKER_URL`, `WEB_ORIGIN`, `GITHUB_TOKEN` (optional) |
| Web | `NEXT_PUBLIC_API_URL` |

`INTERNAL_SECRET` must be the same value on the worker and the API.

## Honest limits

- **Public PRs only.** Private repos are not read.
- **It can miss bugs.** It missed "webhook is not idempotent" in my eval. The
  model reported a different problem on that diff instead.
- **It can report extra things.** In my eval it flagged a missing timeout on an
  outside request. That is fair, but I counted it as a false positive.
- **Big diffs are cut** to a size limit before the AI reads them.
- **The test set is small** (13 diffs, still growing).
- **Free servers are slow to wake up.** The first request can take about a minute.
- **A passing check is not a guarantee.** RepoGuard is a helper for reviewers,
  not a replacement for them.

## Not built (on purpose)

No login, no learning from feedback, no vector memory. I removed them to
finish the core first: a checker that is honest and measurable.