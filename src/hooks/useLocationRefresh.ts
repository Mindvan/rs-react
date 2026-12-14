import { useEffect, useState } from 'react';
import { fetchCurrentWeather } from '../api/weather';
import type { SavedLocation, SavedWeather } from '../types';

interface RefreshCallbacks {
  onRefreshStart: (id: string) => void;
  onRefreshSuccess: (id: string, weather: SavedWeather) => void;
  onRefreshError: (id: string, error: string) => void;
}

export function useLocationRefresh(
  location: SavedLocation,
  { onRefreshStart, onRefreshSuccess, onRefreshError }: RefreshCallbacks,
) {
  const [refreshVersion, setRefreshVersion] = useState(0);
  const { id, latitude, longitude } = location;

  useEffect(() => {
    if (refreshVersion === 0) return;

    const controller = new AbortController();
    const { signal } = controller;

    async function refreshWeather() {
      onRefreshStart(id);

      try {
        const weather = await fetchCurrentWeather(latitude, longitude, 'metric', signal);

        if (signal.aborted) return;

        onRefreshSuccess(id, {
          tempC: weather.temperature,
          code: weather.weatherCode,
          fetchedAt: Date.now(),
        });
      } catch {
        if (signal.aborted) return;

        onRefreshError(id, 'Unable to refresh weather. Please try again.');
      }
    }

    void refreshWeather();

    return () => controller.abort();
  }, [refreshVersion, id, latitude, longitude, onRefreshStart, onRefreshSuccess, onRefreshError]);

  return () => setRefreshVersion((version) => version + 1);
}
