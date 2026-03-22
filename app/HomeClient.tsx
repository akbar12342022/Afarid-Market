'use client';

import { useMemo, useState } from 'react';
import { ProductCard } from '@/components/ProductCard';
import { SearchBar } from '@/components/SearchBar';
import type { Product } from '@/lib/types';

export function HomeClient({ initialProducts }: { initialProducts: Product[] }) {
  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return initialProducts;
    return initialProducts.filter((p) => {
      const name = p.name.toLowerCase();
      const colors = (p.colors || []).join(' ').toLowerCase();
      return name.includes(s) || colors.includes(s);
    });
  }, [initialProducts, q]);

  return (
    <div className="space-y-6">
      <SearchBar value={q} onChange={setQ} />
      {filtered.length === 0 ? (
        <p className="text-center text-afarid-muted">No products match your search.</p>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => (
            <li key={p._id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
