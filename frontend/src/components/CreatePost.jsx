import { useRef, useState } from 'react';
import { api } from '../api.js';
import Avatar from './Avatar.jsx';
import { Camera, Smile, Send } from './Icons.jsx';

const EMOJIS = ['😀', '😂', '😍', '🔥', '👍', '🎉', '😎', '🙏'];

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

export default function CreatePost({ user, onCreated }) {
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();

  const pick = async (e) => {
    const f = e.target.files[0];
    if (f) setImage(await compress(f));
    e.target.value = '';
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
      setEmojiOpen(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card create">
      <div className="create-top">
        <Avatar name={user.username} />
        <textarea id="post-input" placeholder="What's on your mind?" value={text} onChange={(e) => setText(e.target.value)} rows={2} maxLength={2000} />
      </div>
      {image && (
        <div className="preview">
          <img src={image} alt="Selected" />
          <button className="icon-btn" onClick={() => setImage('')} aria-label="Remove image">✕</button>
        </div>
      )}
      {emojiOpen && (
        <div className="emoji-row">
          {EMOJIS.map((e) => <button key={e} onClick={() => setText(text + e)}>{e}</button>)}
        </div>
      )}
      {error && <div className="error">{error}</div>}
      <div className="create-row">
        <div className="tools">
          <button className="tool wide-tool" onClick={() => fileRef.current.click()} aria-label="Add photo"><Camera /> Photo</button>
          <button className={`tool ${emojiOpen ? 'active' : ''}`} onClick={() => setEmojiOpen(!emojiOpen)} aria-label="Add emoji"><Smile /></button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />
        </div>
        <button className="btn post-btn" onClick={submit} disabled={busy}><Send /> {busy ? 'Posting…' : 'Post'}</button>
      </div>
    </section>
  );
}
