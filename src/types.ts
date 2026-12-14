export type Units = 'metric' | 'imperial';

export interface SearchRequest {
  city: string;
  units: Units;
}

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
}

export interface CurrentWeatherResponse {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
  current_units: {
    temperature_2m: string;
  };
}

export interface CurrentWeather {
  temperature: number;
  weatherCode: number;
  temperatureUnit: string;
}

export interface WeatherResult {
  location: GeocodingResult;
  weather: CurrentWeather;
}

export interface CompletedWeatherResult {
  location: GeocodingResult;
  weather: CurrentWeather;
  request: SearchRequest;
  fetchedAt: number;
}

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: {
    tempC: number;
    code: number;
    fetchedAt: number;
  };
  status: Status;
  error?: string;
}

export type SavedWeather = NonNullable<SavedLocation['weather']>;
