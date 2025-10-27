import React, { useState } from 'react';

export default function EventForm({ onInserted }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { title, date, location, description };
      console.log('Sending payload:', payload);
      const res = await fetch('http://localhost:3001/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errorData = await res.text();
        console.error('Server response:', errorData);
        throw new Error(`Insert failed: ${errorData}`);
      }
      const data = await res.json();
      console.log('Success response:', data);
      setTitle(''); setDate(''); setLocation(''); setDescription('');
      if (onInserted) onInserted(data);
    } catch (err) {
      console.error('Error details:', err);
      alert(`Failed to insert event: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} style={{ marginBottom: 20 }}>
      <div>
        <label>Title</label><br />
        <input value={title} onChange={e => setTitle(e.target.value)} required />
      </div>
      <div>
        <label>Date</label><br />
        <input 
          type="datetime-local" 
          value={date} 
          onChange={e => {
            console.log('Selected date:', e.target.value);
            setDate(e.target.value);
          }} 
          required 
        />
      </div>
      <div>
        <label>Location</label><br />
        <input value={location} onChange={e => setLocation(e.target.value)} />
      </div>
      <div>
        <label>Description</label><br />
        <textarea value={description} onChange={e => setDescription(e.target.value)} />
      </div>
      <div style={{ marginTop: 8 }}>
        <button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Event'}</button>
      </div>
    </form>
  );
}
