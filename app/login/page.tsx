import { AuthForm } from './AuthForm';

export default function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string };
}) {
  return (
    <div className="mx-auto max-w-md space-y-8">
      <h1 className="font-display text-3xl font-semibold">Log in</h1>
      <AuthForm mode="login" next={searchParams?.next || '/'} />
    </div>
  );
}
