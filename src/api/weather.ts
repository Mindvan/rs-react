import type { CurrentWeather, CurrentWeatherResponse, Units } from '../types';

export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  units: Units,
  signal: AbortSignal,
): Promise<CurrentWeather> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: units === 'metric' ? 'celsius' : 'fahrenheit',
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Weather request failed: ${response.status}`);
  }

  const data: CurrentWeatherResponse = await response.json();

  return {
    temperature: data.current.temperature_2m,
    weatherCode: data.current.weather_code,
    temperatureUnit: data.current_units.temperature_2m,
  };
}
