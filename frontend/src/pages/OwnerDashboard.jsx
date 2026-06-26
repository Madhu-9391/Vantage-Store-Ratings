import { useEffect, useState } from 'react';
import api from '../api/client';
import { useToast } from '../components/Toast';
import StarRating from '../components/StarRating';
import StatPulse from '../components/StatPulse';
import DataTable from '../components/DataTable';
import '../styles/page.css';

export default function OwnerDashboard() {
  const showToast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get('/stores/owner/dashboard');
        setData(data);
      } catch (err) {
        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          showToast(err.response?.data?.message || 'Could not load your dashboard.', 'error');
        }
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return <div className="page">Loading your store…</div>;
  }

  if (notFound) {
    return (
      <div className="page">
        <header className="page__header">
          <div>
            <h1 className="page__title">My store</h1>
            <p className="page__subtitle">No store is linked to your account yet.</p>
          </div>
        </header>
        <div className="store-browse__empty">
          <h3>Nothing here yet</h3>
          <p>Ask a system administrator to link a store to your account.</p>
        </div>
      </div>
    );
  }

  const columns = [
    {
      key: 'name',
      label: 'Customer',
      render: (row) => row.user?.name || '—',
    },
    {
      key: 'email',
      label: 'Email',
      render: (row) => <span className="mono" style={{ fontSize: 12.5 }}>{row.user?.email}</span>,
    },
    {
      key: 'value',
      label: 'Rating',
      render: (row) => <StarRating value={row.value} readOnly size={15} />,
    },
    {
      key: 'submittedAt',
      label: 'Submitted',
      render: (row) => new Date(row.submittedAt).toLocaleDateString(undefined, {
        year: 'numeric', month: 'short', day: 'numeric',
      }),
    },
  ];

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">{data.store.name}</h1>
          <p className="page__subtitle">{data.store.address}</p>
        </div>
      </header>

      <div className="page__stats">
        <StatPulse label="Average rating" value={data.averageRating || 0} target={5} suffix=" / 5" />
        <StatPulse label="Total ratings" value={data.totalRatings} target={Math.max(10, data.totalRatings)} accent="success" />
        <div className="owner-overall-card">
          <span className="page__filter-label">Overall</span>
          <StarRating value={data.averageRating || 0} readOnly size={26} showValue />
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={data.raters}
        rowKey={(r) => r.ratingId}
        emptyMessage="No ratings have been submitted for your store yet."
      />
    </div>
  );
}
