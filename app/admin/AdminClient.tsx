'use client';

import { useCallback, useEffect, useState } from 'react';
import { apiDelete, apiGet, apiGetAuth, apiPost } from '@/lib/api';
import { clearAdminToken, getAdminToken, setAdminToken } from '@/lib/auth';
import type { Order, Product } from '@/lib/types';

export function AdminClient() {
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginErr, setLoginErr] = useState<string | null>(null);
  const [tab, setTab] = useState<'products' | 'orders'>('products');

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadErr, setLoadErr] = useState<string | null>(null);

  const [newP, setNewP] = useState({
    name: '',
    price: '',
    image: '',
    colors: '',
    sizes: '',
    stock: '',
  });

  useEffect(() => {
    setToken(getAdminToken());
  }, []);

  const loadData = useCallback(async () => {
    const t = getAdminToken();
    if (!t) return;
    setLoadErr(null);
    try {
      const [p, o] = await Promise.all([
        apiGet<Product[]>('/api/products'),
        apiGetAuth<Order[]>('/api/orders', t),
      ]);
      setProducts(p);
      setOrders(o);
    } catch (e) {
      setLoadErr(e instanceof Error ? e.message : 'Failed to load');
      if ((e as Error).message?.includes('401') || (e as Error).message?.includes('403')) {
        clearAdminToken();
        setToken(null);
      }
    }
  }, []);

  useEffect(() => {
    if (token) loadData();
  }, [token, loadData]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr(null);
    try {
      const res = await apiPost<{ token: string }>('/api/auth/admin-login', { username, password });
      setAdminToken(res.token);
      setToken(res.token);
      setPassword('');
    } catch (e) {
      setLoginErr(e instanceof Error ? e.message : 'Login failed');
    }
  }

  function logout() {
    clearAdminToken();
    setToken(null);
  }

  async function addProduct(e: React.FormEvent) {
    e.preventDefault();
    const t = getAdminToken();
    if (!t) return;
    try {
      await apiPost(
        '/api/products',
        {
          name: newP.name,
          price: Number(newP.price),
          image: newP.image,
          colors: newP.colors.split(',').map((s) => s.trim()).filter(Boolean),
          sizes: newP.sizes.split(',').map((s) => s.trim()).filter(Boolean),
          stock: Number(newP.stock) || 0,
        },
        t
      );
      setNewP({ name: '', price: '', image: '', colors: '', sizes: '', stock: '' });
      await loadData();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Error');
    }
  }

  async function delProduct(id: string) {
    if (!confirm('Delete this product?')) return;
    const t = getAdminToken();
    if (!t) return;
    try {
      await apiDelete(`/api/products/${id}`, t);
      await loadData();
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Error');
    }
  }

  if (!token) {
    return (
      <div className="mx-auto max-w-md space-y-6">
        <h1 className="font-display text-3xl font-semibold">Admin</h1>
        <form onSubmit={login} className="space-y-4 rounded-xl border border-white/10 bg-afarid-card p-8">
          <div>
            <label className="text-sm text-afarid-muted">Username</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-white"
              autoComplete="username"
            />
          </div>
          <div>
            <label className="text-sm text-afarid-muted">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-white"
              autoComplete="current-password"
            />
          </div>
          {loginErr && <p className="text-sm text-red-400">{loginErr}</p>}
          <button
            type="submit"
            className="w-full rounded-full bg-afarid-accent py-3 text-sm font-semibold text-black"
          >
            Sign in
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold">Admin</h1>
        <button
          type="button"
          onClick={logout}
          className="rounded-full border border-white/20 px-4 py-2 text-sm hover:border-afarid-accent/50"
        >
          Log out
        </button>
      </div>

      <div className="flex gap-2 border-b border-white/10">
        {(['products', 'orders'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`border-b-2 px-4 py-2 text-sm capitalize ${
              tab === t ? 'border-afarid-accent text-afarid-accent' : 'border-transparent text-afarid-muted'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {loadErr && <p className="text-sm text-red-400">{loadErr}</p>}

      {tab === 'products' && (
        <div className="grid gap-10 lg:grid-cols-2">
          <form onSubmit={addProduct} className="space-y-3 rounded-xl border border-white/10 bg-afarid-card p-6">
            <h2 className="font-medium text-white">Add product</h2>
            <input
              required
              placeholder="Name"
              value={newP.name}
              onChange={(e) => setNewP({ ...newP, name: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm"
            />
            <input
              required
              type="number"
              placeholder="Price (UZS)"
              value={newP.price}
              onChange={(e) => setNewP({ ...newP, price: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Image URL"
              value={newP.image}
              onChange={(e) => setNewP({ ...newP, image: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm"
            />
            <input
              placeholder="Colors (comma-separated)"
              value={newP.colors}
              onChange={(e) => setNewP({ ...newP, colors: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm"
            />
            <input
              placeholder="Sizes (comma-separated)"
              value={newP.sizes}
              onChange={(e) => setNewP({ ...newP, sizes: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Stock"
              value={newP.stock}
              onChange={(e) => setNewP({ ...newP, stock: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-full bg-afarid-accent px-6 py-2 text-sm font-semibold text-black">
              Save to database
            </button>
          </form>

          <div className="space-y-3">
            <h2 className="font-medium text-white">Catalog ({products.length})</h2>
            <ul className="max-h-[480px] space-y-2 overflow-y-auto rounded-xl border border-white/10 p-4">
              {products.map((p) => (
                <li key={p._id} className="flex items-center justify-between gap-2 border-b border-white/5 py-2 text-sm">
                  <span className="truncate">{p.name}</span>
                  <button
                    type="button"
                    onClick={() => delProduct(p._id)}
                    className="shrink-0 text-red-400 hover:underline"
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="text-afarid-muted">No orders yet.</p>
          ) : (
            <ul className="space-y-4">
              {orders.map((o) => (
                <li key={o._id} className="rounded-xl border border-white/10 bg-afarid-card p-4 text-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="font-mono text-xs text-afarid-muted">{o._id}</span>
                    <span className="text-afarid-accent">{new Intl.NumberFormat('uz-UZ').format(o.total)} UZS</span>
                  </div>
                  <p className="mt-2 text-afarid-muted">
                    {o.customerName} · {o.customerPhone}
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-white/80">
                    {o.products.map((l, i) => (
                      <li key={i}>
                        {l.name} × {l.quantity} ({l.color}/{l.size})
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-afarid-muted">
                    {new Date(o.createdAt).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
