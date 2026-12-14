import { useCallback } from 'react';
import { createSavedLocation } from '../utils/createSavedLocation';
import type { CompletedWeatherResult, SavedLocation, SearchRequest } from '../types';

export function useSaveWeatherResult(
  result: CompletedWeatherResult | null,
  searchRequest: SearchRequest | null,
  savedLocations: SavedLocation[],
  addLocation: (location: SavedLocation) => void,
) {
  const currentResult = result && result.request === searchRequest ? result : null;
  const currentLocation = currentResult
    ? createSavedLocation(
        currentResult.location,
        currentResult.weather,
        currentResult.request.units,
        currentResult.fetchedAt,
      )
    : null;

  const isSaved = Boolean(
    currentLocation && savedLocations.some((item) => item.id === currentLocation.id),
  );

  const handleSave = useCallback(() => {
    if (currentLocation) {
      addLocation(currentLocation);
    }
  }, [addLocation, currentLocation]);

  return { currentResult, isSaved, handleSave };
}
