import { useEffect, useReducer, useRef } from 'react';
import { fetchCurrentWeather } from '../api/weather';
import { savedLocationsReducer } from '../reducers/savedLocationsReducer';
import { readLocalStorage, useLocalStorage } from './useLocalStorage';
import type { SavedLocation } from '../types';

const STORAGE_KEY = 'weather-dashboard-saved-locations';

function initializeSavedLocations(): SavedLocation[] {
  const storedLocations = readLocalStorage<unknown>(STORAGE_KEY, []);
  if (!Array.isArray(storedLocations)) return [];

  return storedLocations.map((location) =>
    location.status === 'loading' ? { ...location, status: 'idle' } : location,
  );
}

async function refreshSavedLocation(
  location: SavedLocation,
  controller: AbortController,
  controllers: Map<string, AbortController>,
  dispatch: React.Dispatch<Parameters<typeof savedLocationsReducer>[1]>,
) {
  const { signal } = controller;

  try {
    const weather = await fetchCurrentWeather(
      location.latitude,
      location.longitude,
      'metric',
      signal,
    );

    if (signal.aborted || controllers.get(location.id) !== controller) return;

    dispatch({
      type: 'REFRESH_SUCCESS',
      id: location.id,
      weather: {
        tempC: weather.temperature,
        code: weather.weatherCode,
        fetchedAt: Date.now(),
      },
    });
  } catch {
    if (!signal.aborted && controllers.get(location.id) === controller) {
      dispatch({
        type: 'REFRESH_ERROR',
        id: location.id,
        error: 'Unable to refresh weather. Please try again.',
      });
    }
  } finally {
    if (controllers.get(location.id) === controller) controllers.delete(location.id);
  }
}

export function useSavedLocations() {
  const [savedLocations, dispatch] = useReducer(
    savedLocationsReducer,
    [],
    initializeSavedLocations,
  );
  const controllersRef = useRef(new Map<string, AbortController>());

  const addLocation = (location: SavedLocation) => {
    dispatch({ type: 'ADD_LOCATION', location });
  };

  const removeLocation = (id: string) => {
    controllersRef.current.get(id)?.abort();
    controllersRef.current.delete(id);
    dispatch({ type: 'REMOVE_LOCATION', id });
  };

  const refreshLocation = (location: SavedLocation) => {
    controllersRef.current.get(location.id)?.abort();
    const controller = new AbortController();
    controllersRef.current.set(location.id, controller);
    dispatch({ type: 'REFRESH_START', id: location.id });
    void refreshSavedLocation(location, controller, controllersRef.current, dispatch);
  };

  useLocalStorage(STORAGE_KEY, savedLocations);

  useEffect(
    () => () => {
      controllersRef.current.forEach((controller) => controller.abort());
      controllersRef.current.clear();
    },
    [],
  );

  return { savedLocations, addLocation, removeLocation, refreshLocation };
}
