import { useState } from 'react';
import { api } from '../api.js';
import Avatar from './Avatar.jsx';
import { Heart, Comment, Share } from './Icons.jsx';

function timeAgo(date) {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return 'just now';
  for (const [name, secs] of [['day', 86400], ['hour', 3600], ['minute', 60]])
    if (s >= secs) { const n = Math.floor(s / secs); return `${n} ${name}${n > 1 ? 's' : ''} ago`; }
}
const handle = (n) => '@' + n.toLowerCase().replace(/\s+/g, '');

// open / onToggle are controlled by Feed so it knows when a comment section is open
export default function PostCard({ post, user, onChange, open, onToggle }) {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const liked = post.likes.some((l) => String(l.userId) === String(user.id));

  // Optimistic like: update the UI first, sync with the server after, roll back on failure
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

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: 'Social post', text: post.text || 'Check out this post', url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    } catch { return; } // person closed the share sheet
    onChange({ ...post, shares: (post.shares || 0) + 1 });
    try { onChange(await api(`/posts/${post._id}/share`, { method: 'POST' })); } catch { /* keep local count */ }
  };

  return (
    <article className="card post">
      <div className="post-inner">
        <header className="post-head">
          <Avatar name={post.username} size={52} />
          <div>
            <strong>{post.username}</strong>
            <div className="muted">{handle(post.username)}</div>
            <div className="muted small">{timeAgo(post.createdAt)}</div>
          </div>
        </header>

        {post.text && <p className="post-text">{post.text}</p>}
        {post.imageUrl && <div className="img-wrap"><img className="post-img" src={post.imageUrl} alt="Post" loading="lazy" /></div>}

        <div className="actions">
          <button className={`act ${liked ? 'on' : ''}`} onClick={toggleLike} title={post.likes.map((l) => l.username).join(', ') || 'No likes yet'}>
            <span className={liked ? 'pop' : ''}><Heart filled={liked} /></span> {post.likes.length}
          </button>
          <button className={`act ${open ? 'open' : ''}`} onClick={onToggle}><Comment /> {post.comments.length}</button>
          <button className="act" onClick={share}><Share /> {post.shares || 0}</button>
        </div>
        {copied && <div className="muted small center">Link copied</div>}

        {open && (
          <div className="comments">
            {post.comments.map((c, i) => (
              <div className="comment" key={c._id || i}>
                <Avatar name={c.username} size={30} />
                <div className="bubble"><strong>{c.username}</strong><span>{c.text}</span></div>
              </div>
            ))}
            {!post.comments.length && <div className="muted small">No comments yet. Be the first to comment.</div>}
            <form className="comment-form" onSubmit={addComment}>
              <input placeholder="Write a comment" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} />
              <button className="btn outline">Send</button>
            </form>
          </div>
        )}
      </div>
    </article>
  );
}
