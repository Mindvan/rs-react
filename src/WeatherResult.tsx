import type { CurrentWeather, GeocodingResult } from './types';

interface WeatherResultProps {
  location: GeocodingResult;
  weather: CurrentWeather;
  onSave: () => void;
  isSaved: boolean;
}

export function WeatherResult({ location, weather, onSave, isSaved }: WeatherResultProps) {
  return (
    <div>
      <h3>{location.name}</h3>
      <p>
        Temperature: {weather.temperature} {weather.temperatureUnit}
      </p>
      <p>Weather code: {weather.weatherCode}</p>

      <button type="button" onClick={onSave} disabled={isSaved}>
        {isSaved ? 'Saved' : 'Save'}
      </button>
    </div>
  );
}
