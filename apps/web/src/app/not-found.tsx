import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-950 px-4 text-center text-zinc-100">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <p className="text-sm text-zinc-400">That page does not exist.</p>
      <Link
        href="/"
        className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-black hover:bg-emerald-400"
      >
        Back to RepoGuard AI
      </Link>
    </main>
  );
}
