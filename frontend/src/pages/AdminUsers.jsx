import { useEffect, useState, useCallback } from 'react';
import api from '../api/client';
import { useToast } from '../components/Toast';
import DataTable from '../components/DataTable';
import { RoleBadge } from '../components/Badge';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Field from '../components/Field';
import StarRating from '../components/StarRating';
import '../styles/page.css';
import '../styles/misc.css';

const PASSWORD_PATTERN = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>_\-+=~`[\]\\;'/]).{8,16}$/;

const ROLE_OPTIONS = [
  { value: '', label: 'All roles' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'NORMAL', label: 'Member' },
  { value: 'STORE_OWNER', label: 'Store Owner' },
];

const CREATE_ROLE_OPTIONS = [
  { value: 'NORMAL', label: 'Normal user' },
  { value: 'ADMIN', label: 'System administrator' },
  { value: 'STORE_OWNER', label: 'Store owner' },
];

export default function AdminUsers() {
  const showToast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');

  const [createOpen, setCreateOpen] = useState(false);
  const [detailUser, setDetailUser] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy, sortDir };
      Object.keys(params).forEach((k) => params[k] === '' && delete params[k]);
      const { data } = await api.get('/users', { params });
      setUsers(data.users);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not load users.', 'error');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, sortBy, sortDir]);

  useEffect(() => {
    const t = setTimeout(fetchUsers, 300);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  function handleSort(key) {
    if (sortBy === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir('asc');
    }
  }

  async function openDetail(userId) {
    try {
      const { data } = await api.get(`/users/${userId}`);
      setDetailUser(data.user);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not load user details.', 'error');
    }
  }

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true, render: (u) => <span className="mono" style={{ fontSize: 12.5 }}>{u.email}</span> },
    { key: 'address', label: 'Address', sortable: true, render: (u) => <span className="table-truncate">{u.address}</span> },
    { key: 'role', label: 'Role', sortable: true, render: (u) => <RoleBadge role={u.role} /> },
    {
      key: 'actions',
      label: '',
      render: (u) => (
        <Button variant="ghost" size="sm" onClick={() => openDetail(u.id)}>
          View
        </Button>
      ),
    },
  ];

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">Users</h1>
          <p className="page__subtitle">{users.length} {users.length === 1 ? 'account' : 'accounts'} matching your filters.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>+ Add user</Button>
      </header>

      <div className="page__filters">
        <div className="page__filter-field">
          <span className="page__filter-label">Name</span>
          <input
            className="page__filter-input"
            value={filters.name}
            onChange={(e) => setFilters((f) => ({ ...f, name: e.target.value }))}
            placeholder="Filter by name"
          />
        </div>
        <div className="page__filter-field">
          <span className="page__filter-label">Email</span>
          <input
            className="page__filter-input"
            value={filters.email}
            onChange={(e) => setFilters((f) => ({ ...f, email: e.target.value }))}
            placeholder="Filter by email"
          />
        </div>
        <div className="page__filter-field">
          <span className="page__filter-label">Address</span>
          <input
            className="page__filter-input"
            value={filters.address}
            onChange={(e) => setFilters((f) => ({ ...f, address: e.target.value }))}
            placeholder="Filter by address"
          />
        </div>
        <div className="page__filter-field">
          <span className="page__filter-label">Role</span>
          <select
            className="page__filter-input"
            value={filters.role}
            onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value }))}
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={users}
        sortBy={sortBy}
        sortDir={sortDir}
        onSort={handleSort}
        rowKey={(u) => u.id}
        emptyMessage={loading ? 'Loading…' : 'No users match these filters.'}
      />

      <CreateUserModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          setCreateOpen(false);
          fetchUsers();
        }}
      />

      <UserDetailModal user={detailUser} onClose={() => setDetailUser(null)} />
    </div>
  );
}

function CreateUserModal({ open, onClose, onCreated }) {
  const showToast = useToast();
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'NORMAL' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function validate() {
    const errs = {};
    if (form.name.trim().length < 20 || form.name.trim().length > 60) {
      errs.name = 'Name must be between 20 and 60 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (form.address.trim().length === 0 || form.address.length > 400) {
      errs.address = 'Address is required and must be 400 characters or fewer.';
    }
    if (!PASSWORD_PATTERN.test(form.password)) {
      errs.password = '8-16 characters, with at least one uppercase letter and one special character.';
    }
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      await api.post('/users', form);
      showToast(`${form.name.split(' ')[0]}'s account was created.`);
      setForm({ name: '', email: '', address: '', password: '', role: 'NORMAL' });
      setErrors({});
      onCreated();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not create user.', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add a new user">
      <form onSubmit={handleSubmit} className="auth-form">
        <Field
          label="Full name"
          value={form.name}
          onChange={update('name')}
          error={errors.name}
          hint={!errors.name ? '20–60 characters' : undefined}
          required
        />
        <Field
          label="Email"
          type="email"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
          required
        />
        <Field
          label="Address"
          value={form.address}
          onChange={update('address')}
          error={errors.address}
          required
        />
        <Field
          label="Password"
          type="password"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
          hint={!errors.password ? '8–16 characters, 1 uppercase, 1 special character' : undefined}
          required
        />
        <Field
          label="Role"
          as="select"
          value={form.role}
          onChange={update('role')}
          options={CREATE_ROLE_OPTIONS}
        />
        <Button type="submit" loading={loading} fullWidth>
          Create user
        </Button>
      </form>
    </Modal>
  );
}

function UserDetailModal({ user, onClose }) {
  return (
    <Modal open={Boolean(user)} onClose={onClose} title="User details">
      {user && (
        <div className="user-detail">
          <div className="user-detail__row">
            <span>Name</span>
            <span>{user.name}</span>
          </div>
          <div className="user-detail__row">
            <span>Email</span>
            <span className="mono">{user.email}</span>
          </div>
          <div className="user-detail__row">
            <span>Address</span>
            <span>{user.address}</span>
          </div>
          <div className="user-detail__row">
            <span>Role</span>
            <RoleBadge role={user.role} />
          </div>
          {user.role === 'STORE_OWNER' && (
            <div className="user-detail__row">
              <span>Store rating</span>
              {user.storeRating ? (
                <StarRating value={parseFloat(user.storeRating)} readOnly size={16} showValue />
              ) : (
                <span className="mono">No ratings yet</span>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
