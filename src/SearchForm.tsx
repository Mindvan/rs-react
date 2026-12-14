import { useState, type FormEvent } from 'react';
import type { Units } from './types';
import styles from './SearchForm.module.css';

interface SearchFormProps {
  onSearch: (city: string, units: Units) => void;
}

export function SearchForm({ onSearch }: SearchFormProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(city, units);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label htmlFor="city">City</label>
      <input
        id="city"
        type="text"
        value={city}
        onChange={(event) => setCity(event.target.value)}
        placeholder="Enter city name"
      />
      <div className={styles.actions}>
        <label htmlFor="units">Units</label>
        <select
          id="units"
          value={units}
          onChange={(event) => {
            const value = event.target.value;
            if (value === 'metric' || value === 'imperial') {
              setUnits(value);
            }
          }}
        >
          <option value="metric">Metric (°C)</option>
          <option value="imperial">Imperial (°F)</option>
        </select>
        <button type="submit">Search</button>
      </div>
    </form>
  );
}
