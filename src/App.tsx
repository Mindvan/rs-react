/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useReducer, useState } from 'react';
import { SearchForm } from './SearchForm';
import { SavedLocations } from './SavedLocations';
import { WeatherResult } from './WeatherResult';
import { useWeather } from './hooks/useWeather';
import { savedLocationsReducer } from './reducers/savedLocationsReducer';
import { createSavedLocation } from './utils/createSavedLocation';
import type { SearchRequest, Units } from './types';
import styles from './App.module.css';

export function App() {
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);
  const [savedLocations, dispatch] = useReducer(savedLocationsReducer, []);
  const { result, isLoading, error } = useWeather(searchRequest);

  const handleSearch = (city: string, units: Units) => setSearchRequest({ city, units });

  const currentResult = result && result.request === searchRequest ? result : null;
  const currentLocation = currentResult
    ? createSavedLocation(
        currentResult.location,
        currentResult.weather,
        currentResult.request.units,
        currentResult.fetchedAt,
      )
    : null;

  const handleSave = () => {
    if (currentLocation) {
      dispatch({ type: 'ADD_LOCATION', location: currentLocation });
    }
  };

  const handleRemove = (id: string) => dispatch({ type: 'REMOVE_LOCATION', id });

  return (
    <main className={styles.container}>
      <h1>Weather Dashboard</h1>
      <section aria-label="Weather search">
        <SearchForm onSearch={handleSearch} />
      </section>
      <section aria-labelledby="results-heading">
        <h2 id="results-heading">Weather results</h2>
        {!searchRequest && <p>Search for a city to see the weather.</p>}
        {isLoading && <output>Loading...</output>}
        {error && <p role="alert">{error}</p>}
        {currentResult && currentLocation && (
          <WeatherResult
            location={currentResult.location}
            weather={currentResult.weather}
            onSave={handleSave}
            isSaved={savedLocations.some((item) => item.id === currentLocation.id)}
          />
        )}
      </section>
      <SavedLocations locations={savedLocations} onRemove={handleRemove} />
    </main>
  );
}
