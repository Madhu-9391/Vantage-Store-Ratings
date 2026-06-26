import StarRating from './StarRating';
import './AuthLayout.css';

const SHOWCASE_STORES = [
  { name: 'Harbor Lane Coffee Roasters', rating: 4.7 },
  { name: 'Altstadt Buchhandlung', rating: 4.1 },
  { name: 'Spice Garden Kitchen', rating: 4.9 },
  { name: 'Cedar & Stone Hardware', rating: 3.4 },
];

export default function AuthLayout({ eyebrow, title, subtitle, children }) {
  return (
    <div className="auth-layout">
      <div className="auth-layout__visual">
        <div className="auth-layout__visual-inner">
          <span className="auth-layout__brand">
            <span className="auth-layout__brand-mark">V</span> Vantage
          </span>

          <h2 className="auth-layout__visual-title">
            Every rating is a small act of honesty.
          </h2>
          <p className="auth-layout__visual-copy">
            Vantage turns scattered opinions into a clear signal — for
            shoppers deciding where to go, and for owners learning where they stand.
          </p>

          <div className="auth-layout__showcase">
            {SHOWCASE_STORES.map((s) => (
              <div key={s.name} className="auth-layout__showcase-row">
                <span className="auth-layout__showcase-name">{s.name}</span>
                <StarRating value={s.rating} readOnly size={15} showValue />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="auth-layout__form-side">
        <div className="auth-layout__form-wrap">
          <span className="auth-layout__eyebrow">{eyebrow}</span>
          <h1 className="auth-layout__title">{title}</h1>
          <p className="auth-layout__subtitle">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
