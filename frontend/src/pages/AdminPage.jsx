import { useEffect, useState } from 'react';
import { eventsApi } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { formatEventDate } from '../components/EventCard';

const initialForm = { event_code: '', name: '', venue: '', category: 'concert', starts_at: '', ticket_price: '', available_seats: 100 };

export default function AdminPage() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    try { setEvents(await eventsApi.list(token)); }
    catch (err) { setError(err.message); }
  }
  useEffect(() => { load(); }, [token]);

  async function create(event) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      await eventsApi.create(token, { ...form, starts_at: new Date(form.starts_at).toISOString(), ticket_price: Number(form.ticket_price), available_seats: Number(form.available_seats) });
      setForm(initialForm); setNotice('Event created successfully.'); await load();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  async function addSeats(event) {
    const seats = Number(window.prompt('How many seats would you like to add?', '25'));
    if (!Number.isInteger(seats) || seats < 1) return;
    try { await eventsApi.addSeats(token, event.id, seats); setNotice(`${seats} seats added.`); await load(); }
    catch (err) { setError(err.message); }
  }

  async function rename(event) {
    const name = window.prompt('Update event name', event.name);
    if (!name || name.trim() === event.name) return;
    try { await eventsApi.update(token, event.id, { name: name.trim() }); setNotice('Event updated.'); await load(); }
    catch (err) { setError(err.message); }
  }

  async function remove(event) {
    if (!window.confirm(`Delete “${event.name}”?`)) return;
    try { await eventsApi.remove(token, event.id); setNotice('Event deleted.'); await load(); }
    catch (err) { setError(err.message); }
  }

  return <section className="content-page"><div className="section-heading"><div><p className="eyebrow">THE PEOPLE BEHIND THE PLANS</p><h2>Event <em>studio.</em></h2></div><span className="admin-tag">ADMIN WORKSPACE</span></div>
    {error && <div className="notice-error" role="alert">{error}</div>}{notice && <div className="notice-success" role="status">{notice}</div>}
    <div className="admin-grid"><form className="admin-form-card" onSubmit={create}><p className="eyebrow">ADD TO THE CALENDAR</p><h3>Create an event</h3>
      <label>Event code<input required value={form.event_code} onChange={(e) => setForm({ ...form, event_code: e.target.value })} placeholder="MUSIC-2027-01" /></label>
      <label>Event name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="The name people will remember" /></label>
      <label>Venue<input required value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} placeholder="Venue or location" /></label>
      <div className="form-two-col"><label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option value="concert">Concert</option><option value="conference">Conference</option><option value="sports">Sports</option><option value="theatre">Theatre</option></select></label><label>Starts at<input type="datetime-local" required value={form.starts_at} onChange={(e) => setForm({ ...form, starts_at: e.target.value })} /></label></div>
      <div className="form-two-col"><label>Ticket price (₹)<input type="number" required min="0.01" step="0.01" value={form.ticket_price} onChange={(e) => setForm({ ...form, ticket_price: e.target.value })} /></label><label>Available seats<input type="number" required min="0" value={form.available_seats} onChange={(e) => setForm({ ...form, available_seats: e.target.value })} /></label></div>
      <button className="button button-primary button-full" disabled={busy}>{busy ? 'Creating…' : 'Publish event'} <span>↗</span></button>
    </form>
    <div className="admin-events-card"><p className="eyebrow">LIVE INVENTORY</p><h3>Upcoming events</h3>{events.length === 0 ? <p className="muted-copy">No upcoming events yet.</p> : events.map((event) => <div className="admin-event-row" key={event.id}><div><strong>{event.name}</strong><span>{formatEventDate(event.starts_at)} · {event.available_seats} seats</span></div><div className="admin-actions"><button onClick={() => addSeats(event)}>+ Seats</button><button onClick={() => rename(event)}>Edit</button><button className="danger-link" onClick={() => remove(event)}>Delete</button></div></div>)}</div></div>
  </section>;
}
