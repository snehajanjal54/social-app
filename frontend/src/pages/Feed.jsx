import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import CreatePost from '../components/CreatePost.jsx';
import PostCard from '../components/PostCard.jsx';

const TABS = [['new', 'All Post'], ['liked', 'Most Liked'], ['commented', 'Most Commented']];

export default function Feed({ user, onLogout }) {
  const [posts, setPosts] = useState([]);
  const [sort, setSort] = useState('new');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  return (
    <div className="app">
      <header className="topbar">
        <h1>Social</h1>
        <div className="topbar-right">
          <span className="muted small">@{user.username}</span>
          <button className="btn ghost" onClick={onLogout}>Log out</button>
        </div>
      </header>

      <main className="feed">
        <CreatePost onCreated={(p) => setPosts((prev) => [p, ...prev])} />

        <div className="chips">
          {TABS.map(([key, label]) => (
            <button key={key} className={`chip ${sort === key ? 'active' : ''}`} onClick={() => setSort(key)}>{label}</button>
          ))}
        </div>

        {posts.map((p) => <PostCard key={p._id} post={p} user={user} onChange={update} />)}
        {!loading && !posts.length && !error && <p className="muted center">No posts yet. Share the first one.</p>}
        {error && <div className="error">{error}</div>}
        {loading && <p className="muted center">Loading…</p>}
        {hasMore && !loading && <button className="btn outline wide" onClick={() => load(page + 1, sort, false)}>Load more</button>}
      </main>
    </div>
  );
}
