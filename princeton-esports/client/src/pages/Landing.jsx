import React, { useEffect, useState } from 'react';
import useAuthStore from '../stores/authStore';
import api from '../lib/api';
import './Landing.css';

export default function Landing() {
  const { login } = useAuthStore();
  const [stats, setStats] = useState({ total_members: 0, total_games: 0, total_tournaments: 0, total_teams: 0 });

  useEffect(() => {
    api.get('/stats').then(r => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <div className="landing">
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <div className="navbar-logo">
            <span className="logo-text">PRINCETON</span>
            <span className="logo-accent">ESPORTS</span>
          </div>
          <button className="btn btn-primary" onClick={login}>Enter Demo</button>
        </div>
      </nav>

      <section className="hero">
        <h1>Game Together,<br /><span className="hero-accent">Rise Together</span></h1>
        <p className="hero-subtitle">
          Connect with fellow Princeton gamers, find your next teammate,
          compete in tournaments, and climb the leaderboards.
        </p>
        <div className="hero-actions">
          <button className="btn btn-primary btn-lg" onClick={login}>Get Started</button>
          <a href="/about" className="btn btn-secondary btn-lg">Learn More</a>
        </div>
      </section>

      <section className="stats-bar">
        <div className="stat-item">
          <span className="stat-number">{stats.total_members}</span>
          <span className="stat-label">Members</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{stats.total_games}</span>
          <span className="stat-label">Games</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{stats.total_tournaments}</span>
          <span className="stat-label">Tournaments</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">{stats.total_teams}</span>
          <span className="stat-label">Teams</span>
        </div>
      </section>

      <section className="features">
        <div className="feature-card">
          <div className="feature-icon">&#127918;</div>
          <h3>Gamer Profiles</h3>
          <p>Showcase your games, ranks, platforms, and availability. Find players who match your schedule and skill level.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">&#128172;</div>
          <h3>Real-Time Chat</h3>
          <p>Message gamers directly or create group chats for your squad. See who's online and ready to play.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">&#127942;</div>
          <h3>Tournaments</h3>
          <p>Compete in organized tournaments with automated brackets. Prove you're the best on campus.</p>
        </div>
      </section>

      <footer className="landing-footer">
        <p>Built for the Princeton Gaming Community</p>
      </footer>
    </div>
  );
}
