import { useState } from 'react';
import { api, clearAuth, setAuth } from '../api';
import { Field } from '../ui';

export default function Login({ onLoggedIn }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setAuth(username.trim(), password);
    try {
      const me = await api.me();
      onLoggedIn(me.username);
    } catch (err) {
      clearAuth();
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login panel">
      <h1>💊 Admin Login</h1>
      {error && <div className="flash error" role="alert">{error}</div>}
      <form onSubmit={submit}>
        <Field label="Username">
          <input value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
        </Field>
        <Field label="Password">
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>
        <button className="primary" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Login'}</button>
      </form>
    </div>
  );
}
