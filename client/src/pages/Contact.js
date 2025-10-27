import React, { useState } from 'react';
import emailjs from '@emailjs/browser';
import '../styles/Forms.css';

export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [status, setStatus] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Special handling for phone field
    if (name === 'phone') {
      // Only allow digits
      const digitsOnly = value.replace(/\D/g, '');
      
      // Validate length if not empty
      if (digitsOnly.length > 0) {
        if (digitsOnly.length < 10) {
          setPhoneError('Phone number must be at least 10 digits');
        } else if (digitsOnly.length > 18) {
          setPhoneError('Phone number cannot exceed 18 digits');
          return; // Don't update if exceeds max
        } else {
          setPhoneError('');
        }
      } else {
        setPhoneError('');
      }
      
      setFormData(prev => ({
        ...prev,
        [name]: digitsOnly
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate phone if provided
    if (formData.phone && (formData.phone.length < 10 || formData.phone.length > 18)) {
      setPhoneError('Phone number must be between 10 and 18 digits');
      return;
    }
    
    setStatus('sending');

    try {
      await emailjs.init('AG6aJvLmT61epE5-B');
      
      // Include phone in the template parameters explicitly
      const templateParams = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone || 'Not provided',
        subject: formData.subject,
        message: formData.message
      };
      
      const result = await emailjs.send(
        'music-app',
        'musicapp',
        templateParams
      );

      if (result.text === 'OK') {
        setStatus('success');
        setFormData({
          name: '',
          email: '',
          phone: '',
          subject: '',
          message: ''
        });
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      setStatus('error');
    }
  };

  return (
    <div className="form-page">
      <div className="form-container">
        <h2 className="form-title">Contact Us</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone (optional)</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="form-input"
              placeholder="10-18 digits only"
              pattern="[0-9]{10,18}"
              title="Phone number must be between 10 and 18 digits"
            />
            {phoneError && <div className="error-message">{phoneError}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Subject *</label>
            <input
              type="text"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Message *</label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
              className="form-input"
              rows="6"
            />
          </div>

          {status === 'error' && (
            <div className="error-message">Failed to send message. Please try again.</div>
          )}
          {status === 'success' && (
            <div className="success-message">Message sent successfully!</div>
          )}
          
          <button type="submit" className="submit-btn" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}