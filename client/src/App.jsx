import { useEffect, useState } from 'react';

export default function App() {
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState('login');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/me').then((r) => (r.ok ? r.json() : null)).then(setUser).catch(() => {});
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`/api/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(e.target))),
      });
      const data = await res.json();
      if (res.ok) setUser(data);
      else setError(data.error || 'Too many attempts. Try again later.');
    } catch {
      setError('Could not reach the server. Try again.');
    }
  }

  async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    setUser(null);
  }

  if (user)
    return (
      <main>
        <h1>Welcome</h1>
        <p>You are logged in as {user.email}</p>
        <button onClick={logout}>Log out</button>
      </main>
    );

  const title = mode === 'login' ? 'Log in' : 'Sign up';
  return (
    <main>
      <h1>{title}</h1>
      <form onSubmit={submit}>
        <label>Email <input name="email" type="email" required /></label>
        <label>Password <input name="password" type="password" minLength={8} required /></label>
        {error && <p role="alert">{error}</p>}
        <button>{title}</button>
      </form>
      <button className="link" onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}>
        {mode === 'login' ? 'Create an account' : 'I already have an account'}
      </button>
    </main>
  );
}
