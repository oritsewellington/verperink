import { AlertTriangle, Check, X } from 'lucide-react';
import { aftercare } from '../content.js';
import { openChat } from '../lib/chatBus.js';
import Accordion from '../components/ui/Accordion.jsx';
import Button from '../components/ui/Button.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import Seo from '../components/ui/Seo.jsx';
import { PageHero, Section, SectionHeading } from '../components/ui/Section.jsx';

export default function Aftercare() {
  return (
    <>
      <Seo title="Aftercare" path="/aftercare" description="How to care for your new tattoo: the first 24 hours, the healing weeks, do's and don'ts." />
      <PageHero eyebrow="Aftercare" title="Heal it right" subtitle="A great tattoo is half the artist, half the healing. Follow these steps and your piece will stay crisp for life." />

      <Section>
        <ol className="relative space-y-6 border-l border-smoke pl-6 sm:pl-10">
          {aftercare.timeline.map((step) => (
            <Reveal as="li" key={step.when} className="relative">
              <span className="absolute -left-[1.95rem] top-2 size-3 rounded-full border-2 border-crimson bg-ink sm:-left-[2.95rem]" />
              <div className="card p-6 sm:p-8">
                <h2 className="text-3xl sm:text-4xl">{step.when}</h2>
                <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-ash">
                  {step.items.map((it) => (
                    <li key={it} className="flex gap-3">
                      <span className="mt-2 size-1.5 shrink-0 rounded-full bg-gold" />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </ol>
      </Section>

      <Section tone="raised">
        <div className="grid gap-5 md:grid-cols-2">
          <Reveal>
            <div className="card h-full border-emerald-500/20 p-7 sm:p-9">
              <h2 className="mb-5 text-3xl">Do</h2>
              <ul className="space-y-3">
                {aftercare.dos.map((d) => (
                  <li key={d} className="flex gap-3 text-[15px] text-bone/90">
                    <Check className="mt-0.5 size-5 shrink-0 text-emerald-400" /> {d}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="card h-full border-crimson/25 p-7 sm:p-9">
              <h2 className="mb-5 text-3xl">Don&apos;t</h2>
              <ul className="space-y-3">
                {aftercare.donts.map((d) => (
                  <li key={d} className="flex gap-3 text-[15px] text-bone/90">
                    <X className="mt-0.5 size-5 shrink-0 text-crimson" /> {d}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-5">
          <div className="flex gap-4 rounded-2xl border border-gold/30 bg-gold/5 p-6 sm:p-8">
            <AlertTriangle className="mt-0.5 size-6 shrink-0 text-gold" />
            <div>
              <h3 className="text-2xl">When to get help</h3>
              <p className="mt-2 leading-relaxed text-bone/80">{aftercare.warning}</p>
            </div>
          </div>
        </Reveal>
      </Section>

      <Section>
        <SectionHeading eyebrow="Healing FAQ" title="Common questions" />
        <Reveal className="max-w-3xl">
          <Accordion items={aftercare.faqs} />
        </Reveal>
        <Reveal className="mt-10">
          <Button variant="outline" onClick={() => openChat('Hi, I have a question about healing my tattoo.')}>
            Ask us about your healing
          </Button>
        </Reveal>
      </Section>
    </>
  );
}
