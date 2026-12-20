import { Moon, Sun } from 'lucide-react';
import { useLang } from '../../contexts/LangContext';
import { useTheme } from '../../contexts/ThemeContext';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'}
      className={`flex h-9 w-9 items-center justify-center border border-ivory/20 text-ivory/70 transition-colors hover:border-brass hover:text-brass ${className}`}
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" strokeWidth={1.5} /> : <Moon className="h-4 w-4" strokeWidth={1.5} />}
    </button>
  );
}

export function LangToggle({ className = '' }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div
      className={`flex items-center border border-ivory/20 ${className}`}
      role="group"
      aria-label="Langue"
    >
      {(['fr', 'en'] as const).map((code, index) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={`px-2.5 py-1.5 text-[0.625rem] font-medium uppercase tracking-[0.16em] transition-colors ${
            index === 0 ? 'border-r border-ivory/15' : ''
          } ${lang === code ? 'bg-brass text-ebony' : 'text-ivory/60 hover:text-ivory'}`}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
