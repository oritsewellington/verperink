import { forwardRef, useId } from 'react';
import { cn } from '../../lib/utils.js';

/**
 * Form fields made to plug straight into React Hook Form:
 *
 *   <Input label="Name" error={errors.name} {...register('name')} />
 *
 * `error` can be the RHF error object or a plain string. Nothing else to wire up.
 */
const base =
  'w-full rounded-xl border bg-ink/60 px-4 text-bone placeholder:text-ash/60 transition-colors ' +
  'focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold/60 disabled:opacity-50';

function Wrapper({ id, label, hint, error, required, children, className }) {
  const message = typeof error === 'string' ? error : error?.message;
  return (
    <div className={cn('block', className)}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-bone">
          {label}
          {required && <span className="ml-0.5 text-crimson">*</span>}
        </label>
      )}
      {children}
      {message ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-crimson">
          {message}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-ash">{hint}</p>
      )}
    </div>
  );
}

export const Input = forwardRef(function Input({ label, hint, error, required, className, wrapperClassName, ...props }, ref) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} hint={hint} error={error} required={required} className={wrapperClassName}>
      <input
        id={id}
        ref={ref}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(base, 'h-12', error ? 'border-crimson' : 'border-smoke', className)}
        {...props}
      />
    </Wrapper>
  );
});

export const Textarea = forwardRef(function Textarea({ label, hint, error, required, className, wrapperClassName, rows = 5, ...props }, ref) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} hint={hint} error={error} required={required} className={wrapperClassName}>
      <textarea
        id={id}
        ref={ref}
        rows={rows}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(base, 'resize-y py-3', error ? 'border-crimson' : 'border-smoke', className)}
        {...props}
      />
    </Wrapper>
  );
});

export const Select = forwardRef(function Select({ label, hint, error, required, className, wrapperClassName, children, ...props }, ref) {
  const id = useId();
  return (
    <Wrapper id={id} label={label} hint={hint} error={error} required={required} className={wrapperClassName}>
      <select
        id={id}
        ref={ref}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(base, 'h-12 appearance-none bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10', error ? 'border-crimson' : 'border-smoke', className)}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%239A968F' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='m6 9 6 6 6-6'/></svg>\")",
        }}
        {...props}
      >
        {children}
      </select>
    </Wrapper>
  );
});

export const Checkbox = forwardRef(function Checkbox({ label, error, className, ...props }, ref) {
  const id = useId();
  const message = typeof error === 'string' ? error : error?.message;
  return (
    <div className={className}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm text-ash">
        <input
          id={id}
          ref={ref}
          type="checkbox"
          className="mt-0.5 size-5 shrink-0 cursor-pointer accent-[#c1272d]"
          {...props}
        />
        <span>{label}</span>
      </label>
      {message && (
        <p role="alert" className="mt-1.5 text-xs text-crimson">
          {message}
        </p>
      )}
    </div>
  );
});
