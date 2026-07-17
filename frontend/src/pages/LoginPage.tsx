import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../features/auth/useAuth';
import { LoginFormValues, loginSchema } from '../schemas/auth';

type RedirectState = {
  from?: {
    pathname?: string;
    search?: string;
  };
};

function getRedirectPath(state: unknown): string {
  const redirectState = state as RedirectState | null;
  const pathname = redirectState?.from?.pathname;
  const search = redirectState?.from?.search ?? '';
  return pathname ? `${pathname}${search}` : '/dashboard';
}

export function LoginPage(): React.JSX.Element {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [apiError, setApiError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(values: LoginFormValues): Promise<void> {
    setApiError(null);
    try {
      await auth.login(values);
      void navigate(getRedirectPath(location.state), { replace: true });
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Login failed');
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div>
          <h1>Log in to TeamBoard</h1>
          <p>Continue managing your projects and tasks.</p>
        </div>
        <form className="stack" onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
          {apiError ? <Alert tone="error">{apiError}</Alert> : null}
          <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
          <Input
            label="Password"
            type="password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Button disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Logging in...' : 'Log in'}
          </Button>
        </form>
        <p>
          New to TeamBoard? <Link to="/signup">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
