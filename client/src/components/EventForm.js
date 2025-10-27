import React, { useState } from 'react';
import api from '../api';
import '../styles/Forms.css';

export default function EventForm({ onInserted }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('date', date);
      formData.append('location', location);
      formData.append('description', description);
      if (image) {
        formData.append('image', image);
      }

      const response = await api.post('/api/events', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setTitle('');
      setDate('');
      setLocation('');
      setDescription('');
      setImage(null);
      setImagePreview('');
      
      if (onInserted) onInserted(response.data);
    } catch (err) {
      console.error('Error details:', err);
      setError(err.message || 'Failed to create event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="form-container">
        <h2 className="form-title">Create New Event</h2>
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              className="form-input"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              className="form-input"
              type="datetime-local"
              value={date}
              onChange={e => setDate(e.target.value)}
              required
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Location</label>
            <input
              className="form-input"
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>
          
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-input"
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows="4"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Event Image</label>
            <div className="file-input-container">
              <input
                type="file"
                className="file-input"
                accept="image/*"
                onChange={handleImageChange}
                id="event-image-upload"
              />
              <label htmlFor="event-image-upload" className="file-input-label">
                Choose Image
              </label>
            </div>
            {imagePreview && (
              <div className="image-preview">
                <img src={imagePreview} alt="Preview" />
              </div>
            )}
          </div>

          {error && <div className="error-message">{error}</div>}
          
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Creating Event...' : 'Create Event'}
          </button>
        </form>
      </div>
    </div>
  );
}
