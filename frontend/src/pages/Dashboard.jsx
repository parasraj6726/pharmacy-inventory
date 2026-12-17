import { useState } from 'react';
import { api } from '../api';
import { StatusBadge, fmtDate, money, useLoad } from '../ui';

export default function Dashboard() {
  const [days, setDays] = useState(30);
  const { data, error, loading } = useLoad(async () => {
    const [medicines, low, expiring, today] = await Promise.all([
      api.listMedicines(),
      api.lowStock(),
      api.expiring(days),
      api.dailySales(),
    ]);
    return { medicines, low, expiring, today };
  }, [days]);

  return (
    <>
      <h1>Dashboard</h1>
      {error && <div className="flash error" role="alert">{error}</div>}
      {loading && !data && <p>Loading…</p>}
      {data && (
        <>
          <section className="cards">
            <div className="card"><span className="label">Medicines</span><span className="num">{data.medicines.length}</span></div>
            <div className="card"><span className="label">Low-stock alerts</span><span className="num">{data.low.length}</span></div>
            <div className="card"><span className="label">Expiring / expired batches</span><span className="num">{data.expiring.length}</span></div>
            <div className="card">
              <span className="label">Today's sales</span>
              <span className="num">{money(data.today.totalRevenue)}</span>
              <span className="muted">{data.today.totalTransactions} transactions</span>
            </div>
          </section>

          <div className="panel">
            <h2>⚠ Low stock</h2>
            {data.low.length === 0 ? (
              <p className="muted">Nothing is below its threshold.</p>
            ) : (
              <table>
                <thead><tr><th>Medicine</th><th>Sellable stock</th><th>Threshold</th></tr></thead>
                <tbody>
                  {data.low.map((m) => (
                    <tr key={m.id}><td>{m.name}</td><td>{m.sellableQuantity}</td><td>{m.lowStockThreshold}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="panel">
            <div className="row between">
              <h2>⏳ Approaching expiry / expired</h2>
              <label className="inline">
                Window&nbsp;
                <select value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Expiry window">
                  {[7, 30, 60, 90].map((d) => <option key={d} value={d}>{d} days</option>)}
                </select>
              </label>
            </div>
            {data.expiring.length === 0 ? (
              <p className="muted">No batches near expiry.</p>
            ) : (
              <table>
                <thead><tr><th>Medicine</th><th>Batch</th><th>Qty</th><th>Expiry</th><th>Days left</th><th>Status</th></tr></thead>
                <tbody>
                  {data.expiring.map((b) => (
                    <tr key={b.id}>
                      <td>{b.medicineName}</td><td>{b.batchNumber}</td><td>{b.quantity}</td>
                      <td>{fmtDate(b.expiryDate)}</td><td>{b.daysToExpiry}</td><td><StatusBadge status={b.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </>
  );
}
