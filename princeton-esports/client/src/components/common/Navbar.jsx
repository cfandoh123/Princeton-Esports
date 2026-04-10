import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import useAuthStore from '../../stores/authStore';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { to: '/home', label: 'Home' },
    { to: '/games', label: 'Games' },
    { to: '/leaderboard', label: 'Leaderboard' },
    { to: '/chat', label: 'Chat' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/home" className="navbar-logo">
          <span className="logo-text">PRINCETON</span>
          <span className="logo-accent">ESPORTS</span>
        </Link>

        <div className="navbar-links">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              className={`nav-link ${location.pathname === link.to ? 'active' : ''}`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="navbar-actions">
          <Link to="/find-a-game" className="btn btn-primary btn-sm">
            Find a Game
          </Link>
          <div className="user-menu" onClick={() => setMenuOpen(!menuOpen)}>
            <div className="user-avatar">
              {user?.avatar_url
                ? <img src={user.avatar_url} alt="" />
                : <span>{(user?.display_name || user?.netid || '?')[0].toUpperCase()}</span>
              }
            </div>
            {menuOpen && (
              <div className="user-dropdown">
                <div className="dropdown-header">
                  {user?.display_name || user?.netid}
                </div>
                <Link to={`/profile/${user?.netid}`} onClick={() => setMenuOpen(false)}>My Profile</Link>
                <Link to="/profile/edit" onClick={() => setMenuOpen(false)}>Edit Profile</Link>
                <button onClick={logout}>Sign Out</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
