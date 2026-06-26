import { useEffect, useRef, useState } from 'react';
import './StatPulse.css';

/**
 * Signature dashboard element: a stat card whose number counts up on load,
 * with a thin underline bar that fills relative to a soft target, visualizing
 * "ratings as a trust signal" literally — fuller bar, stronger signal.
 */
export default function StatPulse({ label, value, target, accent = 'accent', suffix = '' }) {
  const [display, setDisplay] = useState(0);
  const frameRef = useRef();

  useEffect(() => {
    const duration = 900;
    const start = performance.now();
    const from = 0;
    const to = Number(value) || 0;

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (to - from) * eased);
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(tick);
      }
    }

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [value]);

  const fillPct = target ? Math.min(100, (Number(value) / target) * 100) : 100;

  return (
    <div className={`stat-pulse stat-pulse--${accent}`}>
      <span className="stat-pulse__label">{label}</span>
      <span className="stat-pulse__value">
        {Number.isInteger(Number(value)) ? Math.round(display) : display.toFixed(1)}
        {suffix}
      </span>
      <div className="stat-pulse__track">
        <div className="stat-pulse__fill" style={{ width: `${fillPct}%` }} />
      </div>
    </div>
  );
}
