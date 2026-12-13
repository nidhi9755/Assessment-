import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

const eventRecord = {
  id: 11,
  event_code: 'GATHER-2027',
  name: 'Gather Live',
  venue: 'Bhopal Arena',
  category: 'concert',
  starts_at: '2027-12-20T18:00:00Z',
  ticket_price: '499.00',
  available_seats: 12,
};

function jsonResponse(payload, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => payload };
}

function installApiMock(role = 'user') {
  let events = [{ ...eventRecord }];
  let bookings = [];
  let nextBookingId = 1;
  const requests = [];

  vi.stubGlobal('fetch', vi.fn(async (url, options = {}) => {
    const method = options.method || 'GET';
    const path = new URL(url).pathname;
    const body = options.body ? JSON.parse(options.body) : undefined;
    requests.push({ method, path, body, headers: options.headers || {} });

    if (path === '/api/auth/register' && method === 'POST') return jsonResponse({ id: 1, email: body.email });
    if (path === '/api/auth/login' && method === 'POST') return jsonResponse({ access_token: `${role}-test-token`, token_type: 'bearer' });
    if (path === '/api/auth/me') return jsonResponse({ id: 1, email: role === 'admin' ? 'admin@example.test' : 'customer@example.test', role });

    if (path === '/api/events' && method === 'GET') return jsonResponse(events);
    if (path === '/api/events' && method === 'POST') {
      const created = { ...body, id: 22 };
      events = [...events, created];
      return jsonResponse(created, 201);
    }
    if (path === '/api/events/search') return jsonResponse(events);
    if (path === '/api/events/11/book' && method === 'POST') {
      const booking = { id: nextBookingId++, event_id: 11, tickets: body.tickets, total_price: String(499 * body.tickets), status: 'confirmed', booked_at: '2027-01-01T10:00:00Z', event: events[0] };
      bookings = [...bookings, booking];
      events = events.map((item) => item.id === 11 ? { ...item, available_seats: item.available_seats - body.tickets } : item);
      return jsonResponse(booking, 201);
    }
    if (path === '/api/bookings/me') return jsonResponse(bookings);
    if (path.startsWith('/api/bookings/') && path.endsWith('/cancel') && method === 'POST') {
      const id = Number(path.split('/')[3]);
      bookings = bookings.map((item) => item.id === id ? { ...item, status: 'cancelled' } : item);
      events = events.map((item) => item.id === 11 ? { ...item, available_seats: item.available_seats + (bookings.find((entry) => entry.id === id)?.tickets || 0) } : item);
      return jsonResponse({ message: 'Booking cancelled' });
    }
    if (path === '/api/events/22' && method === 'PUT') {
      events = events.map((item) => item.id === 22 ? { ...item, ...body } : item);
      return jsonResponse(events.find((item) => item.id === 22));
    }
    return jsonResponse({ detail: `Unhandled test request: ${method} ${path}` }, 404);
  }));

  return { requests, getEvents: () => events, getBookings: () => bookings };
}

describe('full application journeys', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('lets a customer register, discover an event, book tickets and cancel the booking', async () => {
    const api = installApiMock('user');
    render(<App />);

    fireEvent.click(await screen.findByRole('link', { name: /create an account/i }));
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'customer@example.test' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'StrongPass123!' } });
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'StrongPass123!' } });
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('heading', { name: 'Find your next thing.' })).toBeTruthy();
    expect(await screen.findByText('Gather Live')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /book tickets/i }));
    fireEvent.change(screen.getByLabelText('How many tickets?'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(await screen.findByRole('status')).toHaveTextContent(/2 tickets confirmed/i);
    fireEvent.click(screen.getByRole('link', { name: 'My tickets' }));
    expect(await screen.findByRole('heading', { name: 'My tickets.' })).toBeTruthy();
    expect(await screen.findByText('Gather Live')).toBeTruthy();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    fireEvent.click(await screen.findByRole('button', { name: /cancel booking/i }));

    await waitFor(() => expect(api.getBookings()[0].status).toBe('cancelled'));
    expect(await screen.findByText('cancelled')).toBeTruthy();
    expect(api.requests.some((request) => request.path === '/api/events/11/book' && request.body.tickets === 2)).toBe(true);
    expect(api.requests.some((request) => request.path === '/api/bookings/1/cancel')).toBe(true);
  });

  it('lets an administrator create an event and edit all editable event fields', async () => {
    const api = installApiMock('admin');
    render(<App />);

    fireEvent.change(await screen.findByLabelText('Email address'), { target: { value: 'admin@example.test' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'AdminPass123!' } });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('link', { name: 'Manage events' })).toBeTruthy();
    fireEvent.click(screen.getByRole('link', { name: 'Manage events' }));

    fireEvent.change(await screen.findByLabelText('Event code'), { target: { value: 'NEW-2027' } });
    fireEvent.change(screen.getByLabelText('Event name'), { target: { value: 'New Admin Event' } });
    fireEvent.change(screen.getByLabelText('Venue'), { target: { value: 'City Hall' } });
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'conference' } });
    fireEvent.change(screen.getByLabelText('Starts at'), { target: { value: '2027-12-22T18:00' } });
    fireEvent.change(screen.getByLabelText('Ticket price (₹)'), { target: { value: '799' } });
    fireEvent.change(screen.getByLabelText('Available seats'), { target: { value: '40' } });
    fireEvent.click(screen.getByRole('button', { name: /publish event/i }));

    expect(await screen.findByText('Event created successfully.')).toBeTruthy();
    expect(api.getEvents().some((item) => item.name === 'New Admin Event')).toBe(true);

    const editButtons = screen.getAllByRole('button', { name: 'Edit' });
    fireEvent.click(editButtons[1]);
    fireEvent.change(screen.getByLabelText('Event code'), { target: { value: 'GATHER-UPDATED' } });
    fireEvent.change(screen.getByLabelText('Event name'), { target: { value: 'Gather Updated' } });
    fireEvent.change(screen.getByLabelText('Venue'), { target: { value: 'Updated Arena' } });
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'sports' } });
    fireEvent.change(screen.getByLabelText('Ticket price (₹)'), { target: { value: '999' } });
    fireEvent.click(screen.getByRole('button', { name: /save changes/i }));

    await waitFor(() => expect(api.requests.some((request) => request.method === 'PUT' && request.path === '/api/events/22')).toBe(true));
    expect(api.getEvents().find((item) => item.id === 22)).toMatchObject({
      event_code: 'GATHER-UPDATED',
      name: 'Gather Updated',
      venue: 'Updated Arena',
      category: 'sports',
      ticket_price: 999,
    });
  });
});
