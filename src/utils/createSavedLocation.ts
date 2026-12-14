import type { CurrentWeather, GeocodingResult, SavedLocation, Units } from '../types';

export function createSavedLocation(
  location: GeocodingResult,
  weather: CurrentWeather,
  units: Units,
  fetchedAt: number,
): SavedLocation {
  const tempC = units === 'imperial' ? ((weather.temperature - 32) * 5) / 9 : weather.temperature;

  return {
    id: `${location.id}-${units}`,
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    units,
    weather: {
      tempC,
      code: weather.weatherCode,
      fetchedAt,
    },
    status: 'success',
  };
}
