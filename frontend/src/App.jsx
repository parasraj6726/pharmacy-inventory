import { useEffect, useState } from 'react';
import { clearAuth, getUser, setUnauthorizedHandler } from './api';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Medicines from './pages/Medicines';
import Sales from './pages/Sales';
import Reports from './pages/Reports';

const TABS = [
  ['dashboard', 'Dashboard'],
  ['medicines', 'Medicines'],
  ['sales', 'New Sale'],
  ['reports', 'Daily Report'],
];

export default function App() {
  const [user, setUser] = useState(getUser());
  const [tab, setTab] = useState('dashboard');

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
  }, []);

  if (!user) return <Login onLoggedIn={setUser} />;

  const logout = () => {
    clearAuth();
    setUser(null);
    setTab('dashboard');
  };

  return (
    <>
      <nav>
        <span className="brand">💊 Pharmacy Inventory</span>
        {TABS.map(([key, label]) => (
          <button key={key} type="button" className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
        <span className="spacer" />
        <span className="who">{user}</span>
        <button type="button" className="outline" onClick={logout}>Logout</button>
      </nav>
      <main>
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'medicines' && <Medicines />}
        {tab === 'sales' && <Sales />}
        {tab === 'reports' && <Reports />}
      </main>
    </>
  );
}
