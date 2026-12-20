import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

type ButtonProps = {
  children: ReactNode;
  to?: string;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'solid' | 'ghost' | 'dark';
  className?: string;
  disabled?: boolean;
};

const base =
  'inline-flex items-center justify-center gap-2 px-7 py-3.5 text-[0.6875rem] font-medium uppercase tracking-[0.24em] transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-40';

const variants: Record<string, string> = {
  solid: 'bg-brass text-ebony hover:bg-[#d9b64a] hover:shadow-[0_10px_40px_-12px_rgba(201,162,39,0.7)]',
  ghost: 'border border-ivory/25 text-ivory hover:border-brass/70 hover:text-brass',
  dark: 'bg-ebony text-ivory hover:bg-ebony-3',
};

export default function Button({
  children,
  to,
  href,
  onClick,
  type = 'button',
  variant = 'solid',
  className = '',
  disabled,
}: ButtonProps) {
  const classes = `${base} ${variants[variant]} ${className}`;
  if (to) {
    return (
      <Link to={to} className={classes}>
        {children}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={classes}>
      {children}
    </button>
  );
}
