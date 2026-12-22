import { useEffect, useState } from 'react';
import { api } from '../api/client';
import type { ProductPage, ProductQuery } from '../../shared/types';

export function useProducts(query: ProductQuery) {
  const [data, setData] = useState<ProductPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const key = JSON.stringify(query);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.products(JSON.parse(key) as ProductQuery)
      .then((page) => { if (!cancelled) { setData(page); setError(null); } })
      .catch((e: Error) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [key]);

  return { data, error, loading };
}
