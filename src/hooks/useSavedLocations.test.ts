import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { useSavedLocations } from './useSavedLocations';
import { fetchCurrentWeather } from '../api/weather';
import type { CurrentWeather, SavedLocation } from '../types';

vi.mock('../api/weather', () => ({ fetchCurrentWeather: vi.fn() }));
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
const paris: SavedLocation = { ...london, id: '2988507-metric', name: 'Paris' };
const updatedWeather: CurrentWeather = {
  temperature: 20,
  weatherCode: 0,
  temperatureUnit: '°C',
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('useSavedLocations persistence', () => {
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
});

describe('useSavedLocations refresh', () => {
  beforeEach(() => vi.mocked(fetchCurrentWeather).mockReset());

  it('refreshes weather successfully', async () => {
    const request = deferred<CurrentWeather>();
    vi.mocked(fetchCurrentWeather).mockReturnValue(request.promise);
    const { result } = renderHook(() => useSavedLocations());
    act(() => result.current.addLocation(london));
    act(() => result.current.refreshLocation(london));
    expect(result.current.savedLocations[0]?.status).toBe('loading');
    expect(fetchCurrentWeather).toHaveBeenCalledWith(
      london.latitude,
      london.longitude,
      'metric',
      expect.any(AbortSignal),
    );
    await act(async () => request.resolve(updatedWeather));
    expect(result.current.savedLocations[0]).toMatchObject({
      status: 'success',
      weather: { tempC: 20, code: 0, fetchedAt: expect.any(Number) },
    });
  });

  it('preserves previous weather when refresh fails', async () => {
    const request = deferred<CurrentWeather>();
    vi.mocked(fetchCurrentWeather).mockReturnValueOnce(request.promise);
    const { result } = renderHook(() => useSavedLocations());
    act(() => result.current.addLocation(london));
    act(() => result.current.refreshLocation(london));
    expect(result.current.savedLocations[0]?.status).toBe('loading');
    await act(async () => request.reject(new Error('Network error')));
    expect(result.current.savedLocations[0]?.status).toBe('error');
    expect(result.current.savedLocations[0]?.weather).toEqual(london.weather);
    expect(result.current.savedLocations[0]?.error).toBe(
      'Unable to refresh weather. Please try again.',
    );
  });

  it('refreshes two locations independently', async () => {
    const londonRequest = deferred<CurrentWeather>();
    const parisRequest = deferred<CurrentWeather>();
    vi.mocked(fetchCurrentWeather)
      .mockReturnValueOnce(londonRequest.promise)
      .mockReturnValueOnce(parisRequest.promise);
    const { result } = renderHook(() => useSavedLocations());
    act(() => {
      result.current.addLocation(london);
      result.current.addLocation(paris);
    });
    act(() => {
      result.current.refreshLocation(london);
      result.current.refreshLocation(paris);
    });
    expect(result.current.savedLocations.map((location) => location.status)).toEqual([
      'loading',
      'loading',
    ]);
    await act(async () => londonRequest.resolve(updatedWeather));
    expect(result.current.savedLocations.map((location) => location.status)).toEqual([
      'success',
      'loading',
    ]);
    await act(async () => parisRequest.resolve({ ...updatedWeather, temperature: 25 }));
    expect(result.current.savedLocations.map((location) => location.weather?.tempC)).toEqual([
      20, 25,
    ]);
  });

  it('aborts refresh when a location is removed', async () => {
    const request = deferred<CurrentWeather>();
    vi.mocked(fetchCurrentWeather).mockReturnValue(request.promise);
    const { result } = renderHook(() => useSavedLocations());
    act(() => result.current.addLocation(london));
    act(() => result.current.refreshLocation(london));
    const signal = vi.mocked(fetchCurrentWeather).mock.calls[0]?.[3];
    act(() => result.current.removeLocation(london.id));
    expect(signal?.aborted).toBe(true);
    await act(async () => request.resolve(updatedWeather));
    expect(result.current.savedLocations).toEqual([]);
  });

  it('aborts active requests on unmount', async () => {
    const request = deferred<CurrentWeather>();
    vi.mocked(fetchCurrentWeather).mockReturnValue(request.promise);
    const { result, unmount } = renderHook(() => useSavedLocations());
    act(() => result.current.addLocation(london));
    act(() => result.current.refreshLocation(london));
    const signal = vi.mocked(fetchCurrentWeather).mock.calls[0]?.[3];
    unmount();
    expect(signal?.aborted).toBe(true);
    await act(async () => request.resolve(updatedWeather));
  });
});

describe('useSavedLocations storage errors', () => {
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
});
