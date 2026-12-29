import { useCallback, useEffect, useRef, useState } from 'react';

interface FetchOptions<T> {
  immediate?: boolean;
  initialData?: T | null;
}

export function useFetch<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: import('react').DependencyList = [],
  { immediate = true, initialData = null }: FetchOptions<T> = {},
) {
  const [data, setData] = useState<T | null>(initialData);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(immediate);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const execute = useCallback(async (signal?: AbortSignal): Promise<T | null> => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcherRef.current(signal ?? new AbortController().signal);
      setData(result);
      return result;
    } catch (err) {
      if (!(err instanceof Error && err.name === 'AbortError')) {
        setError(err instanceof Error ? err : new Error(String(err)));
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!immediate) return undefined;
    const controller = new AbortController();
    execute(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, error, loading, refetch: execute, setData };
}