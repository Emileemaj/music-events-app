import React from 'react';

export default function EventList({ events }) {
  if (!events || events.length === 0) return <div>No events yet.</div>;
  return (
    <div>
      <h2>Events</h2>
      <ul>
        {events.map(ev => (
          <li key={ev.Id} style={{ marginBottom: 8 }}>
            <strong>{ev.Title}</strong> — {new Date(ev.EventDate).toLocaleString()}<br />
            <em>{ev.Location}</em><br />
            <div>{ev.Description}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
