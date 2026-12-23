import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CURRENCY, depositTiers, policySummary } from '../../content.js';
import { money } from '../../lib/utils.js';

/** Short, plain-language version of the deposit policy with a link to the full page. */
export default function DepositSummary() {
  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
      <div className="card p-6 sm:p-9">
        <h3 className="mb-5 text-3xl sm:text-4xl">Deposit by size</h3>
        <table className="w-full text-left text-[15px]">
          <thead>
            <tr className="border-b border-smoke text-xs uppercase tracking-wider text-ash">
              <th className="pb-3 font-medium">Size</th>
              <th className="pb-3 font-medium">Starts from</th>
              <th className="pb-3 text-right font-medium">Deposit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-smoke/60">
            {depositTiers.map((t) => (
              <tr key={t.label}>
                <td className="py-3.5 pr-3">{t.label}</td>
                <td className="py-3.5 pr-3 text-ash">{money(t.from, CURRENCY)}</td>
                <td className="py-3.5 text-right font-display text-2xl tabular-nums text-gold">{money(t.deposit, CURRENCY)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-xs text-ash">Free consultations need no deposit. The artist confirms your exact deposit in your quote.</p>
      </div>

      <div className="card flex flex-col p-6 sm:p-9">
        <ul className="flex-1 space-y-4">
          {policySummary.map((p) => (
            <li key={p.title} className="flex gap-3">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-crimson" />
              <span className="text-[15px] leading-snug">
                <strong className="font-medium text-bone">{p.title}.</strong> <span className="text-ash">{p.text}</span>
              </span>
            </li>
          ))}
        </ul>
        <Link to="/policy" className="group mt-6 inline-flex items-center gap-2 text-sm text-gold">
          Read the full deposit and cancellation policy <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  );
}
