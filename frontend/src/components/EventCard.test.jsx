import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EventCard from './EventCard';

const event = {
  id: 1,
  event_code: 'MUSIC-2027-01',
  name: 'Winter Music Festival',
  venue: 'Bhopal Arena',
  category: 'concert',
  starts_at: '2027-12-20T18:00:00+05:30',
  ticket_price: '499.00',
  available_seats: 40,
};

describe('EventCard', () => {
  it('shows event information and requests booking when clicked', () => {
    const onBook = vi.fn();
    render(<EventCard event={event} onBook={onBook} />);
    expect(screen.getByText('Winter Music Festival')).toBeInTheDocument();
    expect(screen.getByText('Bhopal Arena')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /book tickets/i }));
    expect(onBook).toHaveBeenCalledWith(event);
  });

  it('disables booking when an event is sold out', () => {
    render(<EventCard event={{ ...event, available_seats: 0 }} onBook={vi.fn()} />);
    expect(screen.getByRole('button', { name: /booking unavailable/i })).toBeDisabled();
  });

  it('disables booking when an event has already started', () => {
    render(<EventCard event={{ ...event, starts_at: '2020-01-01T10:00:00Z' }} onBook={vi.fn()} />);
    expect(screen.getByRole('button', { name: /booking unavailable/i })).toBeDisabled();
    expect(screen.getByText('Started')).toBeInTheDocument();
  });
});
