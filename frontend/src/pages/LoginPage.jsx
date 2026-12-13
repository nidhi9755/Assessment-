import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function LoginPage() {
  const { login, token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (token) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try { await login(form); navigate(location.state?.from?.pathname || '/', { replace: true }); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="auth-layout">
      <section className="auth-story">
        <div className="brand brand-light"><span className="brand-mark">g</span><span>gather<span className="brand-dot">.</span></span></div>
        <div><p className="eyebrow eyebrow-light">YOUR NEXT GOOD STORY</p><h1>Find your<br /><em>kind of</em> crowd.</h1><p className="auth-story-copy">From front-row nights to ideas worth sharing, your next favourite experience starts here.</p></div>
        <div className="story-note"><span>✳</span> Discover. Connect. Remember.</div>
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <p className="eyebrow">WELCOME BACK</p><h2>Good to see you.</h2><p className="muted-copy">Sign in to pick up where the fun begins.</p>
          <form onSubmit={submit} className="form-stack">
            <label>Email address<input type="email" required autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
            <label>Password<input type="password" required autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-primary button-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} <span>↗</span></button>
          </form>
          <p className="auth-switch">New to gather? <Link to="/register">Create an account</Link></p>
        </div>
      </section>
    </div>
  );
}
