import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useStore } from '../../contexts/StoreContext';
import { useLang } from '../../contexts/LangContext';
import { LangToggle, ThemeToggle } from './Controls';

const linkKeys = [
  { to: '/boutique', key: 'nav.shop' },
  { to: '/atelier', key: 'nav.atelier' },
  { to: '/contact', key: 'nav.contact' },
];

export default function Nav() {
  const { count } = useCart();
  const { settings } = useStore();
  const { t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'border-b border-white/5 bg-ebony/85 backdrop-blur-xl'
            : 'bg-gradient-to-b from-ebony/60 to-transparent'
        }`}
      >
        <div className="container-x flex h-20 items-center justify-between gap-6">
          <Link to="/" className="relative z-10 shrink-0" aria-label="Olfa Creation — accueil">
            <span className="block font-display text-[1.6rem] leading-none tracking-[0.22em] text-ivory">
              OLFA
            </span>
            <span className="mt-1 block text-[0.5rem] font-medium uppercase tracking-[0.62em] text-brass">
              CREATION
            </span>
          </Link>

          <nav className="hidden items-center gap-10 md:flex" aria-label="Navigation principale">
            {linkKeys.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `group relative py-2 text-[0.6875rem] uppercase tracking-[0.24em] transition-colors duration-300 ${
                    isActive ? 'text-brass' : 'text-ivory/75 hover:text-ivory'
                  }`
                }
              >
                {t(link.key)}
                <span
                  aria-hidden
                  className="absolute -bottom-0.5 left-0 h-px w-0 bg-brass transition-all duration-500 group-hover:w-full"
                />
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/panier"
              className="relative flex h-11 items-center gap-2 px-3 text-ivory/85 transition-colors hover:text-brass"
              aria-label={`Panier, ${count} article${count > 1 ? 's' : ''}`}
            >
              <ShoppingBag className="h-5 w-5" strokeWidth={1.4} />
              <span className="hidden text-[0.6875rem] uppercase tracking-[0.2em] sm:inline">{t('nav.cart')}</span>
              <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brass px-1 font-sans text-[0.625rem] font-semibold text-ebony">
                {count}
              </span>
            </Link>
            <div className="hidden items-center gap-2 sm:flex">
              <LangToggle />
              <ThemeToggle />
            </div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="ml-1 flex h-11 w-11 items-center justify-center border border-white/15 text-ivory transition-colors hover:border-brass/60 hover:text-brass md:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-5 w-5" strokeWidth={1.4} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[70] flex flex-col bg-ebony/95 backdrop-blur-2xl md:hidden"
          >
            <div className="container-x flex h-20 items-center justify-between">
              <span className="font-display text-2xl tracking-[0.22em]">OLFA</span>
              <div className="flex items-center gap-2">
                <LangToggle />
                <ThemeToggle />
                <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Fermer le menu"
                className="flex h-11 w-11 items-center justify-center border border-white/15 text-ivory"
              >
                <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <nav className="container-x flex flex-1 flex-col justify-center gap-2">
              {linkKeys.map((link, i) => (
                <motion.div
                  key={link.to}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + i * 0.07, duration: 0.6 }}
                >
                  <NavLink
                    to={link.to}
                    className="block border-b border-white/10 py-5 font-display text-4xl text-ivory"
                  >
                    {t(link.key)}
                  </NavLink>
                </motion.div>
              ))}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-10 text-xs uppercase tracking-[0.28em] text-ivory/50"
              >
                {settings?.address_city || 'Suisse'} · Maroquinerie artisanale
              </motion.p>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
