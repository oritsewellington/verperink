import { cn } from '../../lib/utils.js';
import Reveal from './Reveal.jsx';

export function Section({ children, className, id, tone = 'base' }) {
  return (
    <section id={id} className={cn('py-20 sm:py-28', tone === 'raised' && 'bg-charcoal/50', className)}>
      <div className="container-x">{children}</div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, align = 'left', className }) {
  return (
    <Reveal className={cn('mb-12 max-w-2xl sm:mb-16', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
      <h2 className="text-4xl leading-[1.05] text-bone sm:text-5xl">{title}</h2>
      {subtitle && <p className="mt-5 text-base leading-relaxed text-ash sm:text-lg">{subtitle}</p>}
    </Reveal>
  );
}

/** Top banner used by inner pages (Gallery, Services, ...) */
export function PageHero({ eyebrow, title, subtitle, children }) {
  return (
    <header className="relative overflow-hidden border-b border-smoke/60 pt-32 pb-14 sm:pt-40 sm:pb-20">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-crimson/15 blur-[110px]"
      />
      <div className="container-x relative">
        <Reveal>
          {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
          <h1 className="max-w-3xl text-5xl leading-[1.02] sm:text-7xl">{title}</h1>
          {subtitle && <p className="mt-6 max-w-2xl text-base leading-relaxed text-ash sm:text-lg">{subtitle}</p>}
          {children && <div className="mt-8">{children}</div>}
        </Reveal>
      </div>
    </header>
  );
}
