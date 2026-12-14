/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
import { SearchForm } from './SearchForm';
import styles from './App.module.css';

export function App() {
  return (
    <main className={styles.container}>
      <h1>Weather Dashboard</h1>
      <section aria-label="Weather search">
        <SearchForm
          onSearch={(city, units) => {
            console.log({ city, units });
          }}
        />
      </section>
      <section aria-labelledby="results-heading">
        <h2 id="results-heading">Weather results</h2>
        <p>Search for a city to see the weather.</p>
      </section>
    </main>
  );
}
