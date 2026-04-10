import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../lib/api';

export default function Leaderboard() {
  const [games, setGames] = useState([]);
  const [selectedGame, setSelectedGame] = useState('');
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    api.get('/games').then(r => {
      setGames(r.data);
      if (r.data.length > 0) setSelectedGame(r.data[0].slug);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedGame) return;
    api.get(`/leaderboards/${selectedGame}?limit=50`).then(r => setEntries(r.data)).catch(() => setEntries([]));
  }, [selectedGame]);

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 24 }}>Leaderboard</h1>
        <select
          value={selectedGame}
          onChange={e => setSelectedGame(e.target.value)}
          style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius)', padding: '8px 14px', color: 'var(--text)', fontSize: 14
          }}
        >
          {games.map(g => <option key={g.slug} value={g.slug}>{g.name}</option>)}
        </select>
      </div>

      <div className="card">
        {entries.length === 0
          ? <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 32 }}>No leaderboard entries for this game yet.</p>
          : entries.map((e, i) => (
            <Link key={e.user_id} to={`/profile/${e.netid}`} style={{
              display: 'flex', alignItems: 'center', gap: 14, padding: '10px 8px',
              borderBottom: '1px solid var(--border)', textDecoration: 'none', color: 'var(--text)'
            }}>
              <span style={{ width: 36, textAlign: 'center', fontWeight: 700, fontSize: 16, color: i < 3 ? 'var(--primary)' : 'var(--text-muted)' }}>{i + 1}</span>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'var(--primary)', fontSize: 13 }}>
                {e.avatar_url ? <img src={e.avatar_url} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : (e.display_name || e.netid || '?')[0].toUpperCase()}
              </div>
              <span style={{ flex: 1, fontWeight: 500, fontSize: 15 }}>{e.display_name || e.netid}</span>
              <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 15 }}>{e.score} pts</span>
            </Link>
          ))
        }
      </div>
    </div>
  );
}
