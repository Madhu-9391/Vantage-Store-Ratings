import { useEffect, useState, useCallback } from 'react';
import api from '../api/client';
import { useToast } from '../components/Toast';
import DataTable from '../components/DataTable';
import StarRating from '../components/StarRating';
import Button from '../components/Button';
import Modal from '../components/Modal';
import Field from '../components/Field';
import '../styles/page.css';

export default function AdminStores() {
  const showToast = useToast();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [createOpen, setCreateOpen] = useState(false);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = { ...filters, sortBy, sortDir };
      Object.keys(params).forEach((k) => params[k] === '' && delete params[k]);
      const { data } = await api.get('/stores/admin', { params });
      setStores(data.stores);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not load stores.', 'error');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, sortBy, sortDir]);

  useEffect(() => {
    const t = setTimeout(fetchStores, 300);
    return () => clearTimeout(t);
  }, [fetchStores]);

  function handleSort(key) {
    if (sortBy === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir('asc');
    }
  }

  const columns = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email', sortable: true, render: (s) => <span className="mono" style={{ fontSize: 12.5 }}>{s.email}</span> },
    { key: 'address', label: 'Address', sortable: true, render: (s) => <span className="table-truncate">{s.address}</span> },
    {
      key: 'averageRating',
      label: 'Rating',
      render: (s) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StarRating value={s.averageRating || 0} readOnly size={14} />
          <span className="mono" style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
            {s.averageRating ? s.averageRating.toFixed(1) : '—'} ({s.ratingCount})
          </span>
        </div>
      ),
    },
  ];

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">Stores</h1>
          <p className="page__subtitle">{stores.length} {stores.length === 1 ? 'store' : 'stores'} registered.</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>+ Add store</Button>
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
      </div>

      <DataTable
        columns={columns}
        rows={stores}
        sortBy={sortBy}
        sortDir={sortDir}
        onSort={handleSort}
        rowKey={(s) => s.id}
        emptyMessage={loading ? 'Loading…' : 'No stores match these filters.'}
      />

      <CreateStoreModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          setCreateOpen(false);
          fetchStores();
        }}
      />
    </div>
  );
}

function CreateStoreModal({ open, onClose, onCreated }) {
  const showToast = useToast();
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [owners, setOwners] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    async function loadOwners() {
      try {
        const { data } = await api.get('/stores/available-owners');
        setOwners(data.owners);
      } catch {
        // non-critical; owner assignment is optional
      }
    }
    loadOwners();
  }, [open]);

  function update(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function validate() {
    const errs = {};
    if (form.name.trim().length === 0 || form.name.length > 60) {
      errs.name = 'Store name is required and must be 60 characters or fewer.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (form.address.trim().length === 0 || form.address.length > 400) {
      errs.address = 'Address is required and must be 400 characters or fewer.';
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
      await api.post('/stores', { ...form, ownerId: form.ownerId || null });
      showToast(`${form.name} was added.`);
      setForm({ name: '', email: '', address: '', ownerId: '' });
      setErrors({});
      onCreated();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not create store.', 'error');
    } finally {
      setLoading(false);
    }
  }

  const ownerOptions = [
    { value: '', label: 'No owner assigned yet' },
    ...owners.map((o) => ({ value: String(o.id), label: `${o.name} — ${o.email}` })),
  ];

  return (
    <Modal open={open} onClose={onClose} title="Add a new store">
      <form onSubmit={handleSubmit} className="auth-form">
        <Field
          label="Store name"
          value={form.name}
          onChange={update('name')}
          error={errors.name}
          hint={!errors.name ? 'Up to 60 characters' : undefined}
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
          label="Store owner"
          as="select"
          value={form.ownerId}
          onChange={update('ownerId')}
          options={ownerOptions}
          hint="Only Store Owner accounts that don't yet manage a store are listed."
        />
        <Button type="submit" loading={loading} fullWidth>
          Create store
        </Button>
      </form>
    </Modal>
  );
}
