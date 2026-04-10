import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import useAuthStore from '../stores/authStore';
import StatusBadge from '../components/common/StatusBadge';
import WeeklyAvailability from '../components/profile/WeeklyAvailability';
import { PLATFORM_ICONS } from '../lib/constants';
import './GamerProfile.css';

export default function GamerProfile() {
  const { netid } = useParams();
  const { user: currentUser } = useAuthStore();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const isOwn = currentUser?.netid === netid;

  useEffect(() => {
    setLoading(true);
    api.get(`/users/${netid}`)
      .then(r => { setProfile(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [netid]);

  if (loading) return <div className="page-center">Loading...</div>;
  if (!profile) return <div className="page-center">User not found</div>;

  const handleMessage = async () => {
    try {
      const res = await api.post('/conversations/direct', { targetUserId: profile.id });
      navigate(`/chat/${res.data.conversationId}`);
    } catch (err) {
      console.error('Failed to create conversation:', err);
    }
  };

  return (
    <div className="gamer-profile">
      {/* Header */}
      <div className="profile-header card">
        <div className="profile-avatar-lg">
          {profile.avatar_url
            ? <img src={profile.avatar_url} alt="" />
            : <span>{(profile.display_name || profile.netid)[0].toUpperCase()}</span>
          }
          <StatusBadge status={profile.status} size={14} />
        </div>
        <div className="profile-info">
          <h1>{profile.display_name || profile.netid}</h1>
          <p className="profile-netid">@{profile.netid}</p>
          {profile.bio && <p className="profile-bio">{profile.bio}</p>}
        </div>
        <div className="profile-actions">
          {isOwn ? (
            <button className="btn btn-secondary" onClick={() => navigate('/profile/edit')}>Edit Profile</button>
          ) : (
            <>
              <button className="btn btn-primary" onClick={handleMessage}>Message</button>
              <button className="btn btn-secondary">Challenge to Play</button>
            </>
          )}
        </div>
      </div>

      {/* Gaming Platforms */}
      {profile.platforms?.length > 0 && (
        <div className="card profile-section">
          <h3>Gaming Platforms</h3>
          <div className="platforms-grid">
            {profile.platforms.map(p => (
              <div key={p.platform_id} className="platform-item">
                <span className="platform-icon">{PLATFORM_ICONS[p.icon_key] || '🎮'}</span>
                <span className="platform-name">{p.name}</span>
                {p.gamertag && <span className="platform-tag">{p.gamertag}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Games & Rankings */}
      {profile.games?.length > 0 && (
        <div className="card profile-section">
          <h3>Games & Rankings</h3>
          <div className="games-list">
            {profile.games.map(g => (
              <div key={g.game_id} className="game-row">
                <span className="game-name">{g.game_name}</span>
                {g.in_game_name && <span className="ign">IGN: {g.in_game_name}</span>}
                {g.current_rank && <span className="rank-badge">{g.current_rank}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weekly Availability */}
      {profile.availability?.length > 0 && (
        <div className="card profile-section">
          <h3>Weekly Availability</h3>
          <WeeklyAvailability slots={profile.availability} readOnly />
        </div>
      )}
    </div>
  );
}
