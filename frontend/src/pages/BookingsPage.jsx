import { useCallback, useEffect, useState } from 'react';
import { bookingsApi } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { formatEventDate } from '../components/EventCard';

export default function BookingsPage() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setBookings(await bookingsApi.mine(token)); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [token]);
  useEffect(() => { load(); }, [load]);

  async function cancel(booking) {
    if (!window.confirm('Cancel this booking? The tickets will be returned to availability.')) return;
    setBusyId(booking.id); setError('');
    try { await bookingsApi.cancel(token, booking.id); await load(); }
    catch (err) { setError(err.message); }
    finally { setBusyId(null); }
  }

  return <section className="content-page"><div className="section-heading"><div><p className="eyebrow">YOUR PLANS, ALL IN ONE PLACE</p><h2>My <em>tickets.</em></h2></div><span className="result-count">{bookings.length} BOOKINGS</span></div>
    {error && <div className="notice-error" role="alert">{error}</div>}
    {loading ? <div className="empty-state">Loading your tickets…</div> : bookings.length === 0 ? <div className="empty-state"><span>✳</span><h3>Your next story is waiting.</h3><p>You haven't booked an event yet. Head to Discover and find something worth going out for.</p></div> : <div className="booking-list">{bookings.map((booking) => <article className="booking-row" key={booking.id}><div className="ticket-icon">✳</div><div className="booking-main"><span className="eyebrow">BOOKING #{booking.id}</span><h3>{booking.event?.name || `Event #${booking.event_id}`}</h3><p>{booking.event?.venue || `Event #${booking.event_id}`} · {booking.event?.starts_at ? formatEventDate(booking.event.starts_at) : 'Date unavailable'} · {booking.tickets} ticket{booking.tickets === 1 ? '' : 's'} · Booked {formatEventDate(booking.booked_at)}</p></div><div className="booking-price"><strong>₹{Number(booking.total_price).toLocaleString('en-IN')}</strong><span className={`status-pill ${booking.status === 'confirmed' ? 'status-confirmed' : 'status-cancelled'}`}>{booking.status}</span></div>{booking.status === 'confirmed' && <button className="button button-outline" disabled={busyId === booking.id} onClick={() => cancel(booking)}>{busyId === booking.id ? 'Cancelling…' : 'Cancel booking'}</button>}</article>)}</div>}
  </section>;
}
