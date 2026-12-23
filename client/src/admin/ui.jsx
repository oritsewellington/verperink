import { cn } from '../lib/utils.js';

export const PageTitle = ({ title, subtitle, children }) => (
  <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="text-4xl sm:text-5xl">{title}</h1>
      {subtitle && <p className="mt-1.5 text-sm text-ash">{subtitle}</p>}
    </div>
    {children}
  </div>
);

export const Panel = ({ className, children }) => <div className={cn('card p-5 sm:p-7', className)}>{children}</div>;

export function Switch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors', checked ? 'bg-crimson' : 'bg-smoke')}
    >
      <span className={cn('absolute left-0.5 top-0.5 size-5 rounded-full bg-white transition-transform', checked && 'translate-x-5')} />
    </button>
  );
}
