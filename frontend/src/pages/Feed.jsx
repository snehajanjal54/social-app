import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import CreatePost from '../components/CreatePost.jsx';
import PostCard from '../components/PostCard.jsx';
import Avatar from '../components/Avatar.jsx';
import ProfileModal from '../components/ProfileModal.jsx';
import { Plus } from '../components/Icons.jsx';

const TABS = [['new', 'All Post'], ['liked', 'Most Liked'], ['commented', 'Most Commented']];

export default function Feed({ user, onLogout }) {
  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState('new');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profile, setProfile] = useState(false);
  const [openIds, setOpenIds] = useState([]); // posts whose comment section is open

  const load = useCallback(async (pageNo, sortBy, replace) => {
    setLoading(true);
    setError('');
    try {
      const data = await api(`/posts?page=${pageNo}&limit=10&sort=${sortBy}`);
      setPosts((prev) => (replace ? data.posts : [...prev, ...data.posts]));
      setHasMore(data.hasMore);
      setPage(pageNo);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(1, sort, true); }, [sort, load]);

  const update = (p) => setPosts((prev) => prev.map((x) => (x._id === p._id ? p : x)));
  const toggle = (id) => setOpenIds((ids) => (ids.includes(id) ? ids.filter((i) => i !== id) : [...ids, id]));
  const jumpToCompose = () => { window.scrollTo({ top: 0, behavior: 'smooth' }); document.getElementById('post-input')?.focus(); };

  return (
    <div className="app">
      <header className="topbar">
        <h1>Social</h1>
        <button className="ring" onClick={() => setProfile(true)} aria-label="Open profile"><Avatar name={user.username} size={40} /></button>
      </header>

      <main className="feed">
        <CreatePost user={user} onCreated={(p) => setPosts((prev) => [p, ...prev])} />

        {/* Sort options appear only while a comment section is open */}
        {openIds.length > 0 && (
          <div className="chips">
            {TABS.map(([key, label]) => (
              <button key={key} className={`chip ${sort === key ? 'active' : ''}`} onClick={() => setSort(key)}>{label}</button>
            ))}
          </div>
        )}

        {posts.map((p) => (
          <PostCard key={p._id} post={p} user={user} onChange={update} open={openIds.includes(p._id)} onToggle={() => toggle(p._id)} />
        ))}
        {!loading && !posts.length && !error && <p className="muted center empty">No posts yet. Write the first one above.</p>}
        {error && <div className="error">{error}</div>}
        {loading && <p className="muted center">Loading…</p>}
        {hasMore && !loading && <button className="btn outline wide" onClick={() => load(page + 1, sort, false)}>Load more</button>}
      </main>

      <button className="fab" onClick={jumpToCompose} aria-label="New post"><Plus /></button>
      {profile && <ProfileModal user={user} onClose={() => setProfile(false)} onLogout={onLogout} />}
    </div>
  );
}
