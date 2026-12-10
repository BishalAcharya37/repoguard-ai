import { HOW_IT_WORKS } from '../constants';

export function HowItWorks() {
  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12">
      <h2 className="text-2xl font-semibold">How it works</h2>
      <ol className="mt-6 grid gap-4 sm:grid-cols-2">
        {HOW_IT_WORKS.map((step, i) => (
          <li
            key={step.title}
            className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"
          >
            <span className="text-xs font-medium text-emerald-400">
              Step {i + 1}
            </span>
            <h3 className="mt-1 font-semibold text-zinc-100">{step.title}</h3>
            <p className="mt-1 text-sm text-zinc-400">{step.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
