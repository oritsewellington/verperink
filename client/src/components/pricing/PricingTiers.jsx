import { useState } from 'react';
import { largeProjectNote, pricingIntro, pricingTiers, CURRENCY } from '../../content.js';
import { openChat } from '../../lib/chatBus.js';
import { cn, money } from '../../lib/utils.js';
import Button from '../ui/Button.jsx';

/** Tabbed price list: easy to scan on a phone, no wall of text. */
export default function PricingTiers() {
  const [active, setActive] = useState(pricingTiers[0].id);
  const tier = pricingTiers.find((t) => t.id === active);

  return (
    <div>
      <p className="mb-8 max-w-3xl text-base leading-relaxed text-ash sm:text-lg">{pricingIntro}</p>

      <div role="tablist" aria-label="Tattoo size" className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 pb-1 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0">
        {pricingTiers.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={t.id === active}
            onClick={() => setActive(t.id)}
            className={cn(
              'shrink-0 rounded-full border px-5 py-2.5 text-sm transition-colors',
              t.id === active ? 'border-crimson bg-crimson text-white' : 'border-smoke text-bone/80 hover:border-gold hover:text-gold',
            )}
          >
            {t.title}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="card p-6 sm:p-9">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-smoke pb-5">
          <h3 className="text-3xl sm:text-4xl">{tier.title}</h3>
          <span className="text-sm text-ash">{tier.short}</span>
        </div>
        <ul className="divide-y divide-smoke/60">
          {tier.items.map(([name, price]) => (
            <li key={name} className="flex items-baseline justify-between gap-4 py-4">
              <span className="text-[15px] text-bone sm:text-base">{name}</span>
              <span className="shrink-0 text-right">
                <span className="mr-1.5 text-xs uppercase tracking-wider text-ash">from</span>
                <span className="font-display text-2xl tabular-nums text-gold sm:text-3xl">{money(price, CURRENCY)}</span>
              </span>
            </li>
          ))}
          {tier.quoteOnly?.map((name) => (
            <li key={name} className="flex items-center justify-between gap-4 py-4">
              <span className="text-[15px] text-bone sm:text-base">{name}</span>
              <Button size="sm" variant="outline" onClick={() => openChat(`Hi, I'd like a custom quote for a ${name.toLowerCase()}.`)}>
                Ask for a quote
              </Button>
            </li>
          ))}
        </ul>
        {tier.id === 'sleeves' && <p className="mt-6 rounded-xl bg-ink/50 p-4 text-sm leading-relaxed text-ash">{largeProjectNote}</p>}
      </div>
    </div>
  );
}
