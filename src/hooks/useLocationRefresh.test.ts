import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act, cleanup, renderHook } from '@testing-library/react';
import { useLocationRefresh } from './useLocationRefresh';
import { fetchCurrentWeather } from '../api/weather';
import type { CurrentWeather, SavedLocation } from '../types';

vi.mock('../api/weather', () => ({
  fetchCurrentWeather: vi.fn(),
}));

const weatherMock = vi.mocked(fetchCurrentWeather);

const london: SavedLocation = {
  id: '2643743-metric',
  name: 'London',
  latitude: 51.5085,
  longitude: -0.1257,
  units: 'metric',
  status: 'success',
  weather: { tempC: 10, code: 3, fetchedAt: 1000 },
};

const paris: SavedLocation = {
  ...london,
  id: '2988507-metric',
  name: 'Paris',
  latitude: 48.8534,
  longitude: 2.3488,
};

const updatedWeather: CurrentWeather = {
  temperature: 20,
  weatherCode: 0,
  temperatureUnit: '°C',
};

function createCallbacks() {
  return {
    onRefreshStart: vi.fn(),
    onRefreshSuccess: vi.fn(),
    onRefreshError: vi.fn(),
  };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;

  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

function settleRequest<T>(promise: Promise<T>, settle: () => void) {
  return act(() => {
    settle();

    return promise.then(
      () => null,
      () => null,
    );
  });
}

beforeEach(() => weatherMock.mockReset());

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('does not fetch weather on initial render', () => {
  const callbacks = createCallbacks();

  renderHook(() => useLocationRefresh(london, callbacks));

  expect(weatherMock).not.toHaveBeenCalled();
  expect(callbacks.onRefreshStart).not.toHaveBeenCalled();
});

it('refreshes weather successfully', async () => {
  const request = deferred<CurrentWeather>();
  const callbacks = createCallbacks();

  weatherMock.mockReturnValueOnce(request.promise);

  const { result } = renderHook(() => useLocationRefresh(london, callbacks));

  act(() => result.current());

  expect(callbacks.onRefreshStart).toHaveBeenCalledWith(london.id);

  expect(weatherMock).toHaveBeenCalledWith(
    london.latitude,
    london.longitude,
    'metric',
    expect.any(AbortSignal),
  );

  await settleRequest(request.promise, () => request.resolve(updatedWeather));

  expect(callbacks.onRefreshSuccess).toHaveBeenCalledWith(london.id, {
    tempC: 20,
    code: 0,
    fetchedAt: expect.any(Number),
  });

  expect(callbacks.onRefreshError).not.toHaveBeenCalled();
  expect(weatherMock).toHaveBeenCalledTimes(1);
});

it('reports a network error', async () => {
  const request = deferred<CurrentWeather>();
  const callbacks = createCallbacks();

  weatherMock.mockReturnValueOnce(request.promise);

  const { result } = renderHook(() => useLocationRefresh(london, callbacks));

  act(() => result.current());

  await settleRequest(request.promise, () => request.reject(new Error('Network error')));

  expect(callbacks.onRefreshError).toHaveBeenCalledWith(
    london.id,
    'Unable to refresh weather. Please try again.',
  );

  expect(callbacks.onRefreshSuccess).not.toHaveBeenCalled();
});

it('refreshes two locations independently', async () => {
  const londonRequest = deferred<CurrentWeather>();
  const parisRequest = deferred<CurrentWeather>();

  const londonCallbacks = createCallbacks();
  const parisCallbacks = createCallbacks();

  weatherMock.mockReturnValueOnce(londonRequest.promise).mockReturnValueOnce(parisRequest.promise);

  const first = renderHook(() => useLocationRefresh(london, londonCallbacks));

  const second = renderHook(() => useLocationRefresh(paris, parisCallbacks));

  act(() => first.result.current());
  act(() => second.result.current());

  const londonSignal = weatherMock.mock.calls[0]?.[3];
  const parisSignal = weatherMock.mock.calls[1]?.[3];

  expect(londonSignal).not.toBe(parisSignal);
  expect(londonSignal?.aborted).toBe(false);
  expect(parisSignal?.aborted).toBe(false);

  await settleRequest(londonRequest.promise, () => londonRequest.resolve(updatedWeather));

  expect(londonCallbacks.onRefreshSuccess).toHaveBeenCalledTimes(1);
  expect(parisCallbacks.onRefreshSuccess).not.toHaveBeenCalled();
  expect(parisSignal?.aborted).toBe(false);

  await settleRequest(parisRequest.promise, () =>
    parisRequest.resolve({ ...updatedWeather, temperature: 25 }),
  );

  expect(parisCallbacks.onRefreshSuccess).toHaveBeenCalledWith(paris.id, {
    tempC: 25,
    code: 0,
    fetchedAt: expect.any(Number),
  });
});

it('aborts the previous request when refreshed again', async () => {
  const firstRequest = deferred<CurrentWeather>();
  const secondRequest = deferred<CurrentWeather>();
  const callbacks = createCallbacks();

  weatherMock.mockReturnValueOnce(firstRequest.promise).mockReturnValueOnce(secondRequest.promise);

  const { result } = renderHook(() => useLocationRefresh(london, callbacks));

  act(() => result.current());

  const firstSignal = weatherMock.mock.calls[0]?.[3];

  act(() => result.current());

  const secondSignal = weatherMock.mock.calls[1]?.[3];

  expect(firstSignal?.aborted).toBe(true);
  expect(secondSignal?.aborted).toBe(false);
  expect(weatherMock).toHaveBeenCalledTimes(2);

  await settleRequest(secondRequest.promise, () => secondRequest.resolve(updatedWeather));

  await settleRequest(firstRequest.promise, () =>
    firstRequest.resolve({ ...updatedWeather, temperature: 99 }),
  );

  expect(callbacks.onRefreshSuccess).toHaveBeenCalledTimes(1);

  expect(callbacks.onRefreshSuccess).toHaveBeenCalledWith(london.id, {
    tempC: 20,
    code: 0,
    fetchedAt: expect.any(Number),
  });
});

it('aborts active requests on unmount', async () => {
  const request = deferred<CurrentWeather>();
  const callbacks = createCallbacks();

  weatherMock.mockReturnValueOnce(request.promise);

  const { result, unmount } = renderHook(() => useLocationRefresh(london, callbacks));

  act(() => result.current());

  const signal = weatherMock.mock.calls[0]?.[3];

  unmount();

  expect(signal?.aborted).toBe(true);

  await settleRequest(request.promise, () => request.resolve(updatedWeather));

  expect(callbacks.onRefreshSuccess).not.toHaveBeenCalled();
  expect(callbacks.onRefreshError).not.toHaveBeenCalled();
});

it('ignores errors from aborted requests', async () => {
  const request = deferred<CurrentWeather>();
  const callbacks = createCallbacks();

  weatherMock.mockReturnValueOnce(request.promise);

  const { result, unmount } = renderHook(() => useLocationRefresh(london, callbacks));

  act(() => result.current());

  unmount();

  await settleRequest(request.promise, () =>
    request.reject(new DOMException('Aborted', 'AbortError')),
  );

  expect(callbacks.onRefreshError).not.toHaveBeenCalled();
  expect(callbacks.onRefreshSuccess).not.toHaveBeenCalled();
});

it('does not refetch when location weather or status changes', async () => {
  const request = deferred<CurrentWeather>();
  const callbacks = createCallbacks();

  weatherMock.mockReturnValueOnce(request.promise);

  const { result, rerender } = renderHook(
    ({ location }: { location: SavedLocation }) => useLocationRefresh(location, callbacks),
    {
      initialProps: { location: london },
    },
  );

  act(() => result.current());

  rerender({
    location: { ...london, status: 'loading' },
  });

  expect(weatherMock).toHaveBeenCalledTimes(1);
  expect(weatherMock.mock.calls[0]?.[3].aborted).toBe(false);

  await settleRequest(request.promise, () => request.resolve(updatedWeather));

  rerender({
    location: {
      ...london,
      status: 'success',
      weather: { tempC: 20, code: 0, fetchedAt: 2000 },
    },
  });

  expect(weatherMock).toHaveBeenCalledTimes(1);
  expect(callbacks.onRefreshStart).toHaveBeenCalledTimes(1);
});
