import { CURRENCY, depositTiers, policySections } from '../content.js';
import { openChat } from '../lib/chatBus.js';
import { money } from '../lib/utils.js';
import Button from '../components/ui/Button.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import Seo from '../components/ui/Seo.jsx';
import { PageHero, Section } from '../components/ui/Section.jsx';
import BeforePay from '../components/pricing/BeforePay.jsx';

export default function Policy() {
  return (
    <>
      <Seo title="Deposit and cancellation policy" path="/policy" description="How deposits work, whether they are refundable or transferable, and how to pay safely." />
      <PageHero eyebrow="Policy" title="Deposits, changes and refunds" subtitle="Plain-language rules so you always know where you stand before you pay." />

      <Section>
        <div className="mx-auto max-w-3xl space-y-12">
          <Reveal>
            <div className="card p-6 sm:p-8">
              <h2 className="mb-4 text-3xl">Deposit amounts</h2>
              <ul className="divide-y divide-smoke/60 text-[15px]">
                {depositTiers.map((t) => (
                  <li key={t.label} className="flex items-baseline justify-between gap-4 py-3">
                    <span>
                      {t.label} <span className="text-ash">(from {money(t.from, CURRENCY)})</span>
                    </span>
                    <span className="font-display text-2xl tabular-nums text-gold">{money(t.deposit, CURRENCY)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-ash">Your exact deposit is confirmed in your quote before you pay.</p>
            </div>
          </Reveal>

          {policySections.map((s) => (
            <Reveal key={s.title}>
              <section>
                <h2 className="mb-4 text-3xl sm:text-4xl">{s.title}</h2>
                <div className="prose-ink text-base">
                  {s.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
              </section>
            </Reveal>
          ))}

          <Reveal>
            <BeforePay compact />
          </Reveal>

          <Reveal className="text-center">
            <p className="mb-4 text-ash">Questions about any of this?</p>
            <Button variant="outline" onClick={() => openChat('Hi, I have a question about the deposit policy.')}>
              Ask us in the live chat
            </Button>
          </Reveal>
        </div>
      </Section>
    </>
  );
}
