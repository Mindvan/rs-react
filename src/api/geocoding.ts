import type { GeocodingResult, GeocodingResponse } from '../types';

export async function searchCity(
  city: string,
  signal: AbortSignal,
): Promise<GeocodingResult | null> {
  const params = new URLSearchParams({
    name: city,
    count: '1',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Geocoding request failed: ${response.status}`);
  }

  const data: GeocodingResponse = await response.json();

  return data.results?.[0] ?? null;
}
