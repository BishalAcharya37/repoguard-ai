'use client';

import { useEffect, useState } from 'react';
import { env } from '@/lib/env';
import type { AuditEvent } from '../types/audit.types';

const isTerminal = (e: AuditEvent) =>
  e.status === 'COMPLETED' || e.status === 'FAILED';

/**
 * Listens to GET /audit/:id/events (SSE).
 * The server sends the current status first, then live updates,
 * and the stream is closed here as soon as the job is COMPLETED or FAILED.
 */
export function useAuditStream(auditId: string | null) {
  const [latest, setLatest] = useState<AuditEvent | null>(null);
  const [failedId, setFailedId] = useState<string | null>(null);

  useEffect(() => {
    if (!auditId) return;

    const source = new EventSource(`${env.apiUrl}/audit/${auditId}/events`);

    source.onmessage = (msg: MessageEvent<string>) => {
      const event = JSON.parse(msg.data) as AuditEvent;
      setLatest(event);
      if (isTerminal(event)) source.close();
    };

    // Without close(), the browser would keep reconnecting forever.
    source.onerror = () => {
      setFailedId(auditId);
      source.close();
    };

    return () => source.close();
  }, [auditId]);

  // Ignore a leftover event that belongs to a previous audit.
  const event = latest && latest.jobId === auditId ? latest : null;

  return {
    event,
    isDone: event ? isTerminal(event) : false,
    connectionError: failedId === auditId && !(event && isTerminal(event)),
  };
}
