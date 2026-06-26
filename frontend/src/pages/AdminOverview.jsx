import { useEffect, useState } from 'react';
import api from '../api/client';
import { useToast } from '../components/Toast';
import StatPulse from '../components/StatPulse';
import '../styles/page.css';

export default function AdminOverview() {
  const showToast = useToast();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await api.get('/users/dashboard-stats');
        setStats(data);
      } catch (err) {
        showToast(err.response?.data?.message || 'Could not load dashboard.', 'error');
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">Overview</h1>
          <p className="page__subtitle">A snapshot of activity across the platform.</p>
        </div>
      </header>

      {stats && (
        <div className="page__stats">
          <StatPulse label="Total users" value={stats.totalUsers} target={Math.max(20, stats.totalUsers)} />
          <StatPulse label="Total stores" value={stats.totalStores} target={Math.max(10, stats.totalStores)} accent="success" />
          <StatPulse label="Ratings submitted" value={stats.totalRatings} target={Math.max(40, stats.totalRatings)} />
        </div>
      )}
    </div>
  );
}
