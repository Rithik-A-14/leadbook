import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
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
