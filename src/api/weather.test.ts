import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCurrentWeather } from './weather';

const fetchMock = vi.fn();
const latitude = 51.5085;
const longitude = -0.1257;
const weatherResponse = {
  current: { temperature_2m: 10, weather_code: 3 },
  current_units: { temperature_2m: '°C' },
};

describe('fetchCurrentWeather', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('returns normalized weather data', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => weatherResponse });
    const controller = new AbortController();
    await expect(
      fetchCurrentWeather(latitude, longitude, 'metric', controller.signal),
    ).resolves.toEqual({ temperature: 10, weatherCode: 3, temperatureUnit: '°C' });
  });

  it.each([
    ['metric', 'celsius'],
    ['imperial', 'fahrenheit'],
  ] as const)('sends correct parameters for %s units', async (units, temperatureUnit) => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => weatherResponse });
    const controller = new AbortController();
    await fetchCurrentWeather(latitude, longitude, units, controller.signal);

    const [requestUrl, options] = fetchMock.mock.calls[0]!;
    const url = new URL(String(requestUrl));
    expect(url.origin).toBe('https://api.open-meteo.com');
    expect(url.pathname).toBe('/v1/forecast');
    expect(url.searchParams.get('latitude')).toBe(String(latitude));
    expect(url.searchParams.get('longitude')).toBe(String(longitude));
    expect(url.searchParams.get('current')).toBe('temperature_2m,weather_code');
    expect(url.searchParams.get('temperature_unit')).toBe(temperatureUnit);
    expect(options.signal).toBe(controller.signal);
  });

  it('returns Fahrenheit values for imperial units', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({
        current: { temperature_2m: 50, weather_code: 3 },
        current_units: { temperature_2m: '°F' },
      }),
    });
    const controller = new AbortController();
    await expect(
      fetchCurrentWeather(latitude, longitude, 'imperial', controller.signal),
    ).resolves.toEqual({ temperature: 50, weatherCode: 3, temperatureUnit: '°F' });
  });

  it('throws for an unsuccessful HTTP response', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 503 });
    const controller = new AbortController();
    await expect(
      fetchCurrentWeather(latitude, longitude, 'metric', controller.signal),
    ).rejects.toThrow('Weather request failed: 503');
  });

  it.each([new Error('Network error'), new DOMException('Request aborted', 'AbortError')])(
    'propagates fetch errors',
    async (error) => {
      fetchMock.mockRejectedValue(error);
      const controller = new AbortController();
      await expect(
        fetchCurrentWeather(latitude, longitude, 'metric', controller.signal),
      ).rejects.toBe(error);
    },
  );
});
