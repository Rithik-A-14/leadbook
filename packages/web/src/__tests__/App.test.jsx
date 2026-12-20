import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import App from '../App';

vi.mock('../api/axios', () => ({
  default: {
    get: vi.fn(() => Promise.resolve({ data: { status: 'ok' } })),
  },
}));

describe('App', () => {
  beforeEach(() => {
    window.localStorage.setItem('token', 'test-token');
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it('renders landing page at / when unauthenticated', () => {
    window.localStorage.removeItem('token');
    render(<App />);
    expect(
      screen.getByText(/Every client, conversation, and follow-up in one personal ledger/i)
    ).toBeTruthy();
  });

  it('renders without crashing', () => {
    render(<App />);
    expect(screen.getAllByText('Leadbook').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Dashboard').length).toBeGreaterThan(0);
  });

  it('sidebar navigation links exist (Dashboard, Leads, Contacts, Pipeline, Notes, Follow-ups)', () => {
    render(<App />);

    const links = ['Dashboard', 'Leads', 'Contacts', 'Pipeline', 'Notes', 'Follow-ups'];
    links.forEach((label) => {
      expect(screen.getAllByRole('link', { name: new RegExp(label) }).length).toBeGreaterThan(0);
    });
  });
});
