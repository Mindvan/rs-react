import { useLocationRefresh } from './hooks/useLocationRefresh';
import { SavedLocationWeather } from './SavedLocationWeather';
import type { SavedLocation, SavedWeather } from './types';

interface SavedLocationItemProps {
  location: SavedLocation;
  onRemove: (id: string) => void;
  onRefreshStart: (id: string) => void;
  onRefreshSuccess: (id: string, weather: SavedWeather) => void;
  onRefreshError: (id: string, error: string) => void;
}

export function SavedLocationItem({
  location,
  onRemove,
  onRefreshStart,
  onRefreshSuccess,
  onRefreshError,
}: SavedLocationItemProps) {
  const refresh = useLocationRefresh(location, {
    onRefreshStart,
    onRefreshSuccess,
    onRefreshError,
  });

  return (
    <li>
      <h3>{location.name}</h3>

      <SavedLocationWeather location={location} />

      {location.status === 'loading' && <output>Loading...</output>}

      {location.error && <p role="alert">{location.error}</p>}

      <button
        type="button"
        onClick={refresh}
        aria-label={`Refresh ${location.name} (${location.units})`}
      >
        Refresh
      </button>

      <button
        type="button"
        onClick={() => onRemove(location.id)}
        aria-label={`Remove ${location.name} (${location.units})`}
      >
        Remove
      </button>
    </li>
  );
}
