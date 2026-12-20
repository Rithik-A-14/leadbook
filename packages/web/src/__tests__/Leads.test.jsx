import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { leadsApi } from '../api/leads';
import Leads from '../pages/Leads';

vi.mock('../api/leads', () => ({
  leadsApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    bulkDelete: vi.fn(),
    exportCsv: vi.fn(),
  },
}));

const { list, create, update, remove, bulkDelete, exportCsv } = leadsApi;

const leads = [
  {
    id: 1,
    name: 'Jane Doe',
    email: 'jane@example.com',
    company: 'Acme',
    stage: 'new',
    priority: 'high',
    source: 'website',
    value: 1000,
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 2,
    name: 'John Smith',
    email: 'john@example.com',
    company: 'Globex',
    stage: 'qualified',
    priority: 'medium',
    source: 'referral',
    value: 500,
    createdAt: '2026-01-02T00:00:00Z',
  },
];

describe('Leads page', () => {
  beforeEach(() => {
    list.mockResolvedValue({
      data: { data: leads, meta: { total: 2 } },
    });
    remove.mockResolvedValue({});
    bulkDelete.mockResolvedValue({});
    create.mockResolvedValue({});
    update.mockResolvedValue({});
    exportCsv.mockResolvedValue({
      data: new Blob(['name,email']),
      headers: {},
    });
    vi.stubGlobal('confirm', vi.fn(() => true));
  });

  afterEach(() => {
    cleanup();
    vi.resetAllMocks();
    vi.unstubAllGlobals();
  });

  it('renders leads in table view', async () => {
    render(<Leads />);
    await waitFor(() => expect(screen.getByText('Jane Doe')).toBeTruthy());
    expect(screen.getByText('John Smith')).toBeTruthy();
    expect(screen.getByText('Add lead')).toBeTruthy();
    expect(screen.getByText('Export CSV')).toBeTruthy();
  });

  it('toggles between table and card views', async () => {
    render(<Leads />);
    await waitFor(() => expect(screen.getByText('Jane Doe')).toBeTruthy());

    fireEvent.click(screen.getByRole('button', { name: 'Cards' }));
    expect(screen.getByText('Jane Doe')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Table' }));
    expect(screen.getByText('jane@example.com')).toBeTruthy();
  });

  it('calls list with search and filter params', async () => {
    render(<Leads />);
    await waitFor(() => expect(list).toHaveBeenCalled());

    fireEvent.change(screen.getByPlaceholderText(/Search/), {
      target: { value: 'jane' },
    });
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        expect.objectContaining({ search: 'jane' })
      )
    );
  });

  it('sorts when a column header is clicked', async () => {
    render(<Leads />);
    await waitFor(() => expect(list).toHaveBeenCalled());

    fireEvent.click(screen.getByText('Name'));
    await waitFor(() =>
      expect(list).toHaveBeenLastCalledWith(
        expect.objectContaining({ sort: 'name', order: 'asc' })
      )
    );
  });

  it('deletes a single lead via row action', async () => {
    render(<Leads />);
    await waitFor(() => expect(screen.getByText('Jane Doe')).toBeTruthy());

    fireEvent.click(screen.getByRole('button', { name: /Delete Jane Doe/ }));
    await waitFor(() => expect(remove).toHaveBeenCalledWith(1));
    await waitFor(() => expect(list).toHaveBeenCalledTimes(2));
  });

  it('bulk deletes selected leads', async () => {
    render(<Leads />);
    await waitFor(() => expect(screen.getByText('Jane Doe')).toBeTruthy());

    fireEvent.click(
      screen.getByRole('checkbox', { name: /Select Jane Doe/ })
    );
    expect(screen.getByText('Delete selected (1)')).toBeTruthy();
    fireEvent.click(screen.getByText('Delete selected (1)'));
    await waitFor(() => expect(bulkDelete).toHaveBeenCalledWith([1]));
  });

  it('opens add-lead form and submits', async () => {
    render(<Leads />);
    fireEvent.click(screen.getByText('Add lead'));
    expect(screen.getByRole('dialog')).toBeTruthy();

    fireEvent.change(screen.getByPlaceholderText(/Jane Doe/), {
      target: { value: 'New Lead' },
    });
    fireEvent.change(screen.getByPlaceholderText(/jane@example.com/), {
      target: { value: 'new@example.com' },
    });
    fireEvent.change(screen.getByPlaceholderText(/Jane Doe/), {
      target: { value: 'New Lead' },
    });
    fireEvent.change(screen.getByPlaceholderText(/jane@example.com/), {
      target: { value: 'new@example.com' },
    });
    fireEvent.click(screen.getByText('Save lead'));
    await waitFor(() => expect(create).toHaveBeenCalled());
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
