import React from 'react';
import { useMusicPlayer } from '../context/MusicPlayerContext';
import '../styles/GlobalMusicPlayer.css';

export default function GlobalMusicPlayer() {
  const { currentTrack, isPlaying, currentTime, duration, playTrack, pauseTrack, stopTrack, seekTo } = useMusicPlayer();

  if (!currentTrack) return null;

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressClick = (e) => {
    const progressBar = e.currentTarget;
    const clickX = e.clientX - progressBar.getBoundingClientRect().left;
    const width = progressBar.offsetWidth;
    const newTime = (clickX / width) * duration;
    seekTo(newTime);
  };

  return (
    <div className="global-music-player">
      <div className="global-player-info">
        {currentTrack.CoverImageUrl && (
          <img 
            src={currentTrack.CoverImageUrl} 
            alt={currentTrack.Title} 
            className="global-player-cover"
          />
        )}
        <div className="global-player-text">
          <div className="global-player-title">{currentTrack.Title}</div>
          <div className="global-player-artist">{currentTrack.Artist}</div>
        </div>
      </div>
      
      <div className="global-player-center">
        <div className="global-player-controls">
          {isPlaying ? (
            <button onClick={pauseTrack} className="global-player-btn" title="Pause">
              ⏸
            </button>
          ) : (
            <button onClick={() => playTrack(currentTrack)} className="global-player-btn" title="Play">
              ▶
            </button>
          )}
          <button onClick={stopTrack} className="global-player-btn" title="Stop">
            ⏹
          </button>
        </div>

        <div className="global-player-progress">
          <span className="global-player-time">{formatTime(currentTime)}</span>
          <div className="global-progress-bar" onClick={handleProgressClick}>
            <div 
              className="global-progress-fill" 
              style={{ width: `${duration ? (currentTime / duration) * 100 : 0}%` }}
            />
          </div>
          <span className="global-player-time">{formatTime(duration - currentTime)}</span>
        </div>
      </div>
    </div>
  );
}
