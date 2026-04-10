import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import StatusBadge from '../components/common/StatusBadge';
import './FindAGame.css';

export default function FindAGame() {
  const [games, setGames] = useState([]);
  const [results, setResults] = useState([]);
  const [filters, setFilters] = useState({ q: '', game: '', available_now: false });
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    api.get('/games').then(r => setGames(r.data)).catch(() => {});
  }, []);

  const handleSearch = async () => {
    setSearching(true);
    try {
      const params = new URLSearchParams();
      if (filters.q) params.set('q', filters.q);
      if (filters.game) params.set('game', filters.game);
      if (filters.available_now) params.set('available_now', 'true');
      const res = await api.get(`/users/search?${params.toString()}`);
      setResults(res.data);
    } catch (err) {
      console.error('Search failed:', err);
    }
    setSearching(false);
  };

  useEffect(() => {
    const timer = setTimeout(handleSearch, 300);
    return () => clearTimeout(timer);
  }, [filters]);

  return (
    <div className="find-a-game">
      <h1>Find a Game</h1>
      <p className="subtitle">Search for Princeton gamers by name, game, or availability.</p>

      <div className="search-filters card">
        <input
          type="text"
          placeholder="Search by name or netid..."
          value={filters.q}
          onChange={e => setFilters(f => ({ ...f, q: e.target.value }))}
          className="search-input"
        />
        <select
          value={filters.game}
          onChange={e => setFilters(f => ({ ...f, game: e.target.value }))}
          className="filter-select"
        >
          <option value="">All Games</option>
          {games.map(g => (
            <option key={g.slug} value={g.slug}>{g.name}</option>
          ))}
        </select>
        <label className="filter-checkbox">
          <input
            type="checkbox"
            checked={filters.available_now}
            onChange={e => setFilters(f => ({ ...f, available_now: e.target.checked }))}
          />
          Available now
        </label>
      </div>

      <div className="search-results">
        {searching && <p className="searching-text">Searching...</p>}
        {!searching && results.length === 0 && (
          <p className="no-results">No gamers found matching your criteria.</p>
        )}
        {results.map(user => (
          <Link key={user.id} to={`/profile/${user.netid}`} className="player-card card">
            <div className="player-avatar">
              {user.avatar_url
                ? <img src={user.avatar_url} alt="" />
                : <span>{(user.display_name || user.netid)[0].toUpperCase()}</span>
              }
            </div>
            <div className="player-info">
              <span className="player-name">{user.display_name || user.netid}</span>
              <span className="player-netid">@{user.netid}</span>
            </div>
            <StatusBadge status={user.status} />
          </Link>
        ))}
      </div>
    </div>
  );
}
