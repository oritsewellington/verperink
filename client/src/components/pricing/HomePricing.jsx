import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CURRENCY, pricingIntro, pricingTiers } from '../../content.js';
import { money } from '../../lib/utils.js';
import Reveal from '../ui/Reveal.jsx';
import { Section, SectionHeading } from '../ui/Section.jsx';
import BeforePay from './BeforePay.jsx';

/** Home page: honest "from" prices up front, followed by the before-you-pay promise. */
export default function HomePricing() {
  return (
    <Section>
      <SectionHeading eyebrow="Pricing" title="Clear prices, no surprises" subtitle={pricingIntro} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {pricingTiers.map((t, i) => {
          const from = Math.min(...t.items.map((x) => x[1]));
          return (
            <Reveal key={t.id} delay={i * 0.07}>
              <Link to="/services#pricing" className="card group flex h-full flex-col p-6 transition-colors hover:border-gold/50">
                <p className="text-sm text-ash">{t.title}</p>
                <p className="mt-6 text-xs uppercase tracking-widest text-ash">From</p>
                <p className="font-display text-5xl tabular-nums text-gold">{money(from, CURRENCY)}</p>
                <p className="mt-2 flex-1 text-sm text-ash">{t.short}</p>
                <span className="mt-6 inline-flex items-center gap-1.5 text-sm text-bone/80 group-hover:text-gold">
                  See prices <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="mt-8">
        <BeforePay compact />
      </Reveal>
    </Section>
  );
}
