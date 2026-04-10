import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../lib/api';
import './LeaderboardPreview.css';

export default function LeaderboardPreview() {
  const [games, setGames] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    api.get('/games').then(r => {
      setGames(r.data);
      if (r.data.length > 0) setSelectedGame(r.data[0].slug);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedGame) return;
    api.get(`/leaderboards/${selectedGame}?limit=10`).then(r => {
      setEntries(r.data);
    }).catch(() => setEntries([]));
  }, [selectedGame]);

  return (
    <div className="card leaderboard-preview">
      <div className="leaderboard-header">
        <h3 className="panel-title">Leaderboard</h3>
        <select
          className="game-select"
          value={selectedGame || ''}
          onChange={e => setSelectedGame(e.target.value)}
        >
          {games.map(g => (
            <option key={g.slug} value={g.slug}>{g.name}</option>
          ))}
        </select>
      </div>

      <div className="leaderboard-list">
        {entries.length === 0 && (
          <p className="empty-text">No leaderboard entries yet</p>
        )}
        {entries.map((entry, i) => (
          <Link key={entry.user_id} to={`/profile/${entry.netid}`} className="leaderboard-row">
            <span className={`rank ${i < 3 ? `rank-${i + 1}` : ''}`}>{i + 1}</span>
            <div className="lb-user-avatar">
              {entry.avatar_url
                ? <img src={entry.avatar_url} alt="" />
                : <span>{(entry.display_name || entry.netid || '?')[0].toUpperCase()}</span>
              }
            </div>
            <span className="lb-name">{entry.display_name || entry.netid}</span>
            <span className="lb-score">{entry.score}</span>
          </Link>
        ))}
      </div>

      <Link to="/leaderboard" className="view-all">View Full Leaderboard</Link>
    </div>
  );
}
