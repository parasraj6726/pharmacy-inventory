import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import App from './App';

const TODAY = '2026-12-17';
const AUTH = `Basic ${btoa('admin:admin123')}`;

const batch = (id, medicineId, medicineName, batchNumber, quantity, expiryDate, status, daysToExpiry) =>
  ({ id, medicineId, medicineName, batchNumber, quantity, expiryDate, status, daysToExpiry });

// Mirrors the JSON shapes produced by the Spring Boot DTO records.
function makeBackend() {
  const meds = [
    { id: 1, name: 'Paracetamol 500mg', manufacturer: 'Cipla', category: 'Analgesic', price: 2.5,
      lowStockThreshold: 50, totalQuantity: 160, sellableQuantity: 120, lowStock: false,
      batches: [
        batch(1, 1, 'Paracetamol 500mg', 'PCM-A101', 120, '2027-10-13', 'OK', 300),
        batch(2, 1, 'Paracetamol 500mg', 'PCM-OLD7', 40, '2026-12-07', 'EXPIRED', -10),
      ] },
    { id: 2, name: 'Amoxicillin 250mg', manufacturer: 'Sun Pharma', category: 'Antibiotic', price: 8,
      lowStockThreshold: 20, totalQuantity: 8, sellableQuantity: 8, lowStock: true,
      batches: [batch(3, 2, 'Amoxicillin 250mg', 'AMX-B220', 8, '2027-01-06', 'EXPIRING_SOON', 20)] },
    { id: 5, name: 'Cough Syrup 100ml', manufacturer: 'Himalaya', category: 'Cough & Cold', price: 95,
      lowStockThreshold: 10, totalQuantity: 25, sellableQuantity: 0, lowStock: true,
      batches: [batch(6, 5, 'Cough Syrup 100ml', 'CSY-E500', 25, '2026-12-12', 'EXPIRED', -5)] },
  ];
  const expiring = [
    batch(2, 1, 'Paracetamol 500mg', 'PCM-OLD7', 40, '2026-12-07', 'EXPIRED', -10),
    batch(3, 2, 'Amoxicillin 250mg', 'AMX-B220', 8, '2027-01-06', 'EXPIRING_SOON', 20),
  ];
  const calls = [];
  const json = (status, body) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

  const fetchMock = vi.fn(async (url, opts = {}) => {
    const method = opts.method || 'GET';
    const body = opts.body ? JSON.parse(opts.body) : undefined;
    calls.push({ url, method, body });
    if ((opts.headers || {}).Authorization !== AUTH) return json(401, { status: 401 });
    const u = new URL(url, 'http://localhost');
    const p = u.pathname;
    if (p === '/api/admin/me') return json(200, { username: 'admin', authenticated: true });
    if (p === '/api/medicines' && method === 'GET') {
      const s = (u.searchParams.get('search') || '').toLowerCase();
      return json(200, meds.filter((m) => !s || m.name.toLowerCase().includes(s)));
    }
    if (p === '/api/medicines' && method === 'POST') {
      const m = { id: 99, name: body.name, manufacturer: body.manufacturer, category: body.category, price: body.price,
        lowStockThreshold: body.lowStockThreshold ?? 10, totalQuantity: body.batch?.quantity ?? 0,
        sellableQuantity: body.batch?.quantity ?? 0, lowStock: false, batches: [] };
      meds.push(m);
      return json(201, m);
    }
    if (p === '/api/medicines/low-stock') return json(200, meds.filter((m) => m.lowStock));
    if (p === '/api/medicines/expiring') return json(200, expiring);
    if (/^\/api\/medicines\/\d+\/batches\/\d+$/.test(p) && method === 'PUT') return json(200, meds[1]);
    if (p === '/api/sales' && method === 'POST') {
      if (body.items.some((i) => i.medicineId === 5)) {
        return json(422, { status: 422, message: 'Sale blocked: all stock of Cough Syrup 100ml is expired (25 units). Expired medicines cannot be sold.' });
      }
      return json(201, { id: 1, saleDate: `${TODAY}T10:30:15.123`, customerName: body.customerName || 'Walk-in',
        totalAmount: 12.5,
        items: [{ medicineId: 1, medicineName: 'Paracetamol 500mg', batchNumber: 'PCM-A101', quantity: 5, unitPrice: 2.5, subtotal: 12.5 }] });
    }
    if (p === '/api/reports/daily-sales') {
      return json(200, { date: u.searchParams.get('date') || TODAY, totalTransactions: 1, totalItemsSold: 5, totalRevenue: 12.5,
        byMedicine: [{ medicineName: 'Paracetamol 500mg', quantitySold: 5, revenue: 12.5 }],
        sales: [{ id: 1, saleDate: `${TODAY}T10:30:15`, customerName: 'Ravi', totalAmount: 12.5,
          items: [{ medicineId: 1, medicineName: 'Paracetamol 500mg', batchNumber: 'PCM-A101', quantity: 5, unitPrice: 2.5, subtotal: 12.5 }] }] });
    }
    return json(404, { message: 'not found' });
  });
  return { fetchMock, calls };
}

