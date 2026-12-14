import { SavedLocationItem } from './SavedLocationItem';
import type { SavedLocation, SavedWeather } from './types';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefreshStart: (id: string) => void;
  onRefreshSuccess: (id: string, weather: SavedWeather) => void;
  onRefreshError: (id: string, error: string) => void;
}

export function SavedLocations({
  locations,
  onRemove,
  onRefreshStart,
  onRefreshSuccess,
  onRefreshError,
}: SavedLocationsProps) {
  return (
    <section aria-labelledby="saved-cities-heading">
      <h2 id="saved-cities-heading">Saved cities</h2>

      {locations.length === 0 ? (
        <p>No saved cities yet.</p>
      ) : (
        <ul>
          {locations.map((location) => (
            <SavedLocationItem
              key={location.id}
              location={location}
              onRemove={onRemove}
              onRefreshStart={onRefreshStart}
              onRefreshSuccess={onRefreshSuccess}
              onRefreshError={onRefreshError}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
