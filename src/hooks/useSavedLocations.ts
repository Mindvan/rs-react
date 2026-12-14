import { useCallback, useReducer } from 'react';
import { savedLocationsReducer } from '../reducers/savedLocationsReducer';
import { readLocalStorage, useLocalStorage } from './useLocalStorage';
import type { SavedLocation, SavedWeather } from '../types';

const STORAGE_KEY = 'weather-dashboard-saved-locations';

function initializeSavedLocations(): SavedLocation[] {
  const storedLocations = readLocalStorage<SavedLocation[]>(STORAGE_KEY, []);

  if (!Array.isArray(storedLocations)) return [];

  return storedLocations.map((location) =>
    location.status === 'loading' ? { ...location, status: 'idle' } : location,
  );
}

export function useSavedLocations() {
  const [savedLocations, dispatch] = useReducer(
    savedLocationsReducer,
    [],
    initializeSavedLocations,
  );

  useLocalStorage(STORAGE_KEY, savedLocations);

  const addLocation = (location: SavedLocation) => {
    dispatch({ type: 'ADD_LOCATION', location });
  };

  const removeLocation = (id: string) => {
    dispatch({ type: 'REMOVE_LOCATION', id });
  };

  const refreshStart = useCallback((id: string) => {
    dispatch({ type: 'REFRESH_START', id });
  }, []);

  const refreshSuccess = useCallback((id: string, weather: SavedWeather) => {
    dispatch({ type: 'REFRESH_SUCCESS', id, weather });
  }, []);

  const refreshError = useCallback((id: string, error: string) => {
    dispatch({ type: 'REFRESH_ERROR', id, error });
  }, []);

  return {
    savedLocations,
    addLocation,
    removeLocation,
    refreshStart,
    refreshSuccess,
    refreshError,
  };
}
