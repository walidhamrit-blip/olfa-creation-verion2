import { Link } from 'react-router-dom';
import { useStore } from '../../contexts/StoreContext';
import { useLang } from '../../contexts/LangContext';

export default function Footer() {
  const { settings, categories } = useStore();
  const { t, lang } = useLang();
  const year = new Date().getFullYear();

  return (
    <footer className="theme-keep relative overflow-hidden border-t border-white/10 bg-[#0f0c09]">
      <div className="container-x py-16 sm:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-display text-4xl tracking-[0.18em] text-ivory">OLFA</p>
            <p className="mt-1 text-[0.6rem] uppercase tracking-[0.7em] text-brass">CREATION</p>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-ivory/60">
              {settings?.tagline ||
                'Atelier de maroquinerie artisanale. Bracelets, portefeuilles, sacs et ceintures façonnés à la main.'}
            </p>
            <div className="mt-8 flex gap-3">
              {settings?.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  className="border border-white/15 px-4 py-2 text-[0.625rem] uppercase tracking-[0.22em] text-ivory/70 transition-colors hover:border-brass/60 hover:text-brass"
                >
                  Instagram
                </a>
              )}
              <Link
                to="/admin"
                className="border border-white/15 px-4 py-2 text-[0.625rem] uppercase tracking-[0.22em] text-ivory/40 transition-colors hover:border-brass/60 hover:text-brass"
              >
                {t('footer.admin')}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-3">
            <p className="eyebrow mb-5">{t('footer.shop')}</p>
            <ul className="space-y-3 text-sm text-ivory/65">
              <li>
                <Link to="/boutique" className="transition-colors hover:text-brass">
                  {t('footer.all')}
                </Link>
              </li>
              {categories.map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/boutique?category=${category.slug}`}
                    className="transition-colors hover:text-brass"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <p className="eyebrow mb-5">{t('footer.atelier')}</p>
            <address className="not-italic text-sm leading-relaxed text-ivory/65">
              {settings?.address_line1 || 'Adresse à renseigner'}
              <br />
              {settings?.address_city || 'Suisse'}
            </address>
            <div className="mt-4 space-y-2 text-sm text-ivory/65">
              {settings?.contact_email && (
                <a href={`mailto:${settings.contact_email}`} className="block hover:text-brass">
                  {settings.contact_email}
                </a>
              )}
              {settings?.contact_phone && (
                <a
                  href={`tel:${settings.contact_phone.replace(/\s/g, '')}`}
                  className="block hover:text-brass"
                >
                  {settings.contact_phone}
                </a>
              )}
            </div>
            <div className="mt-6">
              <Link to="/contact" className="text-[0.6875rem] uppercase tracking-[0.24em] text-brass">
                {t('footer.write')}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-[0.6875rem] text-ivory/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings?.shop_name || 'Olfa Creation'}. Maroquinerie artisanale, Suisse.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/mentions-legales" className="hover:text-brass">
              {t('footer.legal')}
            </Link>
            <Link to="/contact" className="hover:text-brass">
              {t('nav.contact')}
            </Link>
            <span className="text-brass/60">{lang === 'fr' ? 'Données de démonstration' : 'Demonstration data'}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
