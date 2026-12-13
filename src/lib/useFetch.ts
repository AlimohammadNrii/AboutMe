import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError } from './api';

export function useFetch<T>(path: string | null, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!!path);
  const [error, setError] = useState<string | null>(null);
  const version = useRef(0);

  const load = useCallback(async () => {
    if (!path) return;
    const current = ++version.current;
    setLoading(true);
    setError(null);
    try {
      const result = await api<T>(path);
      if (current === version.current) setData(result);
    } catch (err) {
      if (current === version.current) {
        setError(err instanceof ApiError ? err.code : 'NETWORK_ERROR');
      }
    } finally {
      if (current === version.current) setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, ...deps]);

  return { data, loading, error, reload: load, setData };
}

export type ContentBundle = {
  testimonials: {
    id: string;
    name: string;
    nameFa: string;
    role: string;
    roleFa: string;
    quote: string;
    quoteFa: string;
    rating: number;
  }[];
  faqs: { id: string; question: string; questionFa: string; answer: string; answerFa: string }[];
  portfolio: import('./types').PortfolioProject[];
  packages: import('./types').PackageDto[];
  posts: import('./types').BlogPostDto[];
  products: import('./types').Product[];
};

export const useContent = () => useFetch<ContentBundle>('/content');
