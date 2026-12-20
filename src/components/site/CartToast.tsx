import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';

export default function CartToast() {
  const { lastAdded, dismissToast } = useCart();

  return (
    <AnimatePresence>
      {lastAdded && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-5 right-5 z-[65] w-[calc(100vw-2.5rem)] max-w-sm border border-brass/30 bg-ebony-2/95 p-4 shadow-2xl backdrop-blur-xl sm:bottom-8 sm:right-8"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brass/15 text-brass">
              <Check className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[0.625rem] uppercase tracking-[0.22em] text-brass">Ajouté au panier</p>
              <p className="mt-1 truncate font-display text-lg text-ivory">{lastAdded.name}</p>
              <div className="mt-2 flex items-center gap-4">
                <Link
                  to="/panier"
                  onClick={dismissToast}
                  className="text-[0.625rem] uppercase tracking-[0.2em] text-ivory underline decoration-brass/50 underline-offset-4 hover:text-brass"
                >
                  Voir le panier
                </Link>
                <button
                  type="button"
                  onClick={dismissToast}
                  className="text-[0.625rem] uppercase tracking-[0.2em] text-ivory/50 hover:text-ivory"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
