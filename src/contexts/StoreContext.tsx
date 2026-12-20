import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import type { Category, Collection, Settings } from '../lib/types';

type StoreContextValue = {
  settings: Settings | null;
  categories: Category[];
  collections: Collection[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const data = await api<{ settings: Settings; categories: Category[]; collections: Collection[] }>(
        '/api/bootstrap',
      );
      setSettings(data.settings);
      setCategories(data.categories || []);
      setCollections(data.collections || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de charger la boutique');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const value = useMemo(
    () => ({ settings, categories, collections, loading, error, refresh: load }),
    [settings, categories, collections, loading, error],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore doit être utilisé dans StoreProvider');
  return ctx;
}
