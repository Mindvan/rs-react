import { useEffect, useState } from 'react';
import { searchCity } from '../api/geocoding';
import type { GeocodingResult, SearchRequest } from '../types';

interface GeocodingState {
  location: GeocodingResult | null;
  isLoading: boolean;
  error: string | null;
}

export function useGeocoding(searchRequest: SearchRequest | null): GeocodingState {
  const [location, setLocation] = useState<GeocodingResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (searchRequest === null) {
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;

    const loadLocation = async () => {
      setIsLoading(true);
      setError(null);
      setLocation(null);

      try {
        const result = await searchCity(searchRequest.city, signal);

        if (signal.aborted) {
          return;
        }

        if (result === null) {
          setError('City not found.');
          return;
        }

        setLocation(result);
      } catch {
        if (!signal.aborted) {
          setError('Unable to find the city. Please try again.');
        }
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void loadLocation();

    return () => controller.abort();
  }, [searchRequest]);

  return { location, isLoading, error };
}
