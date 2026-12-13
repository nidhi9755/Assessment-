import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function RegisterPage() {
  const { register, login, token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (token) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault(); setError('');
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    setBusy(true);
    try { await register({ email: form.email, password: form.password }); await login({ email: form.email, password: form.password }); navigate('/'); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }

  return (
    <div className="auth-layout">
      <section className="auth-story"><div className="brand brand-light"><span className="brand-mark">g</span><span>gather<span className="brand-dot">.</span></span></div><div><p className="eyebrow eyebrow-light">MAKE IT A PLAN</p><h1>More moments.<br /><em>Less maybe.</em></h1><p className="auth-story-copy">Create your account and find the events you'll be talking about tomorrow.</p></div><div className="story-note"><span>✳</span> Your people are out there.</div></section>
      <section className="auth-panel"><div className="auth-form-wrap"><p className="eyebrow">JOIN THE GOOD TIMES</p><h2>Create your account.</h2><p className="muted-copy">A few details and you're in.</p>
        <form onSubmit={submit} className="form-stack">
          <label>Email address<input type="email" required autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Password<input type="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
          <label>Confirm password<input type="password" required minLength={8} autoComplete="new-password" placeholder="Type it again" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary button-full" disabled={busy}>{busy ? 'Creating account…' : 'Create account'} <span>↗</span></button>
        </form><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div></section>
    </div>
  );
}
