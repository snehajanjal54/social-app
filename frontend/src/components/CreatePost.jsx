import { useRef, useState } from 'react';
import { api } from '../api.js';

// Shrinks the picked image to max 900px JPEG so the base64 string stays small
function compress(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = img.width * scale;
      c.height = img.height * scale;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export default function CreatePost({ onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();

  const pick = async (e) => {
    const f = e.target.files[0];
    if (f) setImage(await compress(f));
  };

  const submit = async () => {
    if (!text.trim() && !image) return setError('Add some text or an image');
    setBusy(true);
    setError('');
    try {
      const post = await api('/posts', { method: 'POST', body: { text, imageUrl: image } });
      onCreated({ ...post, likes: [], comments: [] });
      setText('');
      setImage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card create">
      <textarea placeholder="What's on your mind?" value={text} onChange={(e) => setText(e.target.value)} rows={2} />
      {image && (
        <div className="preview">
          <img src={image} alt="Selected" />
          <button className="icon-btn" onClick={() => setImage('')} aria-label="Remove image">✕</button>
        </div>
      )}
      {error && <div className="error">{error}</div>}
      <div className="create-row">
        <button className="btn ghost" onClick={() => fileRef.current.click()}>📷 Photo</button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />
        <button className="btn outline" onClick={submit} disabled={busy}>{busy ? 'Posting…' : 'Post'}</button>
      </div>
    </div>
  );
}
