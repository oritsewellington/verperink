import { ChevronDown } from 'lucide-react';

/** Accessible FAQ list built on native <details>, so it works without any JavaScript state. */
export default function Accordion({ items }) {
  return (
    <div className="divide-y divide-smoke/70 rounded-2xl border border-smoke bg-charcoal/60">
      {items.map((item) => (
        <details key={item.q} className="group px-5 sm:px-7">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left font-display text-xl text-bone marker:hidden sm:text-2xl [&::-webkit-details-marker]:hidden">
            {item.q}
            <ChevronDown className="size-5 shrink-0 text-gold transition-transform duration-300 group-open:rotate-180" />
          </summary>
          <p className="pb-6 pr-8 text-[15px] leading-relaxed text-ash">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
