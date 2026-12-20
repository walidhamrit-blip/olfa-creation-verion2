import { useStore } from '../../contexts/StoreContext';
import { useLang } from '../../contexts/LangContext';

export default function DemoNotice() {
  const { settings } = useStore();
  const { lang } = useLang();
  if (!settings?.demo_mode) return null;
  return (
    <div className="relative z-[55] border-b border-brass/20 bg-brass/10 px-4 py-2 text-center">
      <p className="text-[0.625rem] uppercase tracking-[0.2em] text-brass">
        {lang === 'fr'
          ? "Catalogue de démonstration — produits, prix et stocks fictifs, à remplacer depuis l'administration"
          : 'Demonstration catalogue — products, prices and stock are fictitious, to be replaced from the admin'}
      </p>
    </div>
  );
}
