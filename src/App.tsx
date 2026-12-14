import { useState } from 'react';
import { SearchForm } from './SearchForm';
import { SavedLocations } from './SavedLocations';
import { ErrorTrigger } from './ErrorTrigger';
import { WeatherSearchResults } from './WeatherSearchResults';
import { useWeather } from './hooks/useWeather';
import { useSavedLocations } from './hooks/useSavedLocations';
import { useSaveWeatherResult } from './hooks/useSaveWeatherResult';
import type { SearchRequest, Units } from './types';
import styles from './App.module.css';

export function App() {
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);
  const {
    savedLocations,
    addLocation,
    removeLocation,
    refreshStart,
    refreshSuccess,
    refreshError,
  } = useSavedLocations();

  const { result, isLoading, error } = useWeather(searchRequest);

  const { currentResult, isSaved, handleSave } = useSaveWeatherResult(
    result,
    searchRequest,
    savedLocations,
    addLocation,
  );

  const handleSearch = (city: string, units: Units) => setSearchRequest({ city, units });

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
        isSaved={isSaved}
      />
      <SavedLocations
        locations={savedLocations}
        onRemove={removeLocation}
        onRefreshStart={refreshStart}
        onRefreshSuccess={refreshSuccess}
        onRefreshError={refreshError}
      />
      <ErrorTrigger />
    </main>
  );
}
