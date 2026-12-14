import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { searchCity } from './geocoding';

const fetchMock = vi.fn();
const london = {
  id: 2643743,
  name: 'London',
  latitude: 51.5085,
  longitude: -0.1257,
  country: 'United Kingdom',
};

describe('searchCity', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('returns the first geocoding result', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ results: [london] }) });
    const controller = new AbortController();
    await expect(searchCity('London', controller.signal)).resolves.toEqual(london);
  });

  it('sends request parameters and the abort signal', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ results: [london] }) });
    const controller = new AbortController();
    await searchCity('New York', controller.signal);

    const [requestUrl, options] = fetchMock.mock.calls[0]!;
    const url = new URL(String(requestUrl));
    expect(url.origin).toBe('https://geocoding-api.open-meteo.com');
    expect(url.pathname).toBe('/v1/search');
    expect(url.searchParams.get('name')).toBe('New York');
    expect(url.searchParams.get('count')).toBe('1');
    expect(url.searchParams.get('language')).toBe('en');
    expect(url.searchParams.get('format')).toBe('json');
    expect(options.signal).toBe(controller.signal);
  });

  it.each([{ results: [] }, {}])('returns null when there are no results', async (body) => {
    fetchMock.mockResolvedValue({ ok: true, json: async () => body });
    const controller = new AbortController();
    await expect(searchCity('Unknown city', controller.signal)).resolves.toBeNull();
  });

  it('throws for an unsuccessful HTTP response', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    const controller = new AbortController();
    await expect(searchCity('London', controller.signal)).rejects.toThrow(
      'Geocoding request failed: 500',
    );
  });

  it.each([new Error('Network error'), new DOMException('Request aborted', 'AbortError')])(
    'propagates fetch errors',
    async (error) => {
      fetchMock.mockRejectedValue(error);
      const controller = new AbortController();
      await expect(searchCity('London', controller.signal)).rejects.toBe(error);
    },
  );
});
