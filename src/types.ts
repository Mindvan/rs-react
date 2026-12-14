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
