import { useState } from 'react';
import './StarRating.css';

/**
 * A from-scratch 5-star rating control.
 * - readOnly mode: renders a precise fractional fill (e.g. 4.3 stars) for displaying averages.
 * - interactive mode: click to set, hover to preview, with a tactile scale + glow animation.
 */
export default function StarRating({
  value = 0,
  onChange,
  readOnly = false,
  size = 20,
  showValue = false,
}) {
  const [hovered, setHovered] = useState(null);
  const displayValue = hovered !== null ? hovered : value;

  const stars = [1, 2, 3, 4, 5];

  return (
    <div
      className={`star-rating ${readOnly ? 'star-rating--readonly' : ''}`}
      role={readOnly ? 'img' : 'radiogroup'}
      aria-label={readOnly ? `Rated ${value} out of 5` : 'Select a rating from 1 to 5'}
      style={{ '--star-size': `${size}px` }}
    >
      <div className="star-rating__stars">
        {stars.map((starIndex) => {
          let fill = 0;
          if (readOnly) {
            fill = Math.max(0, Math.min(1, displayValue - (starIndex - 1)));
          } else {
            fill = displayValue >= starIndex ? 1 : 0;
          }

          return (
            <button
              key={starIndex}
              type="button"
              className="star-rating__star"
              disabled={readOnly}
              role={readOnly ? undefined : 'radio'}
              aria-checked={!readOnly ? value === starIndex : undefined}
              aria-label={`${starIndex} star${starIndex > 1 ? 's' : ''}`}
              onMouseEnter={() => !readOnly && setHovered(starIndex)}
              onMouseLeave={() => !readOnly && setHovered(null)}
              onClick={() => !readOnly && onChange && onChange(starIndex)}
              tabIndex={readOnly ? -1 : 0}
            >
              <span className="star-rating__track">
                <StarGlyph />
                <span
                  className="star-rating__fill"
                  style={{ width: `${fill * 100}%` }}
                >
                  <StarGlyph filled />
                </span>
              </span>
            </button>
          );
        })}
      </div>
      {showValue && (
        <span className="star-rating__value mono">
          {value ? value.toFixed ? value.toFixed(1) : value : '—'}
        </span>
      )}
    </div>
  );
}

function StarGlyph({ filled = false }) {
  return (
    <svg viewBox="0 0 24 24" className={filled ? 'glyph glyph--filled' : 'glyph'}>
      <path
        d="M12 2.5l2.9 6.32 6.93.78-5.18 4.74 1.42 6.86L12 17.77l-6.07 3.43 1.42-6.86-5.18-4.74 6.93-.78L12 2.5z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
