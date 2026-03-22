'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { apiPost } from '@/lib/api';
import { setUserToken } from '@/lib/auth';

type Mode = 'login' | 'register';

export function AuthForm({ mode, next = '/' }: { mode: Mode; next?: string }) {
  const router = useRouter();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const res =
        mode === 'register'
          ? await apiPost<{ token: string }>('/api/auth/register', { name, phone, password })
          : await apiPost<{ token: string }>('/api/auth/login', { phone, password });
      setUserToken(res.token);
      window.dispatchEvent(new Event('afarid-auth'));
      router.push(next);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-xl border border-white/10 bg-afarid-card p-8">
      {mode === 'register' && (
        <div>
          <label className="text-sm text-afarid-muted">Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-white focus:border-afarid-accent/50 focus:outline-none"
          />
        </div>
      )}
      <div>
        <label className="text-sm text-afarid-muted">Phone</label>
        <input
          required
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+998 …"
          className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-white focus:border-afarid-accent/50 focus:outline-none"
        />
      </div>
      <div>
        <label className="text-sm text-afarid-muted">Password</label>
        <input
          required
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={mode === 'register' ? 6 : undefined}
          className="mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-4 py-3 text-white focus:border-afarid-accent/50 focus:outline-none"
        />
      </div>
      {err && <p className="text-sm text-red-400">{err}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-afarid-accent py-3 text-sm font-semibold text-black hover:bg-afarid-accent/90 disabled:opacity-50"
      >
        {loading ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Sign up'}
      </button>
      <p className="text-center text-sm text-afarid-muted">
        {mode === 'login' ? (
          <>
            No account?{' '}
            <Link href="/register" className="text-afarid-accent hover:underline">
              Sign up
            </Link>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <Link href="/login" className="text-afarid-accent hover:underline">
              Log in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
