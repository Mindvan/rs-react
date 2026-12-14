import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { useSavedLocations } from './useSavedLocations';
import type { SavedLocation, SavedWeather } from '../types';

const STORAGE_KEY = 'weather-dashboard-saved-locations';

const london: SavedLocation = {
  id: '2643743-metric',
  name: 'London',
  latitude: 51.5085,
  longitude: -0.1257,
  units: 'metric',
  status: 'success',
  weather: { tempC: 10, code: 3, fetchedAt: 1000 },
};

const newWeather: SavedWeather = {
  tempC: 20,
  code: 0,
  fetchedAt: 2000,
};

beforeEach(() => localStorage.clear());

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

it('starts with an empty list', () => {
  const { result } = renderHook(() => useSavedLocations());

  expect(result.current.savedLocations).toEqual([]);
});

it('restores saved locations', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([london]));

  const { result } = renderHook(() => useSavedLocations());

  expect(result.current.savedLocations).toEqual([london]);
});

it('persists locations across unmount and remount', () => {
  const first = renderHook(() => useSavedLocations());

  act(() => first.result.current.addLocation(london));

  expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')).toEqual([london]);

  first.unmount();

  const second = renderHook(() => useSavedLocations());

  expect(second.result.current.savedLocations).toEqual([london]);
});

it('resets persisted loading to idle and preserves weather', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([{ ...london, status: 'loading' }]));

  const { result } = renderHook(() => useSavedLocations());

  const expected = [{ ...london, status: 'idle' }];

  expect(result.current.savedLocations).toEqual(expected);

  expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null')).toEqual(expected);
});

it('handles invalid JSON', () => {
  localStorage.setItem(STORAGE_KEY, 'invalid JSON');

  const { result } = renderHook(() => useSavedLocations());

  expect(result.current.savedLocations).toEqual([]);
});

it('ignores stored values that are not arrays', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ invalid: true }));

  const { result } = renderHook(() => useSavedLocations());

  expect(result.current.savedLocations).toEqual([]);
});

it('handles localStorage read errors', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('Storage unavailable');
  });

  const { result } = renderHook(() => useSavedLocations());

  expect(result.current.savedLocations).toEqual([]);
});

it('keeps application state when localStorage writes fail', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Storage quota exceeded', 'QuotaExceededError');
  });

  const { result } = renderHook(() => useSavedLocations());

  act(() => result.current.addLocation(london));

  expect(result.current.savedLocations).toEqual([london]);
});

it('sets loading status when refresh starts', () => {
  const { result } = renderHook(() => useSavedLocations());

  act(() => result.current.addLocation(london));
  act(() => result.current.refreshStart(london.id));

  expect(result.current.savedLocations[0]?.status).toBe('loading');

  expect(result.current.savedLocations[0]?.weather).toEqual(london.weather);
});

it('updates weather when refresh succeeds', () => {
  const { result } = renderHook(() => useSavedLocations());

  act(() => result.current.addLocation(london));
  act(() => result.current.refreshStart(london.id));
  act(() => result.current.refreshSuccess(london.id, newWeather));

  expect(result.current.savedLocations[0]).toMatchObject({
    status: 'success',
    weather: newWeather,
  });
});

it('preserves previous weather when refresh fails', () => {
  const { result } = renderHook(() => useSavedLocations());

  act(() => result.current.addLocation(london));
  act(() => result.current.refreshStart(london.id));
  act(() => result.current.refreshError(london.id, 'Network error'));

  expect(result.current.savedLocations[0]).toMatchObject({
    status: 'error',
    weather: london.weather,
    error: 'Network error',
  });
});
