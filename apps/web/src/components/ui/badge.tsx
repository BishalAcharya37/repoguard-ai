import type { ReactNode } from 'react';

type Tone = 'red' | 'orange' | 'yellow' | 'green' | 'gray';

const tones: Record<Tone, string> = {
  red: 'border-red-900 bg-red-950/60 text-red-300',
  orange: 'border-orange-900 bg-orange-950/60 text-orange-300',
  yellow: 'border-yellow-900 bg-yellow-950/60 text-yellow-300',
  green: 'border-emerald-900 bg-emerald-950/60 text-emerald-300',
  gray: 'border-zinc-700 bg-zinc-800 text-zinc-300',
};

interface BadgeProps {
  tone?: Tone;
  children: ReactNode;
}

export function Badge({ tone = 'gray', children }: BadgeProps) {
  return (
    <span
      className={`inline-block rounded-md border px-2 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
