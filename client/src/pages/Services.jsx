import { Clock, Wallet } from 'lucide-react';
import { faqs, pricingNotes } from '../content.js';
import { useServices } from '../hooks/useData.js';
import { durationLabel, money } from '../lib/utils.js';
import BeforePay from '../components/pricing/BeforePay.jsx';
import DepositSummary from '../components/pricing/DepositSummary.jsx';
import PricingTiers from '../components/pricing/PricingTiers.jsx';
import Accordion from '../components/ui/Accordion.jsx';
import Button from '../components/ui/Button.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import Seo from '../components/ui/Seo.jsx';
import { PageHero, Section, SectionHeading } from '../components/ui/Section.jsx';
import { Skeleton } from '../components/ui/Bits.jsx';

export default function Services() {
  const { data: services = [], isLoading } = useServices();

  return (
    <>
      <Seo title="Services and pricing" path="/services" description="Tattoo pricing by size, deposit and cancellation policy, and what you receive before you pay." />
      <PageHero eyebrow="Services and pricing" title="Clear prices, honest process" subtitle="See what each size starts from, how deposits work, and exactly what you receive in writing before you pay anything." />

      <Section id="pricing" className="scroll-mt-20">
        <Reveal>
          <PricingTiers />
        </Reveal>
        <Reveal className="mt-10">
          <BeforePay />
        </Reveal>
      </Section>

      <Section tone="raised">
        <SectionHeading eyebrow="Book a session" title="Choose what fits your idea" subtitle="Not sure of the size? Start with a free consultation and we will plan the rest together." />
        {isLoading ? (
          <div className="grid gap-5 md:grid-cols-2">
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-56" />
            ))}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {services.map((s, i) => (
              <Reveal key={s._id} delay={(i % 2) * 0.08}>
                <article className="card group flex h-full flex-col p-7 transition-colors hover:border-gold/50 sm:p-9">
                  <h3 className="text-3xl sm:text-4xl">{s.title}</h3>
                  <p className="mt-3 flex-1 leading-relaxed text-ash">{s.description}</p>
                  <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-3 border-t border-smoke pt-6 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="size-4 text-gold" />
                      <dt className="sr-only">Typical session</dt>
                      <dd>{durationLabel(s.durationMinutes)}</dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wallet className="size-4 text-gold" />
                      <dt className="sr-only">Price</dt>
                      <dd>{s.startingPrice > 0 ? `From ${money(s.startingPrice, s.currency)}` : 'Free'}</dd>
                    </div>
                    {s.deposit > 0 && (
                      <div className="text-ash">
                        <dt className="inline">Deposit: </dt>
                        <dd className="inline text-bone">{money(s.deposit, s.currency)}</dd>
                      </div>
                    )}
                  </dl>
                  <Button to={`/book?service=${s._id}`} variant="outline" className="mt-7 w-full sm:w-auto sm:self-start">
                    Book this
                  </Button>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </Section>

      <Section>
        <SectionHeading eyebrow="Deposits" title="How deposits work" subtitle="Simple, fair, and the same for everyone." />
        <Reveal>
          <DepositSummary />
        </Reveal>

        <Reveal className="mt-10">
          <div className="card p-7 sm:p-10">
            <h2 className="mb-5 text-3xl">Good to know</h2>
            <ul className="space-y-3 text-[15px] leading-relaxed text-ash">
              {pricingNotes.map((n) => (
                <li key={n} className="flex gap-3">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-crimson" />
                  {n}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </Section>

      <Section tone="raised">
        <SectionHeading eyebrow="FAQ" title="Questions, answered" />
        <Reveal className="max-w-3xl">
          <Accordion items={faqs} />
        </Reveal>
      </Section>
    </>
  );
}
