import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Product } from '../../lib/types';
import { formatEUR } from '../../lib/format';

export default function ProductCard({ product }: { product: Product }) {
  return (
    <motion.div whileHover={{ y: -6 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
    <Link to={`/produit/${product.slug}`} className="group block focus-visible:outline-brass">
      <div className="relative aspect-[4/5] overflow-hidden bg-ebony-2">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-[1400ms] ease-out-expo group-hover:scale-[1.06]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#2a2118,#14100d_70%)]">
            <span className="font-display text-3xl tracking-[0.3em] text-brass/60">OLFA</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ebony/50 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
        {product.is_made_to_order && (
          <span className="absolute left-4 top-4 border border-brass/40 bg-ebony/60 px-2.5 py-1 text-[0.625rem] uppercase tracking-[0.22em] text-ivory backdrop-blur-sm">
            Sur commande
          </span>
        )}
      </div>
      <div className="mt-4 flex items-start justify-between gap-4 border-t border-white/10 pt-3.5">
        <div className="min-w-0">
          <h3 className="truncate font-display text-xl leading-tight text-ivory transition-colors group-hover:text-brass">
            {product.name}
          </h3>
          <p className="mt-1 text-[0.625rem] uppercase tracking-[0.22em] text-ivory-3/80">
            {product.category_name}
          </p>
        </div>
        <p className="shrink-0 pt-0.5 text-sm text-brass">{formatEUR(product.price_minor)}</p>
      </div>
    </Link>
    </motion.div>
  );
}
