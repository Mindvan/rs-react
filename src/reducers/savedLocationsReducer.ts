import type { SavedLocation, SavedWeather } from '../types';

export type SavedLocationsAction =
  | { type: 'ADD_LOCATION'; location: SavedLocation }
  | { type: 'REMOVE_LOCATION'; id: string }
  | { type: 'REFRESH_START'; id: string }
  | { type: 'REFRESH_SUCCESS'; id: string; weather: SavedWeather }
  | { type: 'REFRESH_ERROR'; id: string; error: string };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'ADD_LOCATION':
      return state.some((location) => location.id === action.location.id)
        ? state
        : [...state, action.location];

    case 'REMOVE_LOCATION':
      return state.filter((location) => location.id !== action.id);

    case 'REFRESH_START':
      return state.map((location) =>
        location.id === action.id ? { ...location, status: 'loading', error: undefined } : location,
      );

    case 'REFRESH_SUCCESS':
      return state.map((location) =>
        location.id === action.id && location.status === 'loading'
          ? {
              ...location,
              weather: action.weather,
              status: 'success',
              error: undefined,
            }
          : location,
      );

    case 'REFRESH_ERROR':
      return state.map((location) =>
        location.id === action.id && location.status === 'loading'
          ? { ...location, status: 'error', error: action.error }
          : location,
      );

    default:
      return state;
  }
}
