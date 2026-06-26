import './Badge.css';

const ROLE_STYLES = {
  ADMIN: { label: 'Admin', cls: 'badge--accent' },
  NORMAL: { label: 'Member', cls: 'badge--neutral' },
  STORE_OWNER: { label: 'Store Owner', cls: 'badge--success' },
};

export function RoleBadge({ role }) {
  const style = ROLE_STYLES[role] || { label: role, cls: 'badge--neutral' };
  return <span className={`badge ${style.cls}`}>{style.label}</span>;
}

export default function Badge({ children, variant = 'neutral' }) {
  return <span className={`badge badge--${variant}`}>{children}</span>;
}
