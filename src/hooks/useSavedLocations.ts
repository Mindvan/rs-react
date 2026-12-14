import { useEffect, useReducer, useRef } from 'react';
import { fetchCurrentWeather } from '../api/weather';
import { savedLocationsReducer } from '../reducers/savedLocationsReducer';
import type { SavedLocation } from '../types';

const STORAGE_KEY = 'weather-dashboard-saved-locations';

function initializeSavedLocations(): SavedLocation[] {
  try {
    const storedLocations = localStorage.getItem(STORAGE_KEY);
    if (!storedLocations) return [];

    const parsedLocations: unknown = JSON.parse(storedLocations);
    if (!Array.isArray(parsedLocations)) return [];

    return parsedLocations.map((location) =>
      location.status === 'loading' ? { ...location, status: 'idle' } : location,
    );
  } catch {
    return [];
  }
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

  useEffect(() => {
    try {
      const serializedLocations = JSON.stringify(savedLocations);
      if (localStorage.getItem(STORAGE_KEY) !== serializedLocations) {
        localStorage.setItem(STORAGE_KEY, serializedLocations);
      }
    } catch {
      // Storage may be unavailable or full.
    }
  }, [savedLocations]);

  useEffect(
    () => () => {
      controllersRef.current.forEach((controller) => controller.abort());
      controllersRef.current.clear();
    },
    [],
  );

  return { savedLocations, addLocation, removeLocation, refreshLocation };
}
