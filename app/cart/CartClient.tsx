'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiPost } from '@/lib/api';
import { getUserToken } from '@/lib/auth';
import {
  cartTotal,
  getCart,
  removeLine,
  updateQty,
  type CartLine,
} from '@/lib/cart';

export function CartClient() {
  const router = useRouter();
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const token = typeof window !== 'undefined' ? getUserToken() : null;

  useEffect(() => {
    setLines(getCart());
    const sync = () => setLines(getCart());
    window.addEventListener('afarid-cart', sync);
    return () => window.removeEventListener('afarid-cart', sync);
  }, []);

  const total = cartTotal(lines);

  async function checkout() {
    setErr(null);
    const t = getUserToken();
    if (!t) {
      router.push('/login?next=/cart');
      return;
    }
    if (lines.length === 0) return;
    setLoading(true);
    try {
      await apiPost(
        '/api/orders',
        {
          items: lines.map((l) => ({
            productId: l.productId,
            quantity: l.quantity,
            color: l.color,
            size: l.size,
          })),
        },
        t
      );
      localStorage.removeItem('afarid_cart');
      window.dispatchEvent(new Event('afarid-cart'));
      router.push('/checkout/success');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Checkout failed');
    } finally {
      setLoading(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="rounded-xl border border-white/10 bg-afarid-card p-10 text-center">
        <p className="text-afarid-muted">Your cart is empty.</p>
        <Link href="/" className="mt-4 inline-block text-afarid-accent hover:underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {lines.map((line) => (
          <div
            key={`${line.productId}-${line.color}-${line.size}`}
            className="flex gap-4 rounded-xl border border-white/10 bg-afarid-card p-4"
          >
            <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-lg">
              <Image src={line.image} alt="" fill unoptimized className="object-cover" sizes="96px" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-white">{line.name}</p>
              <p className="text-sm text-afarid-muted">
                {line.color} · {line.size}
              </p>
              <p className="mt-1 text-afarid-accent">
                {new Intl.NumberFormat('uz-UZ').format(line.price)} UZS × {line.quantity}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <input
                  type="number"
                  min={1}
                  value={line.quantity}
                  onChange={(e) => {
                    const n = Math.max(1, Number(e.target.value) || 1);
                    updateQty(line.productId, line.color, line.size, n);
                    setLines(getCart());
                  }}
                  className="w-16 rounded border border-white/20 bg-white/5 px-2 py-1 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    removeLine(line.productId, line.color, line.size);
                    setLines(getCart());
                  }}
                  className="text-sm text-red-400 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="h-fit rounded-xl border border-white/10 bg-afarid-card p-6">
        <p className="text-sm text-afarid-muted">Total</p>
        <p className="mt-1 text-2xl font-semibold text-white">
          {new Intl.NumberFormat('uz-UZ').format(total)} UZS
        </p>
        {!token && (
          <p className="mt-4 text-sm text-afarid-muted">
            <Link href="/login?next=/cart" className="text-afarid-accent underline">
              Log in
            </Link>{' '}
            to place your order.
          </p>
        )}
        {err && <p className="mt-4 text-sm text-red-400">{err}</p>}
        <button
          type="button"
          disabled={loading}
          onClick={checkout}
          className="mt-6 w-full rounded-full bg-afarid-accent py-3 text-sm font-semibold text-black transition hover:bg-afarid-accent/90 disabled:opacity-50"
        >
          {loading ? 'Placing order…' : 'Checkout'}
        </button>
      </div>
    </div>
  );
}
