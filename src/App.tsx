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
import { useWeather } from './hooks/useWeather';
import type { SearchRequest, Units } from './types';
import styles from './App.module.css';

export function App() {
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);

  const { location, weather, isLoading, error } = useWeather(searchRequest);

  const handleSearch = (city: string, units: Units) => {
    setSearchRequest({ city, units });
  };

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

        {location && weather && (
          <div>
            <h3>{location.name}</h3>
            <p>
              Temperature: {weather.temperature} {weather.temperatureUnit}
            </p>
            <p>Weather code: {weather.weatherCode}</p>
          </div>
        )}
      </section>
    </main>
  );
}
