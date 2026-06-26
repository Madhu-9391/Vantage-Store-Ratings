import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AppShell.css';

const NAV_BY_ROLE = {
  ADMIN: [
    { to: '/admin', label: 'Overview', icon: IconGrid },
    { to: '/admin/users', label: 'Users', icon: IconUsers },
    { to: '/admin/stores', label: 'Stores', icon: IconStore },
  ],
  NORMAL: [
    { to: '/stores', label: 'Browse stores', icon: IconStore },
    { to: '/account', label: 'Account', icon: IconUser },
  ],
  STORE_OWNER: [
    { to: '/owner', label: 'My store', icon: IconStore },
    { to: '/account', label: 'Account', icon: IconUser },
  ],
};

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems = (user && NAV_BY_ROLE[user.role]) || [];

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="shell">
      <aside className="shell__sidebar">
        <div className="shell__brand">
          <span className="shell__brand-mark">V</span>
          <span className="shell__brand-name">Vantage</span>
        </div>

        <nav className="shell__nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `shell__nav-item ${isActive ? 'shell__nav-item--active' : ''}`
              }
            >
              <item.icon />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="shell__footer">
          {user && (
            <div className="shell__user">
              <div className="shell__user-avatar">{user.name.charAt(0).toUpperCase()}</div>
              <div className="shell__user-info">
                <span className="shell__user-name">{user.name}</span>
                <span className="shell__user-role">{roleLabel(user.role)}</span>
              </div>
            </div>
          )}
          <button className="shell__logout" onClick={handleLogout}>
            <IconLogout />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <main className="shell__main">{children}</main>
    </div>
  );
}

function roleLabel(role) {
  if (role === 'ADMIN') return 'System Administrator';
  if (role === 'STORE_OWNER') return 'Store Owner';
  return 'Member';
}

function IconGrid() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  );
}
function IconUsers() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <circle cx="17.5" cy="9" r="2.4" />
      <path d="M16 14.2c2.5.3 4.5 2.4 4.5 5" />
    </svg>
  );
}
function IconStore() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 9.5 5.5 4h13L20 9.5" />
      <path d="M4 9.5h16v10.5H4z" />
      <path d="M9 20v-5.5h6V20" />
    </svg>
  );
}
function IconUser() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20c0-4 3.4-7 7.5-7s7.5 3 7.5 7" />
    </svg>
  );
}
function IconLogout() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M9 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H9" />
      <path d="M16 16l4-4-4-4" />
      <path d="M20 12H9" />
    </svg>
  );
}
