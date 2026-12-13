import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AdminPage from './AdminPage';

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  addSeats: vi.fn(),
}));

vi.mock('../api/client', () => ({
  eventsApi: {
    list: mocks.list,
    create: mocks.create,
    update: mocks.update,
    remove: mocks.remove,
    addSeats: mocks.addSeats,
  },
}));

vi.mock('../auth/AuthContext', () => ({
  useAuth: () => ({ token: 'admin-token' }),
}));

const event = {
  id: 7,
  event_code: 'MUSIC-2027-01',
  name: 'Winter Music Festival',
  venue: 'Bhopal Arena',
  category: 'concert',
  starts_at: '2027-12-20T18:00:00Z',
  ticket_price: '499.00',
  available_seats: 80,
};

describe('AdminPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.list.mockResolvedValue([event]);
    mocks.update.mockResolvedValue({ ...event, name: 'Updated Festival' });
  });

  it('edits all event details through the API instead of only renaming the event', async () => {
    render(<AdminPage />);

    await screen.findByText('Winter Music Festival');
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));

    const code = await screen.findByLabelText('Event code');
    const name = screen.getByLabelText('Event name');
    const venue = screen.getByLabelText('Venue');
    const category = screen.getByLabelText('Category');
    const startsAt = screen.getByLabelText('Starts at');
    const price = screen.getByLabelText('Ticket price (₹)');

    fireEvent.change(code, { target: { value: 'MUSIC-2028-01' } });
    fireEvent.change(name, { target: { value: 'Updated Festival' } });
    fireEvent.change(venue, { target: { value: 'New Bhopal Arena' } });
    fireEvent.change(category, { target: { value: 'conference' } });
    fireEvent.change(startsAt, { target: { value: '2028-01-15T19:30' } });
    fireEvent.change(price, { target: { value: '599.50' } });

    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => {
      expect(mocks.update).toHaveBeenCalledWith('admin-token', 7, {
        event_code: 'MUSIC-2028-01',
        name: 'Updated Festival',
        venue: 'New Bhopal Arena',
        category: 'conference',
        starts_at: new Date('2028-01-15T19:30').toISOString(),
        ticket_price: 599.5,
      });
    });
  });
});
