import { useState } from 'react';
import { api } from '../api';
import { Field, Flash, StatusBadge, fmtDate, money, useLoad } from '../ui';

const emptyForm = {
  name: '', manufacturer: '', category: '', price: '', lowStockThreshold: '10',
  batchNumber: '', quantity: '', expiryDate: '',
};

export default function Medicines() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [flash, setFlash] = useState(null);
  const { data, error, loading, reload } = useLoad(() => api.listMedicines(query), [query]);

  const done = (text) => {
    setFlash({ type: 'success', text });
    reload();
  };
  const fail = (text) => setFlash({ type: 'error', text });

  return (
    <>
      <h1>Medicines</h1>
      <Flash flash={flash} onClose={() => setFlash(null)} />
      <AddMedicine onDone={done} onError={fail} />

      <div className="panel">
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(search.trim());
          }}
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or category"
            aria-label="Search medicines"
          />
          <button className="primary" type="submit">Search</button>
          {query && (
            <button type="button" className="outline dark" onClick={() => { setSearch(''); setQuery(''); }}>Clear</button>
          )}
        </form>

        {error && <div className="flash error" role="alert">{error}</div>}
        {loading && !data && <p>Loading…</p>}
        {data && data.length === 0 && <p className="muted">No medicines found.</p>}
        {data && data.length > 0 && (
          <table>
            <thead>
              <tr><th>Medicine</th><th>Price</th><th>Sellable / Total</th><th>Batches</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {data.map((m) => (
                <MedicineRow key={m.id} m={m} onDone={done} onError={fail} />
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}

function AddMedicine({ onDone, onError }) {
  const [f, setF] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    let batch = null;
    if (f.batchNumber.trim()) {
      if (!f.quantity || Number(f.quantity) < 1 || !f.expiryDate) {
        onError('A first batch needs a quantity of at least 1 and an expiry date');
        return;
      }
      batch = { batchNumber: f.batchNumber.trim(), quantity: Number(f.quantity), expiryDate: f.expiryDate };
    }
    setBusy(true);
    try {
      const saved = await api.createMedicine({
        name: f.name.trim(),
        manufacturer: f.manufacturer.trim() || null,
        category: f.category.trim() || null,
        price: Number(f.price),
        lowStockThreshold: f.lowStockThreshold === '' ? null : Number(f.lowStockThreshold),
        batch,
      });
      setF(emptyForm);
      onDone(`Added ${saved.name}`);
    } catch (err) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel">
      <h2>Add medicine</h2>
      <form onSubmit={submit}>
        <div className="grid">
          <Field label="Name *"><input value={f.name} onChange={set('name')} required /></Field>
          <Field label="Manufacturer"><input value={f.manufacturer} onChange={set('manufacturer')} /></Field>
          <Field label="Category"><input value={f.category} onChange={set('category')} /></Field>
          <Field label="Price (₹) *"><input type="number" step="0.01" min="0.01" value={f.price} onChange={set('price')} required /></Field>
          <Field label="Low-stock threshold"><input type="number" min="0" value={f.lowStockThreshold} onChange={set('lowStockThreshold')} /></Field>
        </div>
        <p className="muted">First batch (optional)</p>
        <div className="grid">
          <Field label="Batch number"><input value={f.batchNumber} onChange={set('batchNumber')} /></Field>
          <Field label="Quantity"><input type="number" min="1" value={f.quantity} onChange={set('quantity')} /></Field>
          <Field label="Expiry date"><input type="date" value={f.expiryDate} onChange={set('expiryDate')} /></Field>
        </div>
        <button className="primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save medicine'}</button>
      </form>
    </div>
  );
}

function MedicineRow({ m, onDone, onError }) {
  const [panel, setPanel] = useState(null); // 'edit' | 'batch' | null
  const [editBatch, setEditBatch] = useState(null); // { id, quantity, expiryDate }

  const toggle = (name) => setPanel((p) => (p === name ? null : name));

  async function saveBatch() {
    if (editBatch.quantity === '' || Number(editBatch.quantity) < 0 || Number.isNaN(Number(editBatch.quantity))) {
      onError('Quantity must be 0 or more');
      return;
    }
    if (!editBatch.expiryDate) {
      onError('Expiry date is required');
      return;
    }
    try {
      await api.updateBatch(m.id, editBatch.id, {
        quantity: Number(editBatch.quantity),
        expiryDate: editBatch.expiryDate,
      });
      setEditBatch(null);
      onDone('Batch updated');
    } catch (err) {
      onError(err.message);
    }
  }

  return (
    <>
      <tr>
        <td>
          <b>{m.name}</b>
          <br />
          <span className="muted">{[m.manufacturer, m.category].filter(Boolean).join(' · ')}</span>{' '}
          {m.lowStock && <span className="badge expired">LOW STOCK</span>}
        </td>
        <td>{money(m.price)}</td>
        <td>{m.sellableQuantity} / {m.totalQuantity}</td>
        <td>
          {m.batches.length === 0 && <span className="muted">No batches</span>}
          {m.batches.map((b) =>
            editBatch && editBatch.id === b.id ? (
              <div className="row batch-edit" key={b.id}>
                <span>{b.batchNumber}</span>
                <input
                  type="number" min="0" aria-label={`Quantity for batch ${b.batchNumber}`}
                  value={editBatch.quantity}
                  onChange={(e) => setEditBatch({ ...editBatch, quantity: e.target.value })}
                />
                <input
                  type="date" aria-label={`Expiry for batch ${b.batchNumber}`}
                  value={editBatch.expiryDate}
                  onChange={(e) => setEditBatch({ ...editBatch, expiryDate: e.target.value })}
                />
                <button type="button" className="primary small" onClick={saveBatch}>Save</button>
                <button type="button" className="link" onClick={() => setEditBatch(null)}>Cancel</button>
              </div>
            ) : (
              <div key={b.id}>
                {b.batchNumber} · {b.quantity} pcs · {fmtDate(b.expiryDate)} <StatusBadge status={b.status} />{' '}
                <button
                  type="button" className="link" aria-label={`Edit batch ${b.batchNumber}`}
                  onClick={() => setEditBatch({ id: b.id, quantity: String(b.quantity), expiryDate: b.expiryDate })}
                >
                  edit
                </button>
              </div>
            )
          )}
        </td>
        <td>
          <button type="button" className="link" onClick={() => toggle('edit')}>Edit details</button>{' '}
          <button type="button" className="link" onClick={() => toggle('batch')}>+ Batch</button>
        </td>
      </tr>
      {panel && (
        <tr>
          <td colSpan="5" className="subpanel">
            {panel === 'edit' ? (
              <EditMedicine m={m} onDone={(t) => { setPanel(null); onDone(t); }} onError={onError} />
            ) : (
              <AddBatch m={m} onDone={(t) => { setPanel(null); onDone(t); }} onError={onError} />
            )}
          </td>
        </tr>
      )}
    </>
  );
}

function EditMedicine({ m, onDone, onError }) {
  const [f, setF] = useState({
    name: m.name, manufacturer: m.manufacturer ?? '', category: m.category ?? '',
    price: String(m.price), lowStockThreshold: String(m.lowStockThreshold),
  });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    try {
      await api.updateMedicine(m.id, {
        name: f.name.trim(),
        manufacturer: f.manufacturer.trim() || null,
        category: f.category.trim() || null,
        price: Number(f.price),
        lowStockThreshold: Number(f.lowStockThreshold),
      });
      onDone(`Updated ${f.name.trim()}`);
    } catch (err) {
      onError(err.message);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="grid">
        <Field label="Name"><input value={f.name} onChange={set('name')} required /></Field>
        <Field label="Manufacturer"><input value={f.manufacturer} onChange={set('manufacturer')} /></Field>
        <Field label="Category"><input value={f.category} onChange={set('category')} /></Field>
        <Field label="Price (₹)"><input type="number" step="0.01" min="0.01" value={f.price} onChange={set('price')} required /></Field>
        <Field label="Low-stock threshold"><input type="number" min="0" value={f.lowStockThreshold} onChange={set('lowStockThreshold')} required /></Field>
      </div>
      <button className="primary" type="submit">Save changes</button>
    </form>
  );
}

function AddBatch({ m, onDone, onError }) {
  const [f, setF] = useState({ batchNumber: '', quantity: '', expiryDate: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    try {
      await api.addBatch(m.id, {
        batchNumber: f.batchNumber.trim(),
        quantity: Number(f.quantity),
        expiryDate: f.expiryDate,
      });
      onDone(`Stock added to ${m.name}`);
    } catch (err) {
      onError(err.message);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="grid">
        <Field label="Batch number"><input value={f.batchNumber} onChange={set('batchNumber')} required /></Field>
        <Field label="Quantity"><input type="number" min="1" value={f.quantity} onChange={set('quantity')} required /></Field>
        <Field label="Expiry date"><input type="date" value={f.expiryDate} onChange={set('expiryDate')} required /></Field>
      </div>
      <button className="primary" type="submit">Add batch</button>
    </form>
  );
}
