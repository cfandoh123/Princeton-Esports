import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import useAuthStore from '../stores/authStore';
import WeeklyAvailability from '../components/profile/WeeklyAvailability';
import './EditProfile.css';

export default function EditProfile() {
  const { user, refreshProfile } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ display_name: '', bio: '' });
  const [allPlatforms, setAllPlatforms] = useState([]);
  const [userPlatforms, setUserPlatforms] = useState([]);
  const [allGames, setAllGames] = useState([]);
  const [userGames, setUserGames] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [saving, setSaving] = useState(false);
  const [addGameId, setAddGameId] = useState('');
  const [addGameRank, setAddGameRank] = useState('');
  const [addGameIGN, setAddGameIGN] = useState('');

  useEffect(() => {
    if (user) {
      setForm({ display_name: user.display_name || '', bio: user.bio || '' });
      setUserPlatforms(user.platforms || []);
      setUserGames(user.games || []);
      setAvailability(user.availability || []);
    }
    api.get('/platforms').then(r => setAllPlatforms(r.data)).catch(() => {});
    api.get('/games').then(r => setAllGames(r.data)).catch(() => {});
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/users/me', form);
      await api.put('/users/me/platforms', {
        platforms: userPlatforms.map(p => ({ platform_id: p.platform_id, gamertag: p.gamertag }))
      });
      await api.put('/users/me/availability', { slots: availability });
      await refreshProfile();
      navigate(`/profile/${user.netid}`);
    } catch (err) {
      console.error('Save failed:', err);
    }
    setSaving(false);
  };

  const togglePlatform = (platform) => {
    setUserPlatforms(prev => {
      const exists = prev.find(p => p.platform_id === platform.id);
      if (exists) return prev.filter(p => p.platform_id !== platform.id);
      return [...prev, { platform_id: platform.id, name: platform.name, icon_key: platform.icon_key, gamertag: '' }];
    });
  };

  const updatePlatformTag = (platformId, gamertag) => {
    setUserPlatforms(prev => prev.map(p =>
      p.platform_id === platformId ? { ...p, gamertag } : p
    ));
  };

  const addGame = async () => {
    if (!addGameId) return;
    try {
      await api.put(`/users/me/games/${addGameId}`, {
        current_rank: addGameRank || null,
        in_game_name: addGameIGN || null,
        rank_score: 0
      });
      const res = await api.get('/users/me/games');
      setUserGames(res.data);
      setAddGameId('');
      setAddGameRank('');
      setAddGameIGN('');
    } catch (err) {
      console.error('Failed to add game:', err);
    }
  };

  const removeGame = async (gameId) => {
    try {
      await api.delete(`/users/me/games/${gameId}`);
      setUserGames(prev => prev.filter(g => g.game_id !== gameId));
    } catch (err) {
      console.error('Failed to remove game:', err);
    }
  };

  return (
    <div className="edit-profile">
      <h1>Edit Profile</h1>

      {/* Basic Info */}
      <div className="card edit-section">
        <h3>Basic Info</h3>
        <div className="form-group">
          <label>Display Name</label>
          <input
            type="text"
            value={form.display_name}
            onChange={e => setForm(f => ({ ...f, display_name: e.target.value }))}
            placeholder="Your display name"
            maxLength={50}
          />
        </div>
        <div className="form-group">
          <label>Bio</label>
          <textarea
            value={form.bio}
            onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
            placeholder="Tell others about yourself..."
            rows={3}
          />
        </div>
      </div>

      {/* Platforms */}
      <div className="card edit-section">
        <h3>Gaming Platforms</h3>
        <div className="platform-toggles">
          {allPlatforms.map(p => {
            const isActive = userPlatforms.some(up => up.platform_id === p.id);
            return (
              <div key={p.id} className={`platform-toggle ${isActive ? 'active' : ''}`}>
                <button className="platform-toggle-btn" onClick={() => togglePlatform(p)}>
                  {p.name}
                </button>
                {isActive && (
                  <input
                    type="text"
                    placeholder="Gamertag"
                    className="gamertag-input"
                    value={userPlatforms.find(up => up.platform_id === p.id)?.gamertag || ''}
                    onChange={e => updatePlatformTag(p.id, e.target.value)}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Games */}
      <div className="card edit-section">
        <h3>Games & Rankings</h3>
        {userGames.map(g => (
          <div key={g.game_id} className="game-edit-row">
            <span className="game-edit-name">{g.game_name}</span>
            <span className="game-edit-rank">{g.current_rank || 'Unranked'}</span>
            <button className="btn btn-ghost btn-sm" onClick={() => removeGame(g.game_id)}>Remove</button>
          </div>
        ))}
        <div className="add-game-form">
          <select value={addGameId} onChange={e => setAddGameId(e.target.value)}>
            <option value="">Add a game...</option>
            {allGames.filter(g => !userGames.some(ug => ug.game_id === g.id)).map(g => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="In-game name"
            value={addGameIGN}
            onChange={e => setAddGameIGN(e.target.value)}
          />
          <input
            type="text"
            placeholder="Current rank"
            value={addGameRank}
            onChange={e => setAddGameRank(e.target.value)}
          />
          <button className="btn btn-secondary btn-sm" onClick={addGame} disabled={!addGameId}>Add</button>
        </div>
      </div>

      {/* Availability */}
      <div className="card edit-section">
        <h3>Weekly Availability</h3>
        <WeeklyAvailability slots={availability} onChange={setAvailability} />
      </div>

      {/* Save */}
      <div className="edit-actions">
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
        <button className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
      </div>
    </div>
  );
}
