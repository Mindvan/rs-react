import type { SavedLocation } from './types';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onRefresh: (location: SavedLocation) => void | Promise<void>;
}

export function SavedLocations({ locations, onRemove, onRefresh }: SavedLocationsProps) {
  return (
    <section aria-labelledby="saved-locations-heading">
      <h2 id="saved-locations-heading">Saved cities</h2>

      {locations.length === 0 && <p>No saved cities yet.</p>}

      <ul>
        {locations.map((location) => (
          <li key={location.id}>
            <h3>{location.name}</h3>

            {location.weather && (
              <>
                <p>
                  Temperature:{' '}
                  {location.units === 'metric'
                    ? location.weather.tempC.toFixed(1)
                    : (location.weather.tempC * 1.8 + 32).toFixed(1)}{' '}
                  {location.units === 'metric' ? '°C' : '°F'}
                </p>
                <p>Weather code: {location.weather.code}</p>
              </>
            )}

            {location.status === 'loading' && <output>Refreshing...</output>}
            {location.error && <p role="alert">{location.error}</p>}

            <button
              type="button"
              onClick={() => void onRefresh(location)}
              disabled={location.status === 'loading'}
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
        ))}
      </ul>
    </section>
  );
}
