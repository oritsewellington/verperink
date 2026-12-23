import { BadgeDollarSign, CalendarCheck, MapPin, PenTool, Ruler, UserRound } from 'lucide-react';
import { beforePayment } from '../../content.js';
import { cn } from '../../lib/utils.js';

const ICONS = { design: PenTool, placement: MapPin, size: Ruler, artist: UserRound, date: CalendarCheck, price: BadgeDollarSign };

/** The "no surprises" promise: what the client gets in writing before they pay anything. */
export default function BeforePay({ className, compact = false }) {
  return (
    <div className={cn('rounded-2xl border border-gold/30 bg-gold/[0.04] p-6 sm:p-9', className)}>
      <p className="eyebrow mb-3">Before payment</p>
      <h3 className="text-3xl leading-tight sm:text-4xl">Before you pay anything, you&apos;ll receive confirmation of:</h3>
      <ul className={cn('mt-7 grid gap-x-8 gap-y-5', compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3')}>
        {beforePayment.map(({ icon, title, text }) => {
          const Icon = ICONS[icon];
          return (
            <li key={title} className="flex gap-3.5">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-crimson/15 text-crimson">
                <Icon className="size-[18px]" strokeWidth={1.6} />
              </span>
              <span>
                <span className="block text-[15px] font-medium text-bone">{title}</span>
                <span className="mt-0.5 block text-sm leading-snug text-ash">{text}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
