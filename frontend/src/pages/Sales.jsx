import { useRef, useState } from 'react';
import { api } from '../api';
import { Flash, money, useLoad } from '../ui';

export default function Sales() {
  const nextKey = useRef(2);
  const [customer, setCustomer] = useState('');
  const [rows, setRows] = useState([{ key: 1, medicineId: '', quantity: '' }]);
  const [flash, setFlash] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [busy, setBusy] = useState(false);
  const { data: medicines, error, reload } = useLoad(() => api.listMedicines(), []);

  const update = (key, field, value) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, [field]: value } : r)));
  const addRow = () => setRows((rs) => [...rs, { key: nextKey.current++, medicineId: '', quantity: '' }]);
  const removeRow = (key) => setRows((rs) => (rs.length > 1 ? rs.filter((r) => r.key !== key) : rs));

  async function submit(e) {
    e.preventDefault();
    const items = rows
      .filter((r) => r.medicineId !== '' && r.quantity !== '')
      .map((r) => ({ medicineId: Number(r.medicineId), quantity: Number(r.quantity) }));
    if (items.length === 0) {
      setFlash({ type: 'error', text: 'Select at least one medicine and enter a quantity' });
      return;
    }
    if (items.some((i) => !Number.isInteger(i.quantity) || i.quantity < 1)) {
      setFlash({ type: 'error', text: 'Quantities must be whole numbers of at least 1' });
      return;
    }
    setBusy(true);
    setFlash(null);
    try {
      const sale = await api.createSale({ customerName: customer.trim() || null, items });
      setReceipt(sale);
      setRows([{ key: nextKey.current++, medicineId: '', quantity: '' }]);
      setCustomer('');
      reload();
    } catch (err) {
      setReceipt(null);
      setFlash({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Record a sale</h1>
      <Flash flash={flash} onClose={() => setFlash(null)} />
      {error && <div className="flash error" role="alert">{error}</div>}

      {receipt && (
        <div className="panel receipt">
          <h2>✅ Sale #{receipt.id} recorded</h2>
          <p className="muted">{receipt.customerName}</p>
          <table>
            <thead><tr><th>Medicine</th><th>Batch</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr></thead>
            <tbody>
              {receipt.items.map((i, idx) => (
                <tr key={idx}>
                  <td>{i.medicineName}</td><td>{i.batchNumber}</td><td>{i.quantity}</td>
                  <td>{money(i.unitPrice)}</td><td>{money(i.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p><b>Total: {money(receipt.totalAmount)}</b></p>
        </div>
      )}

      <div className="panel">
        <p className="muted">Stock is reduced automatically (earliest-expiry batch first). Expired stock cannot be sold.</p>
        <form onSubmit={submit}>
          <label className="field">
            <span>Customer name (optional)</span>
            <input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="Walk-in" />
          </label>
          <table style={{ marginTop: 12 }}>
            <thead><tr><th>Medicine</th><th style={{ width: 130 }}>Quantity</th><th style={{ width: 60 }} /></tr></thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr key={r.key}>
                  <td>
                    <select
                      aria-label={`Medicine ${idx + 1}`}
                      value={r.medicineId}
                      onChange={(e) => update(r.key, 'medicineId', e.target.value)}
                    >
                      <option value="">— select —</option>
                      {(medicines || []).map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} — {money(m.price)} — sellable: {m.sellableQuantity}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <input
                      type="number" min="1" step="1" aria-label={`Quantity ${idx + 1}`}
                      value={r.quantity}
                      onChange={(e) => update(r.key, 'quantity', e.target.value)}
                    />
                  </td>
                  <td>
                    {rows.length > 1 && (
                      <button type="button" className="link" onClick={() => removeRow(r.key)} aria-label={`Remove row ${idx + 1}`}>✕</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button type="button" className="outline dark" onClick={addRow}>+ Add another medicine</button>{' '}
          <button className="primary" type="submit" disabled={busy}>{busy ? 'Processing…' : 'Complete sale'}</button>
        </form>
      </div>
    </>
  );
}
