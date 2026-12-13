import { useCallback, useEffect, useMemo, useState } from 'react';
import EventCard from '../components/EventCard';
import { useAuth } from '../auth/AuthContext';
import { eventsApi } from '../api/client';

const categories = ['All events', 'concert', 'conference', 'sports', 'theatre'];

export default function EventsPage() {
  const { token } = useAuth();
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState({ name: '', venue: '', category: '', min_price: '', max_price: '', start_date: '', end_date: '' });
  const [selected, setSelected] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const loadEvents = useCallback(async (currentFilters = filters) => {
    setLoading(true); setError('');
    try {
      const active = Object.fromEntries(Object.entries(currentFilters).filter(([, value]) => value !== ''));
      if (active.start_date) active.start_date = new Date(`${active.start_date}T00:00:00`).toISOString();
      if (active.end_date) active.end_date = new Date(`${active.end_date}T23:59:59`).toISOString();
      const result = Object.keys(active).length ? await eventsApi.search(token, active) : await eventsApi.list(token);
      setEvents(result);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }, [token, filters]);

  useEffect(() => { loadEvents({ name: '', venue: '', category: '', min_price: '', max_price: '', start_date: '', end_date: '' }); }, [token]);

  function updateFilter(key, value) { setFilters((current) => ({ ...current, [key]: value })); }
  function chooseCategory(value) { const category = value === 'All events' ? '' : value; const next = { ...filters, category }; setFilters(next); loadEvents(next); }

  async function bookSelected(event) {
    setBusy(true); setError(''); setNotice('');
    try {
      const booking = await eventsApi.book(token, selected.id, quantity);
      setNotice(`You're booked! ${booking.tickets} ticket${booking.tickets === 1 ? '' : 's'} confirmed for ${selected.name}.`);
      setSelected(null); await loadEvents();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  const eventCount = useMemo(() => events.length.toString().padStart(2, '0'), [events.length]);

  return (
    <div className="discover-page">
      <section className="hero-panel">
        <div className="hero-copy"><p className="eyebrow eyebrow-light">A LITTLE LESS SCROLLING, A LOT MORE LIVING</p><h1>Good things<br />happen <em>out there.</em></h1><p>Find the rooms, stages and spaces where your next story begins.</p></div>
        <div className="hero-stamp"><span>✳</span><small>MAKE<br />A MOMENT</small></div>
        <div className="hero-bottom"><span>CURATED FOR YOUR NEXT YES</span><span>DISCOVER SOMETHING NEW&nbsp; ↘</span></div>
      </section>

      <section className="section-heading"><div><p className="eyebrow">THE WHAT'S ON LIST</p><h2>Find your next <em>thing.</em></h2></div><span className="result-count">{eventCount} EXPERIENCES</span></section>

      <section className="filter-panel" aria-label="Event filters">
        <div className="filter-search"><span>⌕</span><input aria-label="Search events" placeholder="Search an event or artist" value={filters.name} onChange={(e) => updateFilter('name', e.target.value)} onKeyDown={(e) => e.key === 'Enter' && loadEvents()} /></div>
        <input aria-label="Venue" placeholder="Venue or city" value={filters.venue} onChange={(e) => updateFilter('venue', e.target.value)} />
        <input aria-label="Minimum price" type="number" min="0" placeholder="Min ₹" value={filters.min_price} onChange={(e) => updateFilter('min_price', e.target.value)} />
        <input aria-label="Maximum price" type="number" min="0" placeholder="Max ₹" value={filters.max_price} onChange={(e) => updateFilter('max_price', e.target.value)} />
        <input aria-label="Start date" type="date" value={filters.start_date} onChange={(e) => updateFilter('start_date', e.target.value)} />
        <input aria-label="End date" type="date" value={filters.end_date} onChange={(e) => updateFilter('end_date', e.target.value)} />
        <button className="button button-dark" onClick={() => loadEvents()}>Search</button>
      </section>
      <div className="category-row" aria-label="Filter by category">{categories.map((category) => <button key={category} className={`category-chip ${(filters.category === (category === 'All events' ? '' : category)) ? 'category-chip-active' : ''}`} onClick={() => chooseCategory(category)}>{category === 'All events' ? category : category[0].toUpperCase() + category.slice(1)}</button>)}</div>

      {notice && <div className="notice-success" role="status">✳ {notice}</div>}
      {error && <div className="notice-error" role="alert">{error}</div>}
      {loading ? <div className="empty-state">Finding the good stuff…</div> : events.length === 0 ? <div className="empty-state"><span>✳</span><h3>No events found just yet.</h3><p>Try a different search or check back soon.</p></div> : <div className="event-grid">{events.map((event) => <EventCard key={event.id} event={event} onBook={setSelected} />)}</div>}

      {selected && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && setSelected(null)}><section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title"><button className="modal-close" onClick={() => setSelected(null)} aria-label="Close">×</button><p className="eyebrow">MAKE IT OFFICIAL</p><h2 id="booking-title">{selected.name}</h2><p className="muted-copy">{selected.venue} · {new Date(selected.starts_at).toLocaleString()}</p><label className="quantity-label">How many tickets?<input type="number" min="1" max={selected.available_seats} value={quantity} onChange={(e) => setQuantity(Math.max(1, Math.min(selected.available_seats, Number(e.target.value))))} /></label><div className="modal-total"><span>Total</span><strong>₹{(Number(selected.ticket_price) * quantity).toLocaleString('en-IN')}</strong></div><button className="button button-primary button-full" disabled={busy || quantity < 1 || quantity > selected.available_seats} onClick={bookSelected}>{busy ? 'Confirming…' : 'Confirm booking'} <span>↗</span></button></section></div>}
    </div>
  );
}
