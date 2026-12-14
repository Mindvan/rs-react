import { useEffect } from 'react';

export function readLocalStorage<T>(key: string, fallback: T): T {
  try {
    const storedValue = localStorage.getItem(key);
    return storedValue === null ? fallback : (JSON.parse(storedValue) as T);
  } catch {
    return fallback;
  }
}

export function useLocalStorage<T>(key: string, value: T): void {
  useEffect(() => {
    try {
      const serializedValue = JSON.stringify(value);
      if (localStorage.getItem(key) !== serializedValue) {
        localStorage.setItem(key, serializedValue);
      }
    } catch {
      // Storage may be unavailable or full.
    }
  }, [key, value]);
}
