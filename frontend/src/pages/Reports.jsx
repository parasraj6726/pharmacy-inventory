import { useState } from 'react';
import { api } from '../api';
import { fmtDate, fmtTime, money, useLoad } from '../ui';

export default function Reports() {
  const [date, setDate] = useState(''); // '' = today (the server decides what "today" is)
  const { data, error, loading } = useLoad(() => api.dailySales(date), [date]);

  return (
    <>
      <h1>Daily sales report</h1>
      <div className="row" style={{ maxWidth: 380, marginBottom: 16 }}>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Report date" />
        <button type="button" className="outline dark" onClick={() => setDate('')}>Today</button>
      </div>
      {error && <div className="flash error" role="alert">{error}</div>}
      {loading && !data && <p>Loading…</p>}
      {data && (
        <>
          <p className="muted">Showing {fmtDate(data.date)}</p>
          <section className="cards">
            <div className="card"><span className="label">Transactions</span><span className="num">{data.totalTransactions}</span></div>
            <div className="card"><span className="label">Items sold</span><span className="num">{data.totalItemsSold}</span></div>
            <div className="card"><span className="label">Revenue</span><span className="num">{money(data.totalRevenue)}</span></div>
          </section>

          <div className="panel">
            <h2>By medicine</h2>
            {data.byMedicine.length === 0 ? (
              <p className="muted">No sales on this date.</p>
            ) : (
              <table>
                <thead><tr><th>Medicine</th><th>Qty sold</th><th>Revenue</th></tr></thead>
                <tbody>
                  {data.byMedicine.map((r) => (
                    <tr key={r.medicineName}><td>{r.medicineName}</td><td>{r.quantitySold}</td><td>{money(r.revenue)}</td></tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {data.sales.length > 0 && (
            <div className="panel">
              <h2>Transactions</h2>
              <table>
                <thead><tr><th>#</th><th>Time</th><th>Customer</th><th>Items</th><th>Total</th></tr></thead>
                <tbody>
                  {data.sales.map((s) => (
                    <tr key={s.id}>
                      <td>{s.id}</td><td>{fmtTime(s.saleDate)}</td><td>{s.customerName}</td>
                      <td>{s.items.map((i, idx) => <div key={idx}>{i.medicineName} × {i.quantity} (batch {i.batchNumber})</div>)}</td>
                      <td>{money(s.totalAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </>
  );
}
