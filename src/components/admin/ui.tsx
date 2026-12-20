import { createContext, useCallback, useContext, useState } from 'react';
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

/* ---------------------------------- Toasts --------------------------------- */

type ToastTone = 'success' | 'error';
type ToastItem = { id: number; message: string; tone: ToastTone };

const ToastContext = createContext<(message: string, tone?: ToastTone) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const push = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 4200);
  }, []);

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 z-[90] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className={`border px-4 py-3 text-sm shadow-lg ${
                toast.tone === 'error'
                  ? 'border-rose-300 bg-rose-50 text-rose-800'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-900'
              }`}
              role="status"
            >
              {toast.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

/* --------------------------------- Structure -------------------------------- */

export function AdminPage({
  eyebrow,
  title,
  description,
  actions,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {eyebrow && (
            <p className="text-[0.625rem] font-medium uppercase tracking-[0.28em] text-cognac">{eyebrow}</p>
          )}
          <h1 className="mt-2 font-display text-3xl leading-tight text-ebony sm:text-4xl">{title}</h1>
          {description && <p className="mt-2 max-w-xl text-sm leading-relaxed text-ebony/55">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}

export function Card({
  title,
  description,
  actions,
  children,
  className = '',
  padded = true,
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section className={`border border-ebony/10 bg-white/85 ${className}`}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-ebony/10 px-5 py-4">
          <div>
            {title && <h2 className="font-display text-xl text-ebony">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-ebony/50">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={padded ? 'p-5' : ''}>{children}</div>
    </section>
  );
}

/* ---------------------------------- Buttons --------------------------------- */

type ButtonProps = {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  variant?: 'primary' | 'brass' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
  disabled?: boolean;
  className?: string;
};

export function Button({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled,
  className = '',
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium uppercase tracking-[0.16em] transition-colors disabled:cursor-not-allowed disabled:opacity-40';
  const sizes = size === 'sm' ? 'px-3 py-1.5 text-[0.625rem]' : 'px-4 py-2.5 text-[0.6875rem]';
  const variants = {
    primary: 'bg-ebony text-ivory hover:bg-ebony-3',
    brass: 'bg-brass text-ebony hover:bg-[#d9b64a]',
    ghost: 'border border-ebony/20 bg-transparent text-ebony hover:border-ebony/50',
    danger: 'border border-rose-300 bg-transparent text-rose-700 hover:bg-rose-50',
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${sizes} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
}

/* ---------------------------------- Champs ---------------------------------- */

const inputClass = (error?: string) =>
  `w-full border bg-white px-3 py-2.5 text-sm text-ebony outline-none transition-colors placeholder:text-ebony/25 focus:border-cognac ${
    error ? 'border-rose-400' : 'border-ebony/15 hover:border-ebony/30'
  }`;

export function Field({
  label,
  error,
  hint,
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[0.625rem] font-medium uppercase tracking-[0.18em] text-ebony/60">
        {label}
      </span>
      <input {...props} className={inputClass(error)} aria-invalid={Boolean(error)} />
      {error ? (
        <span className="mt-1 block text-xs text-rose-600" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-ebony/40">{hint}</span>
      ) : null}
    </label>
  );
}

export function SelectField({
  label,
  error,
  hint,
  className = '',
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[0.625rem] font-medium uppercase tracking-[0.18em] text-ebony/60">
        {label}
      </span>
      <select {...props} className={inputClass(error)} aria-invalid={Boolean(error)}>
        {children}
      </select>
      {error ? (
        <span className="mt-1 block text-xs text-rose-600" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-ebony/40">{hint}</span>
      ) : null}
    </label>
  );
}

export function TextAreaField({
  label,
  error,
  hint,
  className = '',
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  hint?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[0.625rem] font-medium uppercase tracking-[0.18em] text-ebony/60">
        {label}
      </span>
      <textarea {...props} className={`${inputClass(error)} min-h-[7rem] resize-y`} aria-invalid={Boolean(error)} />
      {error ? (
        <span className="mt-1 block text-xs text-rose-600" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="mt-1 block text-xs text-ebony/40">{hint}</span>
      ) : null}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-start gap-3 text-left"
    >
      <span
        className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors duration-200 ${
          checked ? 'bg-forest' : 'bg-ebony/20'
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all duration-200 ${
            checked ? 'left-[18px]' : 'left-0.5'
          }`}
        />
      </span>
      <span>
        <span className="block text-sm font-medium text-ebony">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-ebony/45">{description}</span>}
      </span>
    </button>
  );
}

/* ---------------------------------- Divers ---------------------------------- */

const badgeTones: Record<string, string> = {
  green: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  rose: 'bg-rose-50 text-rose-800 ring-rose-200',
  blue: 'bg-sky-50 text-sky-800 ring-sky-200',
  violet: 'bg-violet-50 text-violet-800 ring-violet-200',
  neutral: 'bg-ebony/5 text-ebony/60 ring-ebony/10',
  brass: 'bg-brass/10 text-[#7a5c00] ring-brass/30',
};

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[0.625rem] font-medium uppercase tracking-[0.14em] ring-1 ${badgeTones[tone] || badgeTones.neutral}`}
    >
      {children}
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'md' | 'lg';
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-end justify-center bg-ebony/60 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className={`max-h-[92vh] w-full overflow-y-auto bg-[#f8f3ea] shadow-2xl ${
              size === 'lg' ? 'max-w-3xl' : 'max-w-lg'
            }`}
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <header className="flex items-center justify-between border-b border-ebony/10 px-5 py-4">
              <h2 className="font-display text-2xl text-ebony">{title}</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fermer"
                className="flex h-8 w-8 items-center justify-center text-ebony/50 hover:text-ebony"
              >
                <X className="h-4 w-4" />
              </button>
            </header>
            <div className="px-5 py-5">{children}</div>
            {footer && (
              <footer className="flex flex-wrap justify-end gap-2 border-t border-ebony/10 px-5 py-4">
                {footer}
              </footer>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Table({ headers, children }: { headers: string[]; children: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-ebony/10">
            {headers.map((header) => (
              <th
                key={header}
                className="px-4 py-3 text-[0.625rem] font-medium uppercase tracking-[0.18em] text-ebony/45"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ebony/5">{children}</tbody>
      </table>
    </div>
  );
}

export function EmptyState({
  title,
  text,
  action,
}: {
  title: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <p className="font-display text-2xl text-ebony">{title}</p>
      {text && <p className="mt-2 max-w-sm text-sm text-ebony/50">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Spinner({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16" role="status">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-ebony/10 border-t-cognac" />
      <span className="text-[0.625rem] uppercase tracking-[0.24em] text-ebony/40">{label}</span>
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
}) {
  return (
    <div className="border border-ebony/10 bg-white/85 p-5">
      <div className="flex items-center justify-between">
        <p className="text-[0.625rem] uppercase tracking-[0.2em] text-ebony/45">{label}</p>
        {icon && <span className="text-cognac">{icon}</span>}
      </div>
      <p className="mt-2 font-display text-3xl text-ebony">{value}</p>
      {hint && <p className="mt-1 text-xs text-ebony/45">{hint}</p>}
    </div>
  );
}
