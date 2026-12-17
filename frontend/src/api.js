// All calls go to /api/** on the same origin (Spring Boot serves this app; Vite proxies in dev).
// Authentication: HTTP Basic, kept only in sessionStorage (cleared when the tab closes or on logout).
const AUTH_KEY = 'pharmacy_auth';
const USER_KEY = 'pharmacy_user';

export const getAuth = () => sessionStorage.getItem(AUTH_KEY);
export const getUser = () => (getAuth() ? sessionStorage.getItem(USER_KEY) : null);

export function setAuth(username, password) {
  const token = btoa(unescape(encodeURIComponent(`${username}:${password}`)));
  sessionStorage.setItem(AUTH_KEY, token);
  sessionStorage.setItem(USER_KEY, username);
}

export function clearAuth() {
  sessionStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(USER_KEY);
}

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

function buildMessage(data, status) {
  if (data && data.errors && typeof data.errors === 'object') {
    const lines = Object.values(data.errors);
    if (lines.length) return lines.join('. ');
  }
  if (data && data.message) return data.message;
  return `Request failed (${status})`;
}

async function request(method, path, body) {
  const headers = { Accept: 'application/json' };
  const auth = getAuth();
  if (auth) headers.Authorization = `Basic ${auth}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the backend running on port 8080?');
  }

  if (res.status === 401) {
    clearAuth();
    onUnauthorized();
    throw new Error('Invalid username or password');
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  if (!res.ok) throw new Error(buildMessage(data, res.status));
  return data;
}

const qs = (params) => {
  const p = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, v);
  });
  const s = p.toString();
  return s ? `?${s}` : '';
};

export const api = {
  me: () => request('GET', '/api/admin/me'),
  listMedicines: (search) => request('GET', `/api/medicines${qs({ search })}`),
  createMedicine: (body) => request('POST', '/api/medicines', body),
  updateMedicine: (id, body) => request('PUT', `/api/medicines/${id}`, body),
  addBatch: (id, body) => request('POST', `/api/medicines/${id}/batches`, body),
  updateBatch: (id, batchId, body) => request('PUT', `/api/medicines/${id}/batches/${batchId}`, body),
  lowStock: () => request('GET', '/api/medicines/low-stock'),
  expiring: (days) => request('GET', `/api/medicines/expiring${qs({ days })}`),
  createSale: (body) => request('POST', '/api/sales', body),
  dailySales: (date) => request('GET', `/api/reports/daily-sales${qs({ date })}`),
};
