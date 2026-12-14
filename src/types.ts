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
