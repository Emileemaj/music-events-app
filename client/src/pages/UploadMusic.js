import React, { useState } from 'react';
import api from '../api';
import '../styles/Forms.css';

export default function UploadMusic() {
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
  });
  const [file, setFile] = useState(null);
  const [coverImage, setCoverImage] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [status, setStatus] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('uploading');

    const data = new FormData();
    data.append('title', formData.title);
    data.append('artist', formData.artist);
    data.append('audioFile', file);
    if (coverImage) {
      data.append('coverImage', coverImage);
    }

    try {
      await api.post('/api/tracks', data, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setStatus('success');
      setFormData({ title: '', artist: '' });
      setFile(null);
      setCoverImage(null);
      setImagePreview('');
      // Reset the file input
      e.target.reset();
    } catch (error) {
      console.error('Error uploading track:', error);
      setStatus('error');
      if (error.response) {
        alert(error.response.data.error || 'Failed to upload track');
      } else if (error.request) {
        alert('No response from server. Please try again.');
      } else {
        alert('Error uploading track. Please try again.');
      }
    }
  };

  return (
    <div className="form-page">
      <div className="form-container">
        <h2 className="form-title">Upload Music</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Artist *</label>
            <input
              type="text"
              name="artist"
              value={formData.artist}
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Music File *</label>
            <div className="file-input-container">
              <input
                type="file"
                accept="audio/*"
                onChange={handleFileChange}
                required
                className="file-input"
                id="music-upload"
              />
              <label htmlFor="music-upload" className="file-input-label">
                Choose Audio File
              </label>
              {file && <div className="file-name">{file.name}</div>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Cover Image (Optional)</label>
            <div className="file-input-container">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="file-input"
                id="cover-upload"
              />
              <label htmlFor="cover-upload" className="file-input-label">
                Choose Cover Image
              </label>
              {coverImage && <div className="file-name">{coverImage.name}</div>}
            </div>
            {imagePreview && (
              <div className="image-preview">
                <img src={imagePreview} alt="Cover Preview" />
              </div>
            )}
          </div>

          {status === 'error' && (
            <div className="error-message">Failed to upload track. Please try again.</div>
          )}
          {status === 'success' && (
            <div className="success-message">Track uploaded successfully!</div>
          )}
          
          <button type="submit" className="submit-btn" disabled={status === 'uploading'}>
            {status === 'uploading' ? 'Uploading...' : 'Upload Track'}
          </button>
        </form>
      </div>
    </div>
  );
}