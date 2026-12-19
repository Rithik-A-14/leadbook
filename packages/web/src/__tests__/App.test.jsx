import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import App from '../App';

vi.mock('../api/axios', () => ({
  default: {
    get: vi.fn(() => Promise.resolve({ data: { status: 'ok' } })),
  },
}));

describe('App', () => {
  afterEach(cleanup);

  it('renders without crashing', () => {
    render(<App />);
    expect(screen.getByText('Custom CRM')).toBeTruthy();
    expect(screen.getByText('Foundation — F0')).toBeTruthy();
  });

  it('health check panel exists and shows status', async () => {
    render(<App />);

    expect(screen.getByText('Health Check')).toBeTruthy();

    // status is polled from the backend and settles to 'ok' (header + panel)
    await waitFor(() => {
      expect(screen.getAllByText('ok').length).toBe(2);
    });
  });

  it('sidebar navigation links exist (Dashboard, Leads, Deals, Contacts, Tasks)', () => {
    render(<App />);

    const links = ['Dashboard', 'Leads', 'Deals', 'Contacts', 'Tasks'];
    links.forEach((label) => {
      expect(screen.getByRole('link', { name: label })).toBeTruthy();
    });
  });
});
