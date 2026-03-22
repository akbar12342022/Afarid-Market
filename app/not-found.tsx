import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="font-display text-2xl font-semibold">Not found</h1>
      <Link href="/" className="mt-6 inline-block text-afarid-accent hover:underline">
        Back home
      </Link>
    </div>
  );
}
