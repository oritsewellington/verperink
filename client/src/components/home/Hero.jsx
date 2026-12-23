import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { assetUrl } from '../../lib/api.js';
import { hero, trustPoints } from '../../content.js';
import { useFeaturedGallery } from '../../hooks/useData.js';
import Button from '../ui/Button.jsx';

/** Slow crossfade through the featured pieces. With no images yet it falls back to an ornamental glow. */
function HeroBackdrop() {
  const { data: items = [] } = useFeaturedGallery(5);
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);

  useEffect(() => {
    if (items.length < 2 || reduce) return undefined;
    const t = setInterval(() => setI((v) => (v + 1) % items.length), 6000);
    return () => clearInterval(t);
  }, [items.length, reduce]);

  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden>
      <AnimatePresence mode="sync">
        {items.length > 0 && (
          <motion.img
            key={items[i % items.length]._id}
            src={assetUrl(items[i % items.length].imageUrl)}
            alt=""
            className="absolute inset-0 size-full object-cover grayscale"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 0.32, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.2, ease: 'easeOut' }}
          />
        )}
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/55 to-ink" />
      <div className="absolute -right-40 top-1/4 size-[38rem] rounded-full bg-crimson/20 blur-[130px]" />
      <div className="absolute -left-40 bottom-0 size-[28rem] rounded-full bg-gold/10 blur-[120px]" />
      {/* ornamental rings */}
      <div className="absolute right-[-12rem] top-1/2 hidden size-[40rem] -translate-y-1/2 rounded-full border border-smoke/60 lg:block" />
      <div className="absolute right-[-6rem] top-1/2 hidden size-[28rem] -translate-y-1/2 rounded-full border border-smoke/40 lg:block" />
    </div>
  );
}

export default function Hero() {
  return (
    <section className="relative flex min-h-svh flex-col justify-end pb-10 pt-32 sm:pb-14">
      <HeroBackdrop />
      <div className="container-x relative flex flex-1 flex-col justify-center">
        <motion.p
          className="eyebrow mb-6"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          {hero.eyebrow}
        </motion.p>
        <h1 className="text-[3.4rem] leading-[0.98] sm:text-8xl lg:text-[8.5rem]">
          {hero.title.map((line, idx) => (
            <motion.span
              key={line}
              className={`block ${idx === 1 ? 'italic text-gold' : ''}`}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2 + idx * 0.15, ease: [0.16, 1, 0.3, 1] }}
            >
              {line}
            </motion.span>
          ))}
        </h1>
        <motion.p
          className="mt-7 max-w-xl text-base leading-relaxed text-bone/75 sm:text-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          {hero.text}
        </motion.p>
        <motion.div
          className="mt-9 flex flex-col gap-3 sm:flex-row"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.75 }}
        >
          <Button to="/book" size="lg">
            Book a session <ArrowRight className="size-4" />
          </Button>
          <Button to="/gallery" size="lg" variant="outline">
            View the work
          </Button>
        </motion.div>
      </div>

      <div className="container-x relative mt-14">
        <div className="hairline mb-6" />
        <ul className="grid gap-5 sm:grid-cols-3">
          {trustPoints.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3.5">
              <Icon className="mt-0.5 size-5 shrink-0 text-gold" strokeWidth={1.5} />
              <div>
                <p className="text-sm font-medium text-bone">{title}</p>
                <p className="mt-0.5 text-sm leading-snug text-ash">{text}</p>
              </div>
            </li>
          ))}
        </ul>
        <a href="#featured" aria-label="Scroll to featured work" className="absolute -top-12 right-5 hidden text-ash hover:text-gold sm:right-8 md:block">
          <ChevronDown className="size-6 animate-bounce" />
        </a>
      </div>
    </section>
  );
}
