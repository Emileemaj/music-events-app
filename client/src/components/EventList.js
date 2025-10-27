import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import '../styles/Forms.css';

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/events');
      setEvents(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching events:', err);
      setError('Failed to load events. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      try {
        await api.delete(`/api/events/${id}`);
        fetchEvents(); // Refresh the list
      } catch (err) {
        console.error('Error deleting event:', err);
        alert('Failed to delete event. Please try again.');
      }
    }
  };

  if (loading) return <div className="form-page">Loading events...</div>;
  if (error) return <div className="form-page error-message">{error}</div>;
  if (!events || events.length === 0) return <div className="form-page">No events yet.</div>;

  return (
    <div className="form-page">
      <div className="card-grid">
        {events.map(event => (
          <div key={event.Id} className="card">
            {event.ImageUrl && (
              <img 
                src={event.ImageUrl} 
                alt={event.Title} 
                className="card-image"
              />
            )}
            <div className="card-content">
              <h3 className="card-title">{event.Title}</h3>
              <div className="card-description">
                <time>{new Date(event.EventDate).toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}</time>
              </div>
              {event.Location && (
                <div className="card-description">
                  📍 {event.Location}
                </div>
              )}
              {event.Description && (
                <p className="card-description">{event.Description}</p>
              )}
            </div>
            {isAdmin && (
              <div className="card-footer">
                <button 
                  onClick={() => handleDelete(event.Id)}
                  className="submit-btn"
                  style={{ 
                    backgroundColor: '#dc3545', 
                    width: 'auto', 
                    padding: '0.5rem 1rem' 
                  }}
                >
                  Delete Event
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
