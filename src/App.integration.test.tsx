import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { searchCity } from './api/geocoding';
import { fetchCurrentWeather } from './api/weather';

vi.mock('./api/geocoding', () => ({ searchCity: vi.fn() }));
vi.mock('./api/weather', () => ({ fetchCurrentWeather: vi.fn() }));

const city = { id: 2643743, name: 'London', latitude: 51.5085, longitude: -0.1257 };

async function submitCity(name: string) {
  const user = userEvent.setup();
  const input = screen.getByLabelText(/^city$/i);
  await user.clear(input);
  await user.type(input, name);
  await user.click(screen.getByRole('button', { name: /^search$/i }));
  return user;
}

async function searchLondon() {
  const user = await submitCity('London');
  await screen.findByRole('button', { name: /^save$/i });
  return user;
}

function savedRegion() {
  return screen.getByRole('region', { name: /saved cities/i });
}

beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();
  vi.mocked(searchCity).mockResolvedValue(city);
  vi.mocked(fetchCurrentWeather).mockResolvedValue({
    temperature: 10,
    temperatureUnit: '°C',
    weatherCode: 3,
  });
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('Weather Dashboard integration', () => {
  it('searches and displays current weather', async () => {
    render(<App />);
    await searchLondon();
    expect(searchCity).toHaveBeenCalledWith('London', expect.any(AbortSignal));
    expect(fetchCurrentWeather).toHaveBeenCalledWith(
      city.latitude,
      city.longitude,
      'metric',
      expect.any(AbortSignal),
    );
    expect(screen.getByText(/Temperature:\s*10\s*°C/i)).toBeInTheDocument();
  });
  it('uses the same signal for both requests', async () => {
    render(<App />);
    await searchLondon();
    const signal = vi.mocked(searchCity).mock.calls[0]?.[1];
    expect(signal).toBeDefined();
    expect(vi.mocked(fetchCurrentWeather).mock.calls[0]?.[3]).toBe(signal);
  });
  it('saves the current result', async () => {
    render(<App />);
    const user = await searchLondon();
    await user.click(screen.getByRole('button', { name: /^save$/i }));
    expect(within(savedRegion()).getByRole('heading', { name: 'London' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^saved$/i })).toBeDisabled();
  });
  it('removes a saved city', async () => {
    render(<App />);
    const user = await searchLondon();
    await user.click(screen.getByRole('button', { name: /^save$/i }));
    await user.click(screen.getByRole('button', { name: /remove london/i }));
    expect(
      within(savedRegion()).queryByRole('heading', { name: 'London' }),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/no saved cities yet/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^save$/i })).toBeEnabled();
  });
  it('displays an error for an unknown city', async () => {
    vi.mocked(searchCity).mockResolvedValue(null);
    render(<App />);
    await submitCity('Unknown city');
    expect(await screen.findByRole('alert')).toHaveTextContent('City not found.');
    expect(fetchCurrentWeather).not.toHaveBeenCalled();
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });
  it('displays an error when weather fails', async () => {
    vi.mocked(fetchCurrentWeather).mockRejectedValue(new Error('Network error'));
    render(<App />);
    await submitCity('London');
    expect(await screen.findByRole('alert')).toHaveTextContent('Unable to load weather data');
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });
});
