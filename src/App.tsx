/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { useState } from 'react';
import { SearchForm } from './SearchForm';
import { SavedLocations } from './SavedLocations';
import { ErrorTrigger } from './ErrorTrigger';
import { WeatherSearchResults } from './WeatherSearchResults';
import { useWeather } from './hooks/useWeather';
import { useSavedLocations } from './hooks/useSavedLocations';
import { createSavedLocation } from './utils/createSavedLocation';
import type { SearchRequest, Units } from './types';
import styles from './App.module.css';

export function App() {
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);
  const { savedLocations, addLocation, removeLocation, refreshLocation } = useSavedLocations();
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
      addLocation(currentLocation);
    }
  };

  return (
    <main className={styles.container}>
      <h1>Weather Dashboard</h1>
      <section aria-label="Weather search">
        <SearchForm onSearch={handleSearch} />
      </section>
      <WeatherSearchResults
        searchStarted={searchRequest !== null}
        isLoading={isLoading}
        error={error}
        result={currentResult}
        onSave={handleSave}
        isSaved={Boolean(
          currentLocation && savedLocations.some((item) => item.id === currentLocation.id),
        )}
      />
      <SavedLocations
        locations={savedLocations}
        onRemove={removeLocation}
        onRefresh={refreshLocation}
      />
      <ErrorTrigger />
    </main>
  );
}
