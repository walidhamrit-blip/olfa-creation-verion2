import { Link } from 'react-router-dom';

export default function PageHero({
  eyebrow,
  title,
  description,
  image,
  crumb,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  image?: string;
  crumb?: { label: string; to: string };
}) {
  return (
    <section className="relative overflow-hidden bg-ebony">
      {image && (
        <>
          <img
            src={image}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-ebony/70 via-ebony/80 to-ebony" />
        </>
      )}
      <div className="container-x relative z-10 pb-16 pt-14 sm:pb-20 sm:pt-20">
        {crumb && (
          <Link
            to={crumb.to}
            className="mb-6 inline-flex items-center gap-2 text-[0.625rem] uppercase tracking-[0.24em] text-ivory/50 transition-colors hover:text-brass"
          >
            ← {crumb.label}
          </Link>
        )}
        <p className="eyebrow mb-4">{eyebrow}</p>
        <h1 className="display max-w-3xl text-4xl text-ivory sm:text-5xl lg:text-6xl">{title}</h1>
        {description && (
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-ivory/65 sm:text-base">{description}</p>
        )}
        <div className="hairline mt-8 w-full max-w-xs" />
      </div>
    </section>
  );
}
