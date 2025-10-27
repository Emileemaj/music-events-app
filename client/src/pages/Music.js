import React, { useState, useEffect, useRef } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import '../styles/Forms.css';
import '../styles/Music.css';

export default function Music() {
  const [tracks, setTracks] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(new Audio());
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchTracks();
    
    const audio = audioRef.current;
    
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    
    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const handleTimeUpdate = () => {
    setCurrentTime(audioRef.current.currentTime);
  };

  const handleLoadedMetadata = () => {
    setDuration(audioRef.current.duration);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const fetchTracks = async () => {
    try {
      const response = await api.get('/api/tracks');
      setTracks(response.data);
    } catch (error) {
      console.error('Error fetching tracks:', error);
    }
  };

  const playTrack = (track) => {
    const audio = audioRef.current;
    
    if (currentTrack?.Id === track.Id) {
      // Same track - toggle play/pause
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        audio.play();
        setIsPlaying(true);
      }
    } else {
      // New track
      audio.src = `http://localhost:3001/api/tracks/${track.Id}/stream`;
      audio.play();
      setCurrentTrack(track);
      setIsPlaying(true);
    }
  };

  const pauseTrack = () => {
    audioRef.current.pause();
    setIsPlaying(false);
  };

  const stopTrack = () => {
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleProgressClick = (e) => {
    if (!currentTrack) return;
    const progressBar = e.currentTarget;
    const clickX = e.clientX - progressBar.getBoundingClientRect().left;
    const width = progressBar.offsetWidth;
    const newTime = (clickX / width) * duration;
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleDelete = async (track) => {
    if (window.confirm('Are you sure you want to delete this track?')) {
      try {
        if (currentTrack?.Id === track.Id) {
          stopTrack();
          setCurrentTrack(null);
        }
        await api.delete(`/api/tracks/${track.Id}`);
        fetchTracks();
      } catch (error) {
        console.error('Error deleting track:', error);
        alert('Failed to delete track. Please try again.');
      }
    }
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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

        {currentTrack && (
          <div className="music-player">
            <div className="player-info">
              <div className="player-track-title">{currentTrack.Title}</div>
              <div className="player-artist">{currentTrack.Artist}</div>
            </div>
            
            <div className="player-progress">
              <span className="player-time">{formatTime(currentTime)}</span>
              <div className="progress-bar" onClick={handleProgressClick}>
                <div 
                  className="progress-fill" 
                  style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
                />
              </div>
              <span className="player-time">{formatTime(duration - currentTime)}</span>
            </div>

            <div className="player-controls">
              {isPlaying ? (
                <button onClick={pauseTrack} className="player-btn player-btn-main" title="Pause">
                  ⏸ Pause
                </button>
              ) : (
                <button onClick={() => playTrack(currentTrack)} className="player-btn player-btn-main" title="Play">
                  ▶ Play
                </button>
              )}
              <button onClick={stopTrack} className="player-btn" title="Stop">
                ⏹ Stop
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}