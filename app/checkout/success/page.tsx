import Link from 'next/link';

export default function CheckoutSuccessPage() {
  return (
    <div className="mx-auto max-w-lg space-y-6 text-center">
      <h1 className="font-display text-3xl font-semibold text-afarid-accent">Thank you</h1>
      <p className="text-afarid-muted">
        Your order was received. We will contact you soon on the phone number linked to your account.
      </p>
      <Link href="/" className="inline-block rounded-full border border-white/15 px-6 py-2 text-sm hover:border-afarid-accent/40">
        Back to shop
      </Link>
    </div>
  );
}
