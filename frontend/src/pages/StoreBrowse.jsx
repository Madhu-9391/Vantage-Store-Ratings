import { useEffect, useState, useCallback } from 'react';
import api from '../api/client';
import { useToast } from '../components/Toast';
import StarRating from '../components/StarRating';
import '../styles/page.css';
import '../styles/StoreBrowse.css';

export default function StoreBrowse() {
  const showToast = useToast();
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(null); // storeId currently being submitted

  const fetchStores = useCallback(async (searchTerm) => {
    setLoading(true);
    try {
      const { data } = await api.get('/stores', { params: { search: searchTerm || undefined } });
      setStores(data.stores);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not load stores.', 'error');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchStores('');
  }, [fetchStores]);

  useEffect(() => {
    const timeout = setTimeout(() => fetchStores(search), 350);
    return () => clearTimeout(timeout);
  }, [search, fetchStores]);

  async function handleRate(store, value) {
    setSubmitting(store.id);
    try {
      if (store.myRating) {
        await api.put('/ratings', { storeId: store.id, value });
        showToast(`Updated your rating for ${store.name}.`);
      } else {
        await api.post('/ratings', { storeId: store.id, value });
        showToast(`Rated ${store.name}.`);
      }
      setStores((prev) =>
        prev.map((s) => (s.id === store.id ? recomputeStore(s, value) : s))
      );
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save your rating.', 'error');
    } finally {
      setSubmitting(null);
    }
  }

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">Browse stores</h1>
          <p className="page__subtitle">Search and rate the stores registered on Vantage.</p>
        </div>
      </header>

      <div className="store-browse__search">
        <SearchIcon />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by store name or address…"
        />
      </div>

      {loading ? (
        <div className="store-browse__loading">Loading stores…</div>
      ) : stores.length === 0 ? (
        <div className="store-browse__empty">
          <h3>No stores match your search</h3>
          <p>Try a different name or address.</p>
        </div>
      ) : (
        <div className="store-browse__grid">
          {stores.map((store) => (
            <div key={store.id} className="store-card">
              <div className="store-card__top">
                <h3 className="store-card__name">{store.name}</h3>
                <div className="store-card__overall">
                  <StarRating value={store.averageRating || 0} readOnly size={14} />
                  <span className="store-card__overall-value mono">
                    {store.averageRating ? store.averageRating.toFixed(1) : '—'}
                  </span>
                  <span className="store-card__count">
                    ({store.ratingCount} {store.ratingCount === 1 ? 'rating' : 'ratings'})
                  </span>
                </div>
              </div>

              <p className="store-card__address">{store.address}</p>

              <div className="store-card__divider" />

              <div className="store-card__bottom">
                <div>
                  <span className="store-card__your-label">
                    {store.myRating ? 'Your rating' : 'Rate this store'}
                  </span>
                  <StarRating
                    value={submitting === store.id ? store.myRating || 0 : store.myRating || 0}
                    onChange={(value) => handleRate(store, value)}
                    size={22}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function recomputeStore(store, newValue) {
  const hadRating = Boolean(store.myRating);
  const oldTotal = (store.averageRating || 0) * store.ratingCount;
  const newCount = hadRating ? store.ratingCount : store.ratingCount + 1;
  const newTotal = hadRating ? oldTotal - store.myRating + newValue : oldTotal + newValue;
  return {
    ...store,
    myRating: newValue,
    ratingCount: newCount,
    averageRating: parseFloat((newTotal / newCount).toFixed(2)),
  };
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  );
}
