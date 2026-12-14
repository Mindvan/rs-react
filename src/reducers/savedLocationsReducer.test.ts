import { describe, expect, it } from 'vitest';
import { savedLocationsReducer } from './savedLocationsReducer';
import type { SavedLocation, SavedWeather } from '../types';

const london: SavedLocation = {
  id: '2643743-metric',
  name: 'London',
  latitude: 51.5085,
  longitude: -0.1257,
  units: 'metric',
  status: 'idle',
  weather: { tempC: 10, code: 3, fetchedAt: 1000 },
};
const paris: SavedLocation = {
  id: '2988507-metric',
  name: 'Paris',
  latitude: 48.8534,
  longitude: 2.3488,
  units: 'metric',
  status: 'idle',
};
const weather: SavedWeather = { tempC: 15, code: 0, fetchedAt: 2000 };
const loading: SavedLocation = { ...london, status: 'loading' };

describe('savedLocationsReducer', () => {
  it('adds a location', () => {
    expect(savedLocationsReducer([], { type: 'ADD_LOCATION', location: london })).toEqual([london]);
  });
  it('ignores duplicates', () => {
    const state = [london];
    expect(savedLocationsReducer(state, { type: 'ADD_LOCATION', location: london })).toBe(state);
  });
  it('allows different units', () => {
    const imperial: SavedLocation = { ...london, id: '2643743-imperial', units: 'imperial' };
    expect(savedLocationsReducer([london], { type: 'ADD_LOCATION', location: imperial })).toEqual([
      london,
      imperial,
    ]);
  });
  it('removes only the selected location', () => {
    expect(
      savedLocationsReducer([london, paris], { type: 'REMOVE_LOCATION', id: london.id }),
    ).toEqual([paris]);
  });
  it('starts loading and preserves weather', () => {
    const result = savedLocationsReducer([london, paris], { type: 'REFRESH_START', id: london.id });
    expect(result[0]?.status).toBe('loading');
    expect(result[0]?.weather).toEqual(london.weather);
    expect(result[1]).toBe(paris);
  });
  it('clears a previous error', () => {
    const failed: SavedLocation = { ...london, status: 'error', error: 'Network error' };
    const result = savedLocationsReducer([failed], { type: 'REFRESH_START', id: london.id });
    expect(result[0]?.status).toBe('loading');
    expect(result[0]?.error).toBeUndefined();
  });
  it('updates weather on success', () => {
    const result = savedLocationsReducer([loading, paris], {
      type: 'REFRESH_SUCCESS',
      id: london.id,
      weather,
    });
    expect(result[0]).toMatchObject({ status: 'success', weather });
    expect(result[0]?.error).toBeUndefined();
    expect(result[1]).toBe(paris);
  });
  it('preserves old weather on error', () => {
    const result = savedLocationsReducer([loading, paris], {
      type: 'REFRESH_ERROR',
      id: london.id,
      error: 'Network error',
    });
    expect(result[0]).toMatchObject({
      status: 'error',
      error: 'Network error',
      weather: london.weather,
    });
    expect(result[1]).toBe(paris);
  });
  it('ignores a response for a removed location', () => {
    expect(
      savedLocationsReducer([paris], { type: 'REFRESH_SUCCESS', id: london.id, weather }),
    ).toEqual([paris]);
  });
  it('ignores a response when not loading', () => {
    expect(
      savedLocationsReducer([london], { type: 'REFRESH_SUCCESS', id: london.id, weather }),
    ).toEqual([london]);
    expect(
      savedLocationsReducer([london], {
        type: 'REFRESH_ERROR',
        id: london.id,
        error: 'Late error',
      }),
    ).toEqual([london]);
  });
  it('does not mutate the original state', () => {
    const state = [{ ...london }, { ...paris }];
    const snapshot = structuredClone(state);
    state.forEach((location) => {
      Object.freeze(location.weather);
      Object.freeze(location);
    });
    Object.freeze(state);
    const result = savedLocationsReducer(state, { type: 'REFRESH_START', id: london.id });
    expect(state).toEqual(snapshot);
    expect(result).not.toBe(state);
    expect(result[0]).not.toBe(state[0]);
    expect(result[1]).toBe(state[1]);
  });
});
