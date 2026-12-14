import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from './ErrorBoundary';

const renderError = new Error('Test render error');

let shouldThrow = true;

function TestComponent() {
  if (shouldThrow) {
    throw renderError;
  }

  return <h1>Weather Dashboard</h1>;
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    shouldThrow = true;

    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('displays fallback and logs a rendering error', () => {
    render(
      <ErrorBoundary>
        <TestComponent />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();

    expect(screen.getByText('The dashboard could not be displayed.')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();

    expect(console.error).toHaveBeenCalledWith(
      'Weather dashboard render error:',
      renderError,
      expect.any(String),
    );
  });

  it('recovers when the user clicks Try again', async () => {
    const user = userEvent.setup();

    render(
      <ErrorBoundary>
        <TestComponent />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();

    shouldThrow = false;

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();

    expect(screen.queryByRole('heading', { name: 'Something went wrong' })).not.toBeInTheDocument();

    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });

  it('displays fallback again if the rendering error persists', async () => {
    const user = userEvent.setup();

    render(
      <ErrorBoundary>
        <TestComponent />
      </ErrorBoundary>,
    );

    vi.mocked(console.error).mockClear();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();

    expect(screen.queryByRole('heading', { name: 'Weather Dashboard' })).not.toBeInTheDocument();

    expect(console.error).toHaveBeenCalledWith(
      'Weather dashboard render error:',
      renderError,
      expect.any(String),
    );

    shouldThrow = false;

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByRole('heading', { name: 'Weather Dashboard' })).toBeInTheDocument();
  });
});
