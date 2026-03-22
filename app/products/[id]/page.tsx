import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiGet } from '@/lib/api';
import type { Product } from '@/lib/types';
import { ProductDetailClient } from './ProductDetailClient';

type Props = { params: { id: string } };

export default async function ProductPage({ params }: Props) {
  const { id } = params;
  let product: Product;
  try {
    product = await apiGet<Product>(`/api/products/${id}`);
  } catch {
    notFound();
  }

  const gallery = [product.image, ...(product.images || [])].filter(
    (v, i, a) => v && a.indexOf(v) === i
  );

  return (
    <div className="space-y-8">
      <Link href="/" className="inline-block text-sm text-afarid-muted hover:text-afarid-accent">
        ← Back to shop
      </Link>
      <ProductDetailClient product={product} gallery={gallery} />
    </div>
  );
}
