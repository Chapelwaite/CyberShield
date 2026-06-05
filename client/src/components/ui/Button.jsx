import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

const variants = {
  primary:
    'bg-brand-500 text-navy-950 hover:bg-brand-400 focus-visible:ring-brand-400/40 font-semibold',
  secondary: 'bg-navy-700 text-slate-100 hover:bg-navy-600 focus-visible:ring-slate-400/30',
  outline:
    'border border-line bg-transparent text-slate-200 hover:bg-navy-700 focus-visible:ring-slate-400/30',
  danger: 'bg-red-500/90 text-white hover:bg-red-500 focus-visible:ring-red-400/40',
  ghost: 'bg-transparent text-slate-300 hover:bg-navy-700 hover:text-white',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  to,
  href,
  className,
  icon: Icon,
  ...props
}) {
  const classes = clsx(
    'inline-flex items-center justify-center gap-2 rounded-lg transition-colors outline-none',
    'focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60',
    variants[variant],
    sizes[size],
    className
  );

  const content = (
    <>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : Icon ? <Icon className="h-4 w-4" /> : null}
      {children}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {content}
      </a>
    );
  }

  return (
    <button type={type} className={classes} disabled={disabled || loading} {...props}>
      {content}
    </button>
  );
}
