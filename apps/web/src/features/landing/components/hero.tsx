import { Badge } from '@/components/ui/badge';
import { EVAL_SUMMARY } from '../constants';

const GITHUB_URL = 'https://github.com/BishalAcharya37/repoguard-ai';

const PROOF = [
  { value: `${EVAL_SUMMARY.recallPercent}%`, label: 'of known bugs caught' },
  { value: String(EVAL_SUMMARY.criticalOnClean), label: 'false blocks on clean code' },
  { value: '100%', label: 'of findings checked against the diff' },
];

const CODE_LINES = [
  { n: 4, text: 'export async function findUser(name: string) {', bad: false },
  {
    n: 5,
    text: `  const q = "SELECT * FROM users WHERE name = '" + name + "'";`,
    bad: true,
  },
  { n: 6, text: '  return db.query(q);', bad: false },
  { n: 7, text: '}', bad: false },
];

function ShieldIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 text-emerald-400"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M12 3l8 3v6c0 4.5-3.2 8.3-8 9-4.8-.7-8-4.5-8-9V6l8-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

function ExampleResult() {
  return (
    <div className="relative">
      <div
        aria-hidden
        className="absolute -inset-4 rounded-3xl bg-emerald-500/10 blur-2xl"
      />
      <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/80 shadow-2xl backdrop-blur">
        <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
          <div className="flex items-center gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <span className="text-xs text-zinc-500">Example result</span>
        </div>

        <div className="space-y-4 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge tone="red">BLOCKED</Badge>
              <span className="text-sm text-zinc-300">Add user lookup</span>
            </div>
            <span className="text-xs text-zinc-500">Risk 70/100</span>
          </div>

          <pre className="overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 py-2 text-xs leading-6">
            <code>
              {CODE_LINES.map((l) => (
                <div
                  key={l.n}
                  className={`flex px-3 ${
                    l.bad ? 'bg-red-500/10 text-red-200' : 'text-zinc-400'
                  }`}
                >
                  <span className="mr-4 w-4 select-none text-right text-zinc-600">
                    {l.n}
                  </span>
                  <span className="whitespace-pre">{l.text}</span>
                </div>
              ))}
            </code>
          </pre>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="red">CRITICAL</Badge>
              <Badge>SECURITY</Badge>
              <code className="text-xs text-zinc-400">demo/user.ts:5</code>
            </div>
            <p className="mt-2 text-sm font-semibold text-zinc-100">
              SQL injection via string concatenation
            </p>
            <p className="mt-1 text-sm text-zinc-400">
              The name goes straight into the query, so an attacker can change
              the SQL.
            </p>
          </div>

          <div className="rounded-lg border border-emerald-900 bg-emerald-950/30 px-3 py-2 text-xs text-emerald-300">
            ✓ Line 5 found in the real diff. Finding kept.
          </div>
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <header className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="absolute -right-24 top-40 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      </div>

      <nav className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2">
          <ShieldIcon />
          <span className="font-semibold tracking-tight">RepoGuard AI</span>
        </div>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 transition-colors hover:bg-zinc-800"
        >
          GitHub
        </a>
      </nav>

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-10 lg:grid-cols-2 lg:pt-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-900 bg-emerald-950/40 px-3 py-1 text-xs font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Every finding is checked against the real diff
          </span>

          <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            AI code review{' '}
            <span className="bg-linear-to-r from-emerald-300 to-cyan-300 bg-clip-text text-transparent">
              you can trust.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-lg text-zinc-400">
            RepoGuard finds security and reliability bugs in your pull request.
            Then plain code checks every finding against the real diff. If the
            line is not there, the finding is thrown away.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#audit"
              className="rounded-lg bg-emerald-500 px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-emerald-400"
            >
              Audit a PR
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-zinc-700 px-5 py-3 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
            >
              View the source
            </a>
          </div>
          <p className="mt-3 text-xs text-zinc-500">
            No login. No API key. Works on any public PR.
          </p>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-zinc-800 pt-6">
            {PROOF.map((p) => (
              <div key={p.label}>
                <dt className="text-2xl font-bold text-emerald-400">{p.value}</dt>
                <dd className="mt-1 text-xs text-zinc-500">{p.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <ExampleResult />
      </div>
    </header>
  );
}