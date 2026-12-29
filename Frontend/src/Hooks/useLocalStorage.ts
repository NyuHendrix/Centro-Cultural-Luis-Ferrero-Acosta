import { useCallback, useEffect, useState } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((prev: T) => T)) => void, () => void] {
  const [stored, setStored] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(stored));
    } catch {
      /* almacenamiento no disponible */
    }
  }, [key, stored]);

  useEffect(() => {
    const handler = (event: StorageEvent) => {
      if (event.key !== key || event.newValue === null) return;
      try {
        setStored(JSON.parse(event.newValue));
      } catch {
        /* ignorar */
      }
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, [key]);

  const update = useCallback((value: T | ((prev: T) => T)) => {
    setStored((prev) => (typeof value === 'function' ? (value as (previous: T) => T)(prev) : value));
  }, []);

  const remove = useCallback(() => setStored(initialValue), [initialValue]);

  return [stored, update, remove];
}