import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import '../styles/Forms.css';
import '../styles/Events.css';

export default function EventList() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [currentTime, setCurrentTime] = useState(new Date());
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchEvents();
    
    // Update current time every minute to auto-refresh past/upcoming status
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every 60 seconds
    
    return () => clearInterval(timer);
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
        fetchEvents();
      } catch (err) {
        console.error('Error deleting event:', err);
        alert('Failed to delete event. Please try again.');
      }
    }
  };

  // Sort events by date and time (earliest first)
  const sortedEvents = [...events].sort((a, b) => {
    const dateA = new Date(a.EventDate);
    const dateB = new Date(b.EventDate);
    return dateA.getTime() - dateB.getTime();
  });

  // Separate past and upcoming events based on current date AND time
  const upcomingEvents = sortedEvents.filter(event => {
    const eventDateTime = new Date(event.EventDate);
    return eventDateTime.getTime() >= currentTime.getTime();
  });
  
  const pastEvents = sortedEvents.filter(event => {
    const eventDateTime = new Date(event.EventDate);
    return eventDateTime.getTime() < currentTime.getTime();
  });

  // Filter by selected month
  const filterByMonth = (eventList) => {
    if (selectedMonth === 'all') return eventList;
    
    return eventList.filter(event => {
      const eventDate = new Date(event.EventDate);
      const monthYear = `${eventDate.getFullYear()}-${String(eventDate.getMonth() + 1).padStart(2, '0')}`;
      return monthYear === selectedMonth;
    });
  };

  const filteredUpcoming = filterByMonth(upcomingEvents);
  const filteredPast = filterByMonth(pastEvents);

  // Get unique months from all events for the filter dropdown
  const getAvailableMonths = () => {
    const months = new Set();
    sortedEvents.forEach(event => {
      const date = new Date(event.EventDate);
      const monthYear = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      months.add(monthYear);
    });
    return Array.from(months).sort();
  };

  const availableMonths = getAvailableMonths();

  // Format month for display
  const formatMonthDisplay = (monthYear) => {
    const [year, month] = monthYear.split('-');
    const date = new Date(year, parseInt(month) - 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const renderEvent = (event) => (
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
        <div className="card-description event-date">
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
  );

  if (loading) return <div className="form-page">Loading events...</div>;
  if (error) return <div className="form-page error-message">{error}</div>;
  if (!events || events.length === 0) return <div className="form-page">No events yet.</div>;

  return (
    <div className="form-page events-page">
      <div className="events-container">
        {/* Month Filter */}
        <div className="month-filter">
          <label className="filter-label">Filter by Month:</label>
          <select 
            value={selectedMonth} 
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="month-select"
          >
            <option value="all">All Months</option>
            {availableMonths.map(month => (
              <option key={month} value={month}>
                {formatMonthDisplay(month)}
              </option>
            ))}
          </select>
        </div>

        {/* Upcoming Events */}
        {filteredUpcoming.length > 0 && (
          <div className="events-section">
            <h2 className="section-title">Upcoming Events</h2>
            <div className="card-grid">
              {filteredUpcoming.map(renderEvent)}
            </div>
          </div>
        )}

        {/* Past Events */}
        {filteredPast.length > 0 && (
          <div className="events-section past-events-section">
            <h2 className="section-title">Past Events</h2>
            <div className="card-grid">
              {filteredPast.map(renderEvent)}
            </div>
          </div>
        )}

        {/* No events message */}
        {filteredUpcoming.length === 0 && filteredPast.length === 0 && (
          <div className="no-events">
            <p>No events found for the selected month.</p>
          </div>
        )}
      </div>
    </div>
  );
}