import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Avatar from './Avatar.jsx';

// Profile card opened from the avatar button in the header
export default function ProfileModal({ user, onClose, onLogout }) {
  const [stats, setStats] = useState(null);
  useEffect(() => { api('/posts/stats/me').then(setStats).catch(() => setStats({ posts: 0, likes: 0, comments: 0 })); }, []);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="card profile" onClick={(e) => e.stopPropagation()}>
        <div className="ring big"><Avatar name={user.username} size={92} /></div>
        <h2>{user.username}</h2>
        <div className="muted">@{user.username.toLowerCase().replace(/\s+/g, '')}</div>
        <div className="muted small">{user.email}</div>
        <div className="stats">
          {[['Posts', stats?.posts], ['Likes', stats?.likes], ['Comments', stats?.comments]].map(([label, n]) => (
            <div className="stat" key={label}><strong>{n ?? '–'}</strong><span className="muted small">{label}</span></div>
          ))}
        </div>
        <button className="btn outline wide" onClick={onLogout}>Log out</button>
        <button className="link" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
