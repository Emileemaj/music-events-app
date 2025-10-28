import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import '../styles/Forms.css';
import '../styles/Music.css';

export default function Music() {
  const [tracks, setTracks] = useState([]);
  const { isAdmin } = useAuth();
  const { currentTrack, isPlaying, playTrack, pauseTrack, stopTrack } = useMusicPlayer();

  useEffect(() => {
    fetchTracks();
  }, []);

  const fetchTracks = async () => {
    try {
      const response = await api.get('/api/tracks');
      setTracks(response.data);
    } catch (error) {
      console.error('Error fetching tracks:', error);
    }
  };

  const handleDelete = async (track) => {
    if (window.confirm('Are you sure you want to delete this track?')) {
      try {
        if (currentTrack?.Id === track.Id) {
          stopTrack();
        }
        await api.delete(`/api/tracks/${track.Id}`);
        fetchTracks();
      } catch (error) {
        console.error('Error deleting track:', error);
        alert('Failed to delete track. Please try again.');
      }
    }
  };

  return (
    <div className="music-page">
      <div className="music-container">
        <h1 className="music-title">Music Library</h1>
        
        {tracks.length === 0 ? (
          <div className="no-tracks">
            <p>No music tracks yet</p>
            {isAdmin && <p>Upload your first track to get started!</p>}
          </div>
        ) : (
          <div className="music-list">
            {tracks.map(track => (
              <div 
                key={track.Id} 
                className={`music-item ${currentTrack?.Id === track.Id ? 'active' : ''}`}
              >
                {track.CoverImageUrl && (
                  <img 
                    src={track.CoverImageUrl} 
                    alt={track.Title} 
                    className="music-cover"
                  />
                )}
                <div className="music-info">
                  <h3 className="music-track-title">{track.Title}</h3>
                  <p className="music-artist">{track.Artist}</p>
                </div>
                <div className="music-controls">
                  {currentTrack?.Id === track.Id ? (
                    <>
                      {isPlaying ? (
                        <button onClick={pauseTrack} className="music-btn" title="Pause">
                          ⏸
                        </button>
                      ) : (
                        <button onClick={() => playTrack(track)} className="music-btn" title="Play">
                          ▶
                        </button>
                      )}
                      <button onClick={stopTrack} className="music-btn" title="Stop">
                        ⏹
                      </button>
                    </>
                  ) : (
                    <button onClick={() => playTrack(track)} className="music-btn" title="Play">
                      ▶
                    </button>
                  )}
                  {isAdmin && (
                    <button 
                      onClick={() => handleDelete(track)} 
                      className="music-btn music-btn-delete"
                      title="Delete"
                    >
                      🗑
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}