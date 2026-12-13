const categoryMeta = {
  concert: { icon: '♫', tint: 'lavender', label: 'Music' },
  conference: { icon: '✳', tint: 'mint', label: 'Conference' },
  sports: { icon: '↗', tint: 'peach', label: 'Sports' },
  theatre: { icon: '◈', tint: 'rose', label: 'Theatre' },
};

export function formatEventDate(value) {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  }).format(new Date(value));
}

export default function EventCard({ event, onBook }) {
  const meta = categoryMeta[event.category?.toLowerCase()] || { icon: '✦', tint: 'lavender', label: event.category };
  const started = new Date(event.starts_at).getTime() <= Date.now();
  const unavailable = event.available_seats <= 0 || started;

  return (
    <article className="event-card">
      <div className={`event-art ${meta.tint}`}>
        <span className="event-art-symbol">{meta.icon}</span>
        <span className="event-art-category">{meta.label}</span>
        <span className="event-art-code">{event.event_code}</span>
      </div>
      <div className="event-card-body">
        <div className="event-date">{formatEventDate(event.starts_at)}</div>
        <h3>{event.name}</h3>
        <p className="event-venue"><span aria-hidden="true">⌖</span> {event.venue}</p>
        <div className="event-card-bottom">
          <div><strong>₹{Number(event.ticket_price).toLocaleString('en-IN')}</strong><small> / ticket</small></div>
          <span className={`seat-label ${unavailable ? 'seat-sold' : ''}`}>
            {started ? 'Started' : event.available_seats > 0 ? `${event.available_seats} seats left` : 'Sold out'}
          </span>
        </div>
        <button className="button button-primary button-full" disabled={unavailable} onClick={() => onBook(event)}>
          {unavailable ? 'Booking unavailable' : 'Book tickets'} <span aria-hidden="true">↗</span>
        </button>
      </div>
    </article>
  );
}
