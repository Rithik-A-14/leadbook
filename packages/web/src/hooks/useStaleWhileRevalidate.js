import { useCallback, useEffect, useRef, useState } from 'react';

const swrCache = new Map();

/**
 * Stale-while-revalidate hook: returns cached data immediately when present,
 * refetches in the background on mount, window focus, and network reconnect.
 */
export function useStaleWhileRevalidate(key, fetcher) {
  const cached = swrCache.has(key) ? swrCache.get(key) : null;
  const [data, setData] = useState(cached);
  const [loading, setLoading] = useState(cached === null);
  const [error, setError] = useState(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const revalidate = useCallback(async () => {
    try {
      const next = await fetcherRef.current();
      swrCache.set(key, next);
      setData(next);
      setError(null);
    } catch (err) {
      if (!swrCache.has(key)) {
        setError(err.message || 'Failed to load data.');
      }
    } finally {
      setLoading(false);
    }
  }, [key]);

  useEffect(() => {
    const hasCached = swrCache.has(key);
    if (hasCached) {
      setData(swrCache.get(key));
      setLoading(false);
    } else {
      setLoading(true);
    }
    revalidate();

    const onFocus = () => revalidate();
    const onOnline = () => revalidate();
    window.addEventListener('focus', onFocus);
    window.addEventListener('online', onOnline);
    return () => {
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('online', onOnline);
    };
  }, [key, revalidate]);

  return { data, loading, error, revalidate };
}
