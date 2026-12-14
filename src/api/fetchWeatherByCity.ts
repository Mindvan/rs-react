import { searchCity } from './geocoding';
import { fetchCurrentWeather } from './weather';
import type { SearchRequest, WeatherResult } from '../types';

export async function fetchWeatherByCity(
  request: SearchRequest,
  signal: AbortSignal,
): Promise<WeatherResult | null> {
  const location = await searchCity(request.city, signal);
  signal.throwIfAborted();

  if (location === null) {
    return null;
  }

  const weather = await fetchCurrentWeather(
    location.latitude,
    location.longitude,
    request.units,
    signal,
  );

  return { location, weather };
}
