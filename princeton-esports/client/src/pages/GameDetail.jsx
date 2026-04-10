import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../lib/api';

export default function GameDetail() {
  const { slug } = useParams();
  const [game, setGame] = useState(null);
  const [leaders, setLeaders] = useState([]);

  useEffect(() => {
    api.get(`/games/${slug}`).then(r => setGame(r.data)).catch(() => {});
    api.get(`/leaderboards/${slug}?limit=20`).then(r => setLeaders(r.data)).catch(() => {});
  }, [slug]);

  if (!game) return <div style={{ textAlign: 'center', padding: 64, color: 'var(--text-secondary)' }}>Loading...</div>;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 24px' }}>
      <h1>{game.name}</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>{game.category}</p>
      {game.has_ranked && game.rank_system && (
        <div style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, marginBottom: 8 }}>Rank Tiers</h3>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {game.rank_system.tiers?.map(tier => (
              <span key={tier} className="rank-badge">{tier}</span>
            ))}
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: 24 }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Leaderboard</h3>
        {leaders.length === 0
          ? <p style={{ color: 'var(--text-muted)' }}>No entries yet</p>
          : leaders.map((e, i) => (
            <Link key={e.user_id} to={`/profile/${e.netid}`} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0',
              borderBottom: '1px solid var(--border)', textDecoration: 'none', color: 'var(--text)'
            }}>
              <span style={{ width: 28, textAlign: 'center', fontWeight: 700, color: i < 3 ? 'var(--primary)' : 'var(--text-muted)' }}>{i + 1}</span>
              <span style={{ flex: 1, fontWeight: 500 }}>{e.display_name || e.netid}</span>
              <span style={{ fontWeight: 700, color: 'var(--primary)' }}>{e.score}</span>
            </Link>
          ))
        }
      </div>
    </div>
  );
}
