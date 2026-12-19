import { useState } from 'react';
import Login from './pages/Login.jsx';
import Feed from './pages/Feed.jsx';

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));

  const onAuth = ({ token, user }) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
  };
  const logout = () => {
    localStorage.clear();
    setUser(null);
  };

  return user ? <Feed user={user} onLogout={logout} /> : <Login onAuth={onAuth} />;
}
