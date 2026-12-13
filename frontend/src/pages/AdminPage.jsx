import { useEffect, useState } from 'react';
import { eventsApi } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { formatEventDate } from '../components/EventCard';

const initialForm = {
  event_code: '',
  name: '',
  venue: '',
  category: 'concert',
  starts_at: '',
  ticket_price: '',
  available_seats: 100,
};

function toLocalDateTime(value) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

function toEventPayload(form, includeSeats = false) {
  const payload = {
    event_code: form.event_code.trim(),
    name: form.name.trim(),
    venue: form.venue.trim(),
    category: form.category,
    starts_at: new Date(form.starts_at).toISOString(),
    ticket_price: Number(form.ticket_price),
  };
  if (includeSeats) payload.available_seats = Number(form.available_seats);
  return payload;
}

export default function AdminPage() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [seatCounts, setSeatCounts] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      setEvents(await eventsApi.list(token));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  function startEdit(event) {
    setEditingId(event.id);
    setForm({
      event_code: event.event_code,
      name: event.name,
      venue: event.venue,
      category: event.category,
      starts_at: toLocalDateTime(event.starts_at),
      ticket_price: String(event.ticket_price),
      available_seats: event.available_seats,
    });
    setError('');
    setNotice('');
  }

  function stopEdit() {
    setEditingId(null);
    setForm(initialForm);
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (editingId !== null) {
        await eventsApi.update(token, editingId, toEventPayload(form));
        setNotice('Event details updated successfully.');
        stopEdit();
      } else {
        await eventsApi.create(token, toEventPayload(form, true));
        setForm(initialForm);
        setNotice('Event created successfully.');
      }
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function addSeats(event) {
    const seats = Number(seatCounts[event.id] ?? 25);
    if (!Number.isInteger(seats) || seats < 1) {
      setError('Enter a whole number of seats greater than zero.');
      return;
    }
    setError('');
    setNotice('');
    try {
      await eventsApi.addSeats(token, event.id, seats);
      setNotice(`${seats} seats added to ${event.name}.`);
      setSeatCounts((current) => ({ ...current, [event.id]: 25 }));
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(event) {
    if (!window.confirm(`Delete “${event.name}”? This cannot be undone.`)) return;
    setError('');
    setNotice('');
    try {
      await eventsApi.remove(token, event.id);
      if (editingId === event.id) stopEdit();
      setNotice('Event deleted successfully.');
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="content-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">THE PEOPLE BEHIND THE PLANS</p>
          <h2>Event <em>studio.</em></h2>
        </div>
        <span className="admin-tag">ADMIN WORKSPACE</span>
      </div>

      {error && <div className="notice-error" role="alert">{error}</div>}
      {notice && <div className="notice-success" role="status">{notice}</div>}

      <div className="admin-grid">
        <form className="admin-form-card" onSubmit={submit}>
          <p className="eyebrow">{editingId === null ? 'ADD TO THE CALENDAR' : 'UPDATE THE CALENDAR'}</p>
          <h3>{editingId === null ? 'Create an event' : 'Edit event details'}</h3>

          <label>Event code
            <input required minLength="2" maxLength="64" value={form.event_code}
              onChange={(e) => setForm({ ...form, event_code: e.target.value })} placeholder="MUSIC-2027-01" />
          </label>
          <label>Event name
            <input required minLength="2" maxLength="200" value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="The name people will remember" />
          </label>
          <label>Venue
            <input required minLength="2" maxLength="200" value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="Venue or location" />
          </label>
          <div className="form-two-col">
            <label>Category
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
              </select>
            </label>
            <label>Starts at
              <input type="datetime-local" required value={form.starts_at}
                onChange={(e) => setForm({ ...form, starts_at: e.target.value })} />
            </label>
          </div>
          <div className="form-two-col">
            <label>Ticket price (₹)
              <input type="number" required min="0.01" step="0.01" value={form.ticket_price}
                onChange={(e) => setForm({ ...form, ticket_price: e.target.value })} />
            </label>
            {editingId === null && <label>Available seats
              <input type="number" required min="0" step="1" value={form.available_seats}
                onChange={(e) => setForm({ ...form, available_seats: e.target.value })} />
            </label>}
          </div>
          <button className="button button-primary button-full" disabled={busy}>
            {busy ? 'Saving…' : editingId === null ? 'Publish event' : 'Save changes'} <span>↗</span>
          </button>
          {editingId !== null && (
            <button type="button" className="button button-outline button-full" onClick={stopEdit} disabled={busy}>
              Cancel editing
            </button>
          )}
        </form>

        <div className="admin-events-card">
          <p className="eyebrow">LIVE INVENTORY</p>
          <h3>Upcoming events</h3>
          {events.length === 0 ? (
            <p className="muted-copy">No upcoming events yet.</p>
          ) : events.map((event) => (
            <article className="admin-event-row" key={event.id}>
              <div>
                <strong>{event.name}</strong>
                <span>{formatEventDate(event.starts_at)} · {event.available_seats} seats available</span>
              </div>
              <div className="admin-actions">
                <label className="admin-seat-control">
                  <span className="sr-only">Seats to add for {event.name}</span>
                  <input aria-label={`Seats to add for ${event.name}`} type="number" min="1" step="1"
                    value={seatCounts[event.id] ?? 25}
                    onChange={(e) => setSeatCounts((current) => ({ ...current, [event.id]: e.target.value }))} />
                </label>
                <button type="button" onClick={() => addSeats(event)}>Add seats</button>
                <button type="button" onClick={() => startEdit(event)}>Edit</button>
                <button type="button" className="danger-link" onClick={() => remove(event)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
