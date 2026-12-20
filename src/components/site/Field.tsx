import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

const inputClass = (error?: string) =>
  `w-full border bg-ebony-2/70 px-4 py-3 text-sm text-ivory outline-none transition-colors duration-200 placeholder:text-ivory/25 focus:border-brass ${
    error ? 'border-rose-400/70' : 'border-white/15 hover:border-white/30'
  }`;

export function Field({ label, error, ...props }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-[0.625rem] uppercase tracking-[0.22em] text-ivory/60">
        {label}
      </span>
      <input {...props} className={inputClass(error)} aria-invalid={Boolean(error)} />
      {error && (
        <span className="mt-1.5 block text-xs text-rose-300" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

type AreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
};

export function TextArea({ label, error, ...props }: AreaProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-[0.625rem] uppercase tracking-[0.22em] text-ivory/60">
        {label}
      </span>
      <textarea {...props} className={`${inputClass(error)} min-h-[7rem] resize-y`} aria-invalid={Boolean(error)} />
      {error && (
        <span className="mt-1.5 block text-xs text-rose-300" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
