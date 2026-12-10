# syntax=docker/dockerfile:1.7
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1

WORKDIR /app

COPY pyproject.toml ./
COPY src ./src
RUN pip install .

# Render's free tier has no separate background worker, so one container runs
# both the FastAPI server and the ARQ worker. If either one dies, the container
# exits and Render restarts it. SIGTERM is forwarded to both for a clean stop.
COPY --chmod=755 <<'EOF' /app/start.sh
#!/bin/bash
set -u
STOPPING=0

arq repoguard_worker.workers.settings.WorkerSettings &
ARQ_PID=$!
uvicorn repoguard_worker.main:app --host 0.0.0.0 --port "${PORT:-8000}" &
API_PID=$!

stop() { kill -TERM "$ARQ_PID" "$API_PID" 2>/dev/null || true; }
trap 'STOPPING=1; stop' TERM INT

wait -n
stop
wait

if [ "$STOPPING" = 1 ]; then exit 0; fi
exit 1
EOF

RUN useradd --create-home --uid 10001 app
USER app

EXPOSE 8000
CMD ["/app/start.sh"]