import { useEffect, useState } from 'react';

export const money = (n) => `₹${Number(n ?? 0).toFixed(2)}`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-17" -> "17 Dec 2026" (no Date object, so no timezone shifts). */
export function fmtDate(s) {
  if (!s) return '';
  const [y, m, d] = String(s).slice(0, 10).split('-');
  return `${d} ${MONTHS[Number(m) - 1]} ${y}`;
}

/** "2026-12-17T10:30:15.123" -> "10:30" */
export const fmtTime = (s) => (s ? String(s).slice(11, 16) : '');

export function StatusBadge({ status }) {
  return <span className={`badge ${String(status).toLowerCase()}`}>{String(status).replace('_', ' ')}</span>;
}

export function Flash({ flash, onClose }) {
  if (!flash) return null;
  return (
    <div className={`flash ${flash.type}`} role={flash.type === 'error' ? 'alert' : 'status'}>
      <span>{flash.text}</span>
      <button type="button" className="link" onClick={onClose} aria-label="Dismiss message">✕</button>
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

/** Runs an async loader whenever deps change; ignores stale responses. */
export function useLoad(fn, deps) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    fn()
      .then((data) => {
        if (!cancelled) setState({ data, error: '', loading: false });
      })
      .catch((e) => {
        if (!cancelled) setState({ data: null, error: e.message, loading: false });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  return { ...state, reload: () => setTick((t) => t + 1) };
}
