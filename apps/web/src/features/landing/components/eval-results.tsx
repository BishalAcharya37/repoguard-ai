import { Badge } from '@/components/ui/badge';
import { EVAL_CASES, EVAL_SUMMARY } from '../constants';

const STATS = [
  {
    label: 'Bugs caught',
    value: `${EVAL_SUMMARY.caught}/${EVAL_SUMMARY.bugs}`,
    hint: `${EVAL_SUMMARY.recallPercent}% recall`,
  },
  {
    label: 'False positives per diff',
    value: String(EVAL_SUMMARY.falsePositivesPerDiff),
    hint: `${EVAL_SUMMARY.falsePositives} in total, none on clean diffs`,
  },
  {
    label: 'CRITICAL on clean diffs',
    value: String(EVAL_SUMMARY.criticalOnClean),
    hint: 'nothing falsely blocked',
  },
  {
    label: 'Dropped by verifier',
    value: String(EVAL_SUMMARY.verifierDropped),
    hint: 'claims not found in the diff',
  },
];

const MISSED = EVAL_CASES.filter((c) => c.kind === 'bug' && !c.passed).length;

export function EvalResults() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12">
      <h2 className="text-2xl font-semibold">Eval results</h2>
      <p className="mt-2 text-sm text-zinc-400">
        Measured on {EVAL_SUMMARY.cases} test diffs: {EVAL_SUMMARY.bugs} with a
        known bug and the rest clean.{' '}
        {MISSED === 0
          ? 'No bug was missed.'
          : `${MISSED} ${MISSED === 1 ? 'bug was' : 'bugs were'} missed, and ${
              MISSED === 1 ? 'it is' : 'they are'
            } shown below.`}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {STATS.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"
          >
            <p className="text-2xl font-bold text-emerald-400">{s.value}</p>
            <p className="mt-1 text-xs font-medium text-zinc-200">{s.label}</p>
            <p className="text-xs text-zinc-500">{s.hint}</p>
          </div>
        ))}
      </div>

      <ul className="mt-6 divide-y divide-zinc-800 rounded-xl border border-zinc-800 bg-zinc-900">
        {EVAL_CASES.map((c) => (
          <li
            key={c.name}
            className="flex items-center justify-between px-4 py-2 text-sm"
          >
            <span className="text-zinc-200">{c.name}</span>
            <Badge tone={c.passed ? 'green' : 'red'}>
              {c.kind === 'clean'
                ? 'No false alarm'
                : c.passed
                  ? 'Caught'
                  : 'Missed'}
            </Badge>
          </li>
        ))}
      </ul>
    </section>
  );
}