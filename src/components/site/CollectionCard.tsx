import { Link } from 'react-router-dom';
import type { Collection } from '../../lib/types';

export default function CollectionCard({
  collection,
  large = false,
}: {
  collection: Collection;
  large?: boolean;
}) {
  return (
    <Link
      to={`/boutique?collection=${collection.slug}`}
      className={`group relative block overflow-hidden bg-ebony-2 ${large ? 'aspect-[4/5] sm:aspect-[16/11]' : 'aspect-[4/5]'}`}
    >
      {collection.image_url && (
        <img
          src={collection.image_url}
          alt={collection.name}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-[1600ms] ease-out-expo group-hover:scale-[1.07]"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-ebony/90 via-ebony/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
        <p className="eyebrow mb-2">Collection</p>
        <h3 className={`${large ? 'text-3xl sm:text-4xl' : 'text-2xl'} font-display text-ivory`}>
          {collection.name}
        </h3>
        {collection.tagline && (
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ivory/70">{collection.tagline}</p>
        )}
        <span className="mt-4 inline-flex items-center gap-2 text-[0.6875rem] uppercase tracking-[0.24em] text-brass">
          Découvrir
          <span aria-hidden className="inline-block h-px w-6 bg-brass/60 transition-all duration-500 group-hover:w-10" />
        </span>
      </div>
    </Link>
  );
}
