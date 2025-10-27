import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navigation.css';

export default function Navigation() {
  const [isOpen, setIsOpen] = useState(false);
  const { isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/');
  };

  return (
    <nav className="nav">
      <div className="nav-container">
        <div className="nav-title">Music Events</div>
        
        <button className="nav-toggle" onClick={toggleMenu} aria-label="Toggle navigation">
          {isOpen ? '✕' : '☰'}
        </button>

        <div className={`nav-links ${isOpen ? 'show' : ''}`}>
          <Link to="/" className="nav-link" onClick={() => setIsOpen(false)}>
            Events
          </Link>
          {isAdmin && (
            <Link to="/add-event" className="nav-link" onClick={() => setIsOpen(false)}>
              Add Event
            </Link>
          )}
          <Link to="/music" className="nav-link" onClick={() => setIsOpen(false)}>
            Music
          </Link>
          {isAdmin && (
            <Link to="/upload-music" className="nav-link" onClick={() => setIsOpen(false)}>
              Upload Music
            </Link>
          )}
          <Link to="/contact" className="nav-link" onClick={() => setIsOpen(false)}>
            Contact
          </Link>
          {!isAdmin ? (
            <Link to="/admin-login" className="nav-link nav-link-admin" onClick={() => setIsOpen(false)}>
              Admin Login
            </Link>
          ) : (
            <button className="nav-link nav-link-logout" onClick={handleLogout}>
              Logout
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}