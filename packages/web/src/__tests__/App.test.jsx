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
    expect(screen.getByText('Custom CRM')).toBeTruthy();
    expect(screen.getByText('Dashboard')).toBeTruthy();
  });

  it('sidebar navigation links exist (Dashboard, Leads, Deals, Contacts, Notes, Tasks)', () => {
    render(<App />);

    const links = ['Dashboard', 'Leads', 'Deals', 'Contacts', 'Notes', 'Tasks'];
    links.forEach((label) => {
      expect(screen.getByRole('link', { name: new RegExp(label) })).toBeTruthy();
    });
  });
});
