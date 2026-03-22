import { Hero3D } from '@/components/Hero3D';
import { ProductCard } from '@/components/ProductCard';
import { SearchBar } from '@/components/SearchBar';
import { apiGet } from '@/lib/api';
import type { Product } from '@/lib/types';
import { HomeClient } from './HomeClient';

async function getProducts(): Promise<Product[]> {
  try {
    const list = await apiGet<Product[]>('/api/products');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const products = await getProducts();

  return (
    <div className="space-y-12">
      <section>
        <Hero3D />
      </section>

      <section className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
              New arrivals
            </h1>
            <p className="mt-2 text-sm text-afarid-muted">
              {products.length} pieces — live from our API.
            </p>
          </div>
        </div>

        <HomeClient initialProducts={products} />
      </section>
    </div>
  );
}
