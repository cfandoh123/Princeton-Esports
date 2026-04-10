import React from 'react';
import { Link } from 'react-router-dom';
import usePresenceStore from '../../stores/presenceStore';
import StatusBadge from '../common/StatusBadge';
import './OnlineNowPanel.css';

export default function OnlineNowPanel() {
  const onlineUsers = usePresenceStore(s => s.onlineUsers);
  const users = Array.from(onlineUsers.values());

  return (
    <div className="card online-panel">
      <h3 className="panel-title">
        Online Now <span className="count">{users.length}</span>
      </h3>
      <div className="online-list">
        {users.length === 0 && (
          <p className="empty-text">No one online right now</p>
        )}
        {users.map(u => (
          <Link key={u.userId} to={`/profile/${u.netid}`} className="online-user">
            <div className="online-user-avatar">
              {u.avatarUrl
                ? <img src={u.avatarUrl} alt="" />
                : <span>{(u.displayName || u.netid || '?')[0].toUpperCase()}</span>
              }
            </div>
            <div className="online-user-info">
              <span className="online-user-name">{u.displayName || u.netid}</span>
            </div>
            <StatusBadge status={u.status} />
          </Link>
        ))}
      </div>
    </div>
  );
}
