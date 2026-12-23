import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils.js';

const variants = {
  primary: 'bg-crimson text-white hover:bg-crimson-dark shadow-[0_8px_30px_-8px_rgb(193_39_45/0.6)]',
  gold: 'bg-gold text-ink hover:bg-[#d8b87f]',
  outline: 'border border-smoke text-bone hover:border-gold hover:text-gold bg-transparent',
  ghost: 'text-bone hover:bg-smoke/60 bg-transparent',
  danger: 'border border-crimson/50 text-crimson hover:bg-crimson hover:text-white bg-transparent',
};

const sizes = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-6 text-sm',
  lg: 'h-13 px-8 text-base',
};

/**
 * <Button>                       a normal button
 * <Button to="/book">            an internal link (React Router)
 * <Button href="https://...">    an external link
 */
export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  to,
  href,
  className,
  children,
  disabled,
  ...props
}) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide transition-all duration-200',
    'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
    variants[variant],
    sizes[size],
    className,
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    );
  }
  return (
    <button className={classes} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
