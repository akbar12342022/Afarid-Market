import { AuthForm } from '../login/AuthForm';

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md space-y-8">
      <h1 className="font-display text-3xl font-semibold">Create account</h1>
      <AuthForm mode="register" />
    </div>
  );
}
