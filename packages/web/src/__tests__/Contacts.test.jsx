import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import Contacts from '../pages/Contacts';
import { contactsApi } from '../api/contacts';

vi.mock('../api/contacts');

const mockedContactsApi = vi.mocked(contactsApi);

const contact = {
  id: 'c1',
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  phone: '555-0100',
  company: 'Acme',
  tags: ['vip', 'enterprise'],
  favorite: false,
  created_at: '2026-01-01T00:00:00Z',
};

beforeEach(() => {
  mockedContactsApi.list.mockClear();
  mockedContactsApi.create.mockClear();
  mockedContactsApi.update.mockClear();
  mockedContactsApi.remove.mockClear();
  window.confirm = () => true;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Contacts page', () => {
  it('renders the page heading', async () => {
    mockedContactsApi.list.mockResolvedValue({ data: [] });
    render(<Contacts />);
    await waitFor(() => expect(screen.getByText('Contacts')).toBeTruthy());
  });

  it('shows empty state when there are no contacts', async () => {
    mockedContactsApi.list.mockResolvedValue({ data: [] });
    render(<Contacts />);
    await waitFor(() =>
      expect(screen.getByText('No contacts found')).toBeTruthy()
    );
  });

  it('renders contacts in the grid and pins favorites first', async () => {
    mockedContactsApi.list.mockResolvedValue({
      data: [contact, { ...contact, id: 'c2', name: 'Zelda', favorite: true }],
    });
    render(<Contacts />);
    await waitFor(() => expect(screen.getByText('Ada Lovelace')).toBeTruthy());
    await waitFor(() => expect(screen.getByText('Zelda')).toBeTruthy());
    // Zelda (favorite) should appear before Ada in the DOM
    const names = await screen.findAllByRole('heading', { level: 3 });
    expect(names.map((n) => n.textContent)).toEqual(['Zelda', 'Ada Lovelace']);
  });

  it('searches across name, email, phone and company', async () => {
    mockedContactsApi.list.mockResolvedValue({ data: [contact] });
    render(<Contacts />);
    await waitFor(() => expect(screen.getByText('Ada Lovelace')).toBeTruthy());

    const search = screen.getByPlaceholderText('Search name, email, phone, company…');
    fireEvent.change(search, { target: { value: 'ada' } });
    await waitFor(() => expect(screen.getByText('Ada Lovelace')).toBeTruthy());

    fireEvent.change(search, { target: { value: 'zzz' } });
    await waitFor(() =>
      expect(screen.getByText('No contacts found')).toBeTruthy()
    );
  });

  it('filters by tag chips', async () => {
    mockedContactsApi.list.mockResolvedValue({ data: [contact] });
    render(<Contacts />);
    await waitFor(() => expect(screen.getByText('Ada Lovelace')).toBeTruthy());

    // Click the 'enterprise' chip to filter by it
    fireEvent.click(screen.getAllByText('#enterprise')[0]);
    await waitFor(() => expect(screen.getByText('Ada Lovelace')).toBeTruthy());

    // Click again to remove the filter -> still matches (only one contact)
    fireEvent.click(screen.getAllByText('#enterprise')[0]);
    await waitFor(() => expect(screen.getByText('Ada Lovelace')).toBeTruthy());
  });

  it('opens the add form and saves a contact', async () => {
    mockedContactsApi.list.mockResolvedValue({ data: [] });
    mockedContactsApi.create.mockResolvedValue({ data: {} });
    render(<Contacts />);

    fireEvent.click(screen.getByRole('button', { name: /Add contact/ }));
    await waitFor(() =>
      expect(screen.getByRole('dialog', { name: /Add contact/ })).toBeTruthy()
    );

    fireEvent.change(screen.getByLabelText(/Name \*/), {
      target: { value: 'New Person' },
    });
    fireEvent.change(screen.getByLabelText(/Email/), {
      target: { value: 'new@example.com' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save contact/ }));

    await waitFor(() =>
      expect(mockedContactsApi.create).toHaveBeenCalledWith({
        name: 'New Person',
        email: 'new@example.com',
        phone: '',
        company: '',
        tags: [],
        favorite: false,
      })
    );
  });

  it('toggles favorite optimistically', async () => {
    mockedContactsApi.list.mockResolvedValue({ data: [contact] });
    mockedContactsApi.update.mockResolvedValue({ data: {} });
    render(<Contacts />);
    await waitFor(() => expect(screen.getByText('Ada Lovelace')).toBeTruthy());

    fireEvent.click(screen.getByRole('button', { name: 'Add to favorites' }));
    await waitFor(() =>
      expect(mockedContactsApi.update).toHaveBeenCalledWith('c1', {
        favorite: true,
      })
    );
  });

  it('deletes a contact after confirmation', async () => {
    mockedContactsApi.list.mockResolvedValue({ data: [contact] });
    mockedContactsApi.remove.mockResolvedValue({ data: {} });
    render(<Contacts />);
    await waitFor(() => expect(screen.getByText('Ada Lovelace')).toBeTruthy());

    fireEvent.click(screen.getByRole('button', { name: /Delete/ }));
    await waitFor(() =>
      expect(mockedContactsApi.remove).toHaveBeenCalledWith('c1')
    );
  });
});
