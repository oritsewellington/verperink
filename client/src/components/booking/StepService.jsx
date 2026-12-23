import { Check, Clock } from 'lucide-react';
import { useServices } from '../../hooks/useData.js';
import { cn, durationLabel, money } from '../../lib/utils.js';
import { Skeleton } from '../ui/Bits.jsx';

export default function StepService({ value, onSelect }) {
  const { data: services = [], isLoading } = useServices();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3" role="radiogroup" aria-label="Choose a service">
      {services.map((s) => {
        const active = value?._id === s._id;
        return (
          <button
            key={s._id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onSelect(s)}
            className={cn(
              'flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all sm:p-6',
              active ? 'border-crimson bg-crimson/10' : 'border-smoke bg-charcoal hover:border-gold/60',
            )}
          >
            <span
              className={cn(
                'mt-1 flex size-6 shrink-0 items-center justify-center rounded-full border',
                active ? 'border-crimson bg-crimson text-white' : 'border-smoke',
              )}
            >
              {active && <Check className="size-3.5" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-2xl leading-tight sm:text-3xl">{s.title}</span>
              <span className="mt-1.5 block text-sm leading-relaxed text-ash">{s.description}</span>
              <span className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                <span className="flex items-center gap-1.5 text-bone/90">
                  <Clock className="size-3.5 text-gold" /> {durationLabel(s.durationMinutes)}
                </span>
                <span className="text-bone/90">{s.startingPrice > 0 ? `From ${money(s.startingPrice, s.currency)}` : 'Free'}</span>
                {s.deposit > 0 && <span className="text-ash">Deposit {money(s.deposit, s.currency)}</span>}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
