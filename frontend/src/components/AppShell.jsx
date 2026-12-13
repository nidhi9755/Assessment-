import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const linkClass = ({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`;

  function signOut() {
    logout();
    navigate('/login');
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/" className="brand" aria-label="Gather home">
          <span className="brand-mark">g</span><span>gather<span className="brand-dot">.</span></span>
        </NavLink>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end className={linkClass}>Discover</NavLink>
          <NavLink to="/bookings" className={linkClass}>My tickets</NavLink>
          {user?.role === 'admin' && <NavLink to="/admin" className={linkClass}>Manage events</NavLink>}
        </nav>
        <div className="topbar-user">
          <span className="avatar">{user?.email?.[0]?.toUpperCase() || 'G'}</span>
          <span className="user-email">{user?.email}</span>
          <button className="text-button" onClick={signOut}>Sign out</button>
        </div>
      </header>
      <main className="main-content"><Outlet /></main>
      <footer className="footer"><span>gather<span className="brand-dot">.</span></span><span>Make room for something memorable.</span></footer>
    </div>
  );
}
