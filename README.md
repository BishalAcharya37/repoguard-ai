# RepoGuard AI

AI-powered pull request auditor. Finds security, concurrency, and reliability
bugs in a PR diff, verifies every finding against the real diff lines, and can
block CI when a critical issue is found.

## Structure

| Path | What | Stack |
|------|------|-------|
| `apps/ai-worker` | PR audit brain | Python 3.12, FastAPI, LangGraph, ARQ |
| `apps/api` | API gateway + CI/CD endpoint | NestJS, Prisma |
| `apps/web` | Dashboard | Next.js (App Router), Tailwind |

## Local infra

```bash
cp .env.example .env
docker compose up -d   # Postgres + Redis
```

## Status

🚧 Under construction — scaffold only.
