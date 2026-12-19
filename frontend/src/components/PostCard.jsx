import { useState } from 'react';
import { api } from '../api.js';
import Avatar from './Avatar.jsx';

function timeAgo(date) {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return 'just now';
  const units = [['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [name, secs] of units) if (s >= secs) { const n = Math.floor(s / secs); return `${n} ${name}${n > 1 ? 's' : ''} ago`; }
}

export default function PostCard({ post, user, onChange }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const liked = post.likes.some((l) => String(l.userId) === String(user.id));

  // Optimistic like: update UI first, sync with server after, roll back on failure
  const toggleLike = async () => {
    const likes = liked
      ? post.likes.filter((l) => String(l.userId) !== String(user.id))
      : [...post.likes, { userId: user.id, username: user.username }];
    onChange({ ...post, likes });
    try { onChange(await api(`/posts/${post._id}/like`, { method: 'POST' })); }
    catch { onChange(post); }
  };

  const addComment = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setText('');
    onChange({ ...post, comments: [...post.comments, { userId: user.id, username: user.username, text: value, createdAt: new Date().toISOString() }] });
    try { onChange(await api(`/posts/${post._id}/comments`, { method: 'POST', body: { text: value } })); }
    catch { onChange(post); }
  };

  return (
    <article className="card post">
      <header className="post-head">
        <Avatar name={post.username} />
        <div>
          <strong>{post.username}</strong>
          <div className="muted small">{timeAgo(post.createdAt)}</div>
        </div>
      </header>

      {post.text && <p className="post-text">{post.text}</p>}
      {post.imageUrl && <img className="post-img" src={post.imageUrl} alt="Post" loading="lazy" />}

      <div className="actions">
        <button className={`act ${liked ? 'on' : ''}`} onClick={toggleLike} title={post.likes.map((l) => l.username).join(', ')}>
          {liked ? '♥' : '♡'} <span>{post.likes.length}</span>
        </button>
        <button className="act" onClick={() => setOpen(!open)}>💬 <span>{post.comments.length}</span></button>
      </div>

      {open && (
        <div className="comments">
          {post.comments.map((c, i) => (
            <div className="comment" key={c._id || i}>
              <Avatar name={c.username} size={28} />
              <div><strong>{c.username}</strong> <span>{c.text}</span></div>
            </div>
          ))}
          {!post.comments.length && <div className="muted small">No comments yet. Start the conversation.</div>}
          <form className="comment-form" onSubmit={addComment}>
            <input placeholder="Write a comment" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} />
            <button className="btn outline">Send</button>
          </form>
        </div>
      )}
    </article>
  );
}