let backend;
beforeEach(() => {
  sessionStorage.clear();
  backend = makeBackend();
  vi.stubGlobal('fetch', backend.fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

async function login(user, password = 'admin123') {
  render(<App />);
  await user.type(screen.getByLabelText('Username'), 'admin');
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Login' }));
}
const goTo = (user, name) => user.click(screen.getByRole('button', { name }));

test('wrong password shows an error and stays on the login page', async () => {
  const user = userEvent.setup();
  await login(user, 'wrong');
  expect(await screen.findByRole('alert')).toHaveTextContent('Invalid username or password');
  expect(screen.getByRole('button', { name: 'Login' })).toBeInTheDocument();
  expect(sessionStorage.getItem('pharmacy_auth')).toBeNull();
});

test('login shows the dashboard with alerts', async () => {
  const user = userEvent.setup();
  await login(user);
  expect(await screen.findByText('Low-stock alerts')).toBeInTheDocument();
  expect(await screen.findByText('AMX-B220')).toBeInTheDocument();
  expect(screen.getByText('EXPIRED')).toBeInTheDocument();
  expect(screen.getByText('EXPIRING SOON')).toBeInTheDocument();
});

test('adding a medicine with a first batch sends the right payload', async () => {
  const user = userEvent.setup();
  await login(user);
  await goTo(user, 'Medicines');
  await screen.findByText('Paracetamol 500mg');
  await user.type(screen.getByLabelText('Name *'), 'Dolo 650');
  await user.type(screen.getByLabelText('Price (₹) *'), '12.5');
  await user.type(screen.getByLabelText('Batch number'), 'DOL-1');
  await user.type(screen.getByLabelText('Quantity'), '10');
  fireEvent.change(screen.getByLabelText('Expiry date'), { target: { value: '2028-01-31' } });
  await user.click(screen.getByRole('button', { name: 'Save medicine' }));

  expect(await screen.findByText('Added Dolo 650')).toBeInTheDocument();
  const post = backend.calls.find((c) => c.method === 'POST' && c.url === '/api/medicines');
  expect(post.body).toMatchObject({
    name: 'Dolo 650', price: 12.5, lowStockThreshold: 10,
    batch: { batchNumber: 'DOL-1', quantity: 10, expiryDate: '2028-01-31' },
  });
});

test('editing a batch sends PUT to the right batch', async () => {
  const user = userEvent.setup();
  await login(user);
  await goTo(user, 'Medicines');
  await user.click(await screen.findByRole('button', { name: 'Edit batch AMX-B220' }));
  const qty = screen.getByLabelText('Quantity for batch AMX-B220');
  await user.clear(qty);
  await user.type(qty, '12');
  await user.click(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('Batch updated')).toBeInTheDocument();
  const put = backend.calls.find((c) => c.method === 'PUT');
  expect(put.url).toBe('/api/medicines/2/batches/3');
  expect(put.body).toEqual({ quantity: 12, expiryDate: '2027-01-06' });
});

test('a sale shows a receipt; an expired-only medicine is blocked with the server message', async () => {
  const user = userEvent.setup();
  await login(user);
  await goTo(user, 'New Sale');
  await screen.findByRole('option', { name: /Paracetamol 500mg/ });

  await user.selectOptions(screen.getByLabelText('Medicine 1'), '1');
  await user.type(screen.getByLabelText('Quantity 1'), '5');
  await user.click(screen.getByRole('button', { name: 'Complete sale' }));
  expect(await screen.findByText('Sale #1 recorded', { exact: false })).toBeInTheDocument();
  expect(screen.getByText('Total: ₹12.50')).toBeInTheDocument();
  const sale = backend.calls.find((c) => c.method === 'POST' && c.url === '/api/sales');
  expect(sale.body).toEqual({ customerName: null, items: [{ medicineId: 1, quantity: 5 }] });

  await user.selectOptions(screen.getByLabelText('Medicine 1'), '5');
  await user.type(screen.getByLabelText('Quantity 1'), '1');
  await user.click(screen.getByRole('button', { name: 'Complete sale' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Sale blocked: all stock of Cough Syrup 100ml is expired');
});

test('selling with nothing selected is rejected in the UI', async () => {
  const user = userEvent.setup();
  await login(user);
  await goTo(user, 'New Sale');
  await user.click(screen.getByRole('button', { name: 'Complete sale' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Select at least one medicine');
  expect(backend.calls.some((c) => c.url === '/api/sales')).toBe(false);
});

test('daily report shows totals', async () => {
  const user = userEvent.setup();
  await login(user);
  await goTo(user, 'Daily Report');
  expect(await screen.findByText('Showing 17 Dec 2026')).toBeInTheDocument();
  expect(screen.getByText('Items sold')).toBeInTheDocument();
  expect(screen.getAllByText('₹12.50').length).toBeGreaterThan(0);
  expect(screen.getByText('10:30')).toBeInTheDocument();
});

test('logout returns to the login page and clears credentials', async () => {
  const user = userEvent.setup();
  await login(user);
  await screen.findByText('Low-stock alerts');
  await goTo(user, 'Logout');
  expect(screen.getByRole('heading', { name: /Admin Login/ })).toBeInTheDocument();
  expect(sessionStorage.getItem('pharmacy_auth')).toBeNull();
});
