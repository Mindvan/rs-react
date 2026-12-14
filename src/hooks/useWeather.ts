import { useEffect, useState } from 'react';
import { fetchWeatherByCity } from '../api/fetchWeatherByCity';
import type { CurrentWeather, GeocodingResult, SearchRequest } from '../types';

export function useWeather(searchRequest: SearchRequest | null) {
  const [location, setLocation] = useState<GeocodingResult | null>(null);
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (searchRequest === null) return;

    const controller = new AbortController();
    const { signal } = controller;

    const loadWeather = async () => {
      setIsLoading(true);
      setError(null);
      setLocation(null);
      setWeather(null);

      try {
        const result = await fetchWeatherByCity(searchRequest, signal);

        if (signal.aborted) {
          return;
        }

        if (result === null) {
          setError('City not found.');
          return;
        }

        setLocation(result.location);
        setWeather(result.weather);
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

  return { location, weather, isLoading, error };
}
