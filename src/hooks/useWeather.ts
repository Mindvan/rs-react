import { useEffect, useState } from 'react';
import { fetchWeatherByCity } from '../api/fetchWeatherByCity';
import type { CompletedWeatherResult, SearchRequest } from '../types';

export function useWeather(searchRequest: SearchRequest | null) {
  const [result, setResult] = useState<CompletedWeatherResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (searchRequest === null) return;

    const controller = new AbortController();
    const { signal } = controller;

    const loadWeather = async () => {
      setIsLoading(true);
      setError(null);
      setResult(null);

      try {
        const response = await fetchWeatherByCity(searchRequest, signal);

        if (signal.aborted) {
          return;
        }

        if (response === null) {
          setError('City not found.');
          return;
        }

        setResult({ ...response, request: searchRequest, fetchedAt: Date.now() });
      } catch {
        if (!signal.aborted) {
          setError('Unable to load weather data. Please try again.');
        }
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    void loadWeather();

    return () => controller.abort();
  }, [searchRequest]);

  return { result, isLoading, error };
}
