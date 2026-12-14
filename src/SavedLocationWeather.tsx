import type { SavedLocation } from './types';

interface SavedLocationWeatherProps {
  location: SavedLocation;
}

export function SavedLocationWeather({ location }: SavedLocationWeatherProps) {
  if (!location.weather) return null;

  const temperature =
    location.units === 'metric' ? location.weather.tempC : (location.weather.tempC * 9) / 5 + 32;

  const temperatureUnit = location.units === 'metric' ? '°C' : '°F';

  return (
    <>
      <p>
        Temperature: {temperature.toFixed(1)} {temperatureUnit}
      </p>
      <p>Weather code: {location.weather.code}</p>
    </>
  );
}
