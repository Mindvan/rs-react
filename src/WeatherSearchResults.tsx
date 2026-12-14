import { WeatherResult } from './WeatherResult';
import type { CompletedWeatherResult } from './types';

interface WeatherSearchResultsProps {
  searchStarted: boolean;
  isLoading: boolean;
  error: string | null;
  result: CompletedWeatherResult | null;
  onSave: () => void;
  isSaved: boolean;
}

export function WeatherSearchResults({
  searchStarted,
  isLoading,
  error,
  result,
  onSave,
  isSaved,
}: WeatherSearchResultsProps) {
  return (
    <section aria-labelledby="results-heading">
      <h2 id="results-heading">Weather results</h2>
      {!searchStarted && <p>Search for a city to see the weather.</p>}
      {isLoading && <output>Loading...</output>}
      {error && <p role="alert">{error}</p>}
      {result && (
        <WeatherResult
          location={result.location}
          weather={result.weather}
          onSave={onSave}
          isSaved={isSaved}
        />
      )}
    </section>
  );
}
