import React, { useEffect, useState } from 'react';
import api from '../../lib/api';
import './StatsBar.css';

export default function StatsBar() {
  const [stats, setStats] = useState({ total_members: 0, total_games: 0, total_tournaments: 0, total_teams: 0 });

  useEffect(() => {
    api.get('/stats').then(r => setStats(r.data)).catch(() => {});
  }, []);

  const items = [
    { value: stats.total_members, label: 'Members' },
    { value: stats.total_games, label: 'Games' },
    { value: stats.total_tournaments, label: 'Tournaments' },
    { value: stats.total_teams, label: 'Teams' },
  ];

  return (
    <div className="stats-row">
      {items.map(item => (
        <div key={item.label} className="stats-row-item">
          <span className="stats-row-value">{item.value}</span>
          <span className="stats-row-label">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
