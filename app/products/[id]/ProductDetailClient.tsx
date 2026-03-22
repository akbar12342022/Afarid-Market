'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { addToCart } from '@/lib/cart';
import { getUserToken } from '@/lib/auth';
import type { Product } from '@/lib/types';

export function ProductDetailClient({
  product,
  gallery,
}: {
  product: Product;
  gallery: string[];
}) {
  const router = useRouter();
  const [active, setActive] = useState(0);
  const mainSrc = gallery[active] || product.image;
  const colors = product.colors?.length ? product.colors : ['Default'];
  const sizes = product.sizes?.length ? product.sizes : ['One size'];
  const [color, setColor] = useState(colors[0]);
  const [size, setSize] = useState(sizes[0]);
  const [qty, setQty] = useState(1);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    setLoggedIn(!!getUserToken());
  }, []);

  const canAdd = product.stock > 0 && qty <= product.stock;

  function handleAdd() {
    if (!canAdd) return;
    addToCart(product, qty, color, size);
    router.push('/cart');
  }

  function handleAddStay() {
    if (!canAdd) return;
    addToCart(product, qty, color, size);
  }

  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-black/30">
          <Image
            src={mainSrc}
            alt={product.name}
            fill
            unoptimized
            className="object-cover"
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
        {gallery.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {gallery.map((src, i) => (
              <button
                key={src + i}
                type="button"
                onClick={() => setActive(i)}
                className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  active === i ? 'border-afarid-accent' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <Image src={src} alt="" fill unoptimized className="object-cover" sizes="64px" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-semibold md:text-4xl">{product.name}</h1>
          <p className="mt-3 text-2xl text-afarid-accent">
            {new Intl.NumberFormat('uz-UZ').format(product.price)} UZS
          </p>
          <p className="mt-4 text-sm text-afarid-muted">
            In stock: <span className="text-white">{product.stock}</span>
          </p>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-white/90">Color</p>
          <div className="flex flex-wrap gap-2">
            {colors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`rounded-full border px-4 py-2 text-sm transition ${
                  color === c
                    ? 'border-afarid-accent bg-afarid-accent/15 text-afarid-accent'
                    : 'border-white/20 hover:border-white/40'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-white/90">Size</p>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                className={`rounded-lg border px-4 py-2 text-sm transition ${
                  size === s
                    ? 'border-afarid-accent bg-afarid-accent/15 text-afarid-accent'
                    : 'border-white/20 hover:border-white/40'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <label className="text-sm text-afarid-muted">Qty</label>
          <input
            type="number"
            min={1}
            max={product.stock}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))}
            className="w-20 rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-center text-white"
          />
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!canAdd}
            onClick={handleAdd}
            className="rounded-full bg-afarid-accent px-8 py-3 text-sm font-semibold text-black transition hover:bg-afarid-accent/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Add & go to cart
          </button>
          <button
            type="button"
            disabled={!canAdd}
            onClick={handleAddStay}
            className="rounded-full border border-white/25 px-6 py-3 text-sm font-medium hover:border-afarid-accent/50 disabled:opacity-40"
          >
            Add to cart
          </button>
        </div>

        {!loggedIn && (
          <p className="text-xs text-afarid-muted">
            You will need to{' '}
            <a href="/login" className="text-afarid-accent underline">
              log in
            </a>{' '}
            to complete checkout.
          </p>
        )}
      </div>
    </div>
  );
}
