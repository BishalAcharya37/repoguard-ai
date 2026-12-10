'use client';

import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';

interface PrInputProps {
  onSubmit: (prUrl: string) => void;
  isLoading: boolean;
  error?: string | null;
}

export function PrInput({ onSubmit, isLoading, error }: PrInputProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(value);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="url"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="https://github.com/owner/repo/pull/123"
          aria-label="GitHub pull request URL"
          className="flex-1 rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
        />
        <Button type="submit" disabled={isLoading || value.trim() === ''}>
          {isLoading ? 'Starting...' : 'Audit PR'}
        </Button>
      </div>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </form>
  );
}
