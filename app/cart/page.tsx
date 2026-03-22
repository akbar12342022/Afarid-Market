import { CartClient } from './CartClient';

export default function CartPage() {
  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-semibold">Your cart</h1>
      <CartClient />
    </div>
  );
}
