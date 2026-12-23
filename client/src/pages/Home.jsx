import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, MessageSquarePlus, Quote } from 'lucide-react';
import { useFeaturedGallery, useTestimonials } from '../hooks/useData.js';
import { processSteps, styleList, travel } from '../content.js';
import Hero from '../components/home/Hero.jsx';
import HomePricing from '../components/pricing/HomePricing.jsx';
import ReviewForm from '../components/home/ReviewForm.jsx';
import TimezoneCard from '../components/home/TimezoneCard.jsx';
import GalleryTile from '../components/gallery/GalleryTile.jsx';
import GalleryLightbox from '../components/gallery/GalleryLightbox.jsx';
import Button from '../components/ui/Button.jsx';
import Reveal from '../components/ui/Reveal.jsx';
import Seo from '../components/ui/Seo.jsx';
import { Section, SectionHeading } from '../components/ui/Section.jsx';
import { Skeleton, Stars } from '../components/ui/Bits.jsx';

function Marquee() {
  const row = [...styleList, ...styleList];
  return (
    <div className="overflow-hidden border-y border-smoke/70 bg-charcoal/40 py-5" aria-hidden>
      <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
        {row.map((s, i) => (
          <span key={i} className="flex items-center gap-10 font-display text-3xl italic text-bone/70 sm:text-4xl">
            {s}
            <span className="size-1.5 rounded-full bg-crimson" />
          </span>
        ))}
      </div>
    </div>
  );
}

function FeaturedWork() {
  const { data: items = [], isLoading } = useFeaturedGallery(6);
  const [index, setIndex] = useState(-1);

  return (
    <Section id="featured">
      <div className="mb-12 flex flex-col justify-between gap-6 sm:mb-16 sm:flex-row sm:items-end">
        <SectionHeading eyebrow="Selected work" title="Recent pieces from the studio" className="mb-0 sm:mb-0" />
        <Reveal>
          <Link to="/gallery" className="group inline-flex items-center gap-2 text-sm text-gold">
            See the full gallery <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </div>

      {isLoading ? (
        <div className="columns-2 gap-4 lg:columns-3">
          {[0.8, 1, 0.7, 0.9, 0.75, 1.1].map((a, i) => (
            <Skeleton key={i} className="mb-4 w-full break-inside-avoid" style={{ aspectRatio: a }} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="card px-6 py-16 text-center text-ash">The portfolio is being updated. Check back soon, or ask us for examples in the live chat.</div>
      ) : (
        <div className="columns-2 gap-4 lg:columns-3">
          {items.map((item, i) => (
            <Reveal key={item._id} delay={(i % 3) * 0.08}>
              <GalleryTile item={item} onClick={() => setIndex(i)} />
            </Reveal>
          ))}
        </div>
      )}
      <GalleryLightbox items={items} index={index} onClose={() => setIndex(-1)} />
    </Section>
  );
}

function Process() {
  return (
    <Section tone="raised">
      <SectionHeading eyebrow="How it works" title="From first idea to healed skin" subtitle="A simple, unhurried process designed so you always know what happens next." />
      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {processSteps.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 0.08} as="li">
            <div className="card h-full p-6 transition-colors hover:border-gold/50">
              <div className="mb-8 flex items-center justify-between">
                <Icon className="size-7 text-crimson" strokeWidth={1.4} />
                <span className="font-display text-5xl text-smoke">0{i + 1}</span>
              </div>
              <h3 className="text-2xl">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ash">{text}</p>
            </div>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

function Travel() {
  return (
    <Section tone="raised">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading eyebrow={travel.eyebrow} title={travel.title} subtitle={travel.text} className="mb-8 sm:mb-8" />
          <Reveal>
            <ul className="mb-8 space-y-3">
              {travel.points.map((p) => (
                <li key={p} className="flex items-center gap-3 text-bone/90">
                  <span className="flex size-6 items-center justify-center rounded-full bg-crimson/15 text-crimson">
                    <Check className="size-3.5" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <Button to="/book">Check availability</Button>
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <TimezoneCard />
        </Reveal>
      </div>
    </Section>
  );
}

function Testimonials() {
  const { data: reviews = [] } = useTestimonials();
  const [open, setOpen] = useState(false);

  return (
    <Section>
      <SectionHeading eyebrow="Kind words" title="What clients say" />
      {reviews.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.slice(0, 6).map((r, i) => (
            <Reveal key={r._id} delay={(i % 3) * 0.08}>
              <figure className="card flex h-full flex-col p-7">
                <Quote className="mb-4 size-7 text-crimson/70" strokeWidth={1.25} />
                <Stars value={r.rating} className="mb-4" />
                <blockquote className="flex-1 text-[15px] leading-relaxed text-bone/90">{r.text}</blockquote>
                <figcaption className="mt-6 border-t border-smoke pt-4 text-sm">
                  <span className="text-bone">{r.name}</span>
                  {r.location && <span className="text-ash"> · {r.location}</span>}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      )}
      <Reveal className={reviews.length ? 'mt-10 text-center' : ''}>
        {reviews.length === 0 && <p className="mb-6 max-w-md text-ash">No reviews yet. Been tattooed by us? We would love to hear about your experience.</p>}
        <Button variant="outline" onClick={() => setOpen(true)}>
          <MessageSquarePlus className="size-4" /> Leave a review
        </Button>
      </Reveal>
      <ReviewForm open={open} onClose={() => setOpen(false)} />
    </Section>
  );
}

function FinalCta() {
  const navigate = useNavigate();
  return (
    <section className="relative overflow-hidden py-28 sm:py-36">
      <div aria-hidden className="absolute left-1/2 top-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-crimson/20 blur-[120px]" />
      <div className="container-x relative text-center">
        <Reveal>
          <p className="font-script text-4xl text-gold sm:text-5xl">Your story, in ink</p>
          <h2 className="mx-auto mt-4 max-w-3xl text-5xl leading-[1.02] sm:text-7xl">Ready to start your piece?</h2>
          <p className="mx-auto mt-6 max-w-xl text-ash sm:text-lg">Choose a date, tell us your idea, and we will take it from there.</p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" onClick={() => navigate('/book')}>
              Book a session
            </Button>
            <Button size="lg" variant="outline" to="/services">
              See services and pricing
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Seo path="/" />
      <Hero />
      <Marquee />
      <FeaturedWork />
      <Process />
      <HomePricing />
      <Travel />
      <Testimonials />
      <FinalCta />
    </>
  );
}
