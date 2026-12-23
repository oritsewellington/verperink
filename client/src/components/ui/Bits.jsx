import { Star } from 'lucide-react';
import { cn } from '../../lib/utils.js';

export function Stars({ value = 5, size = 16, className }) {
  return (
    <div className={cn('flex gap-0.5', className)} role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= value ? 'fill-gold text-gold' : 'text-smoke'} />
      ))}
    </div>
  );
}

export const Skeleton = ({ className, style }) => <div style={style} className={cn('animate-pulse rounded-xl bg-smoke/60', className)} />;

export function Badge({ children, tone = 'neutral', className }) {
  const tones = {
    neutral: 'border-smoke text-ash',
    gold: 'border-gold/40 bg-gold/10 text-gold',
    crimson: 'border-crimson/40 bg-crimson/10 text-crimson',
    green: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
    blue: 'border-sky-500/30 bg-sky-500/10 text-sky-400',
  };
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize', tones[tone], className)}>
      {children}
    </span>
  );
}

export const STATUS_TONE = {
  pending: 'gold',
  confirmed: 'green',
  declined: 'crimson',
  cancelled: 'neutral',
  completed: 'blue',
};

export function EmptyState({ icon: Icon, title, text, children }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      {Icon && <Icon className="mb-4 size-9 text-ash" strokeWidth={1.25} />}
      <h3 className="text-2xl">{title}</h3>
      {text && <p className="mt-2 max-w-sm text-sm text-ash">{text}</p>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
