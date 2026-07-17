import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../features/auth/useAuth';
import { SignupFormValues, signupSchema } from '../schemas/auth';

export function SignupPage(): React.JSX.Element {
  const auth = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(values: SignupFormValues): Promise<void> {
    setApiError(null);
    try {
      await auth.signup({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      void navigate('/dashboard', { replace: true });
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Signup failed');
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div>
          <h1>Create your TeamBoard account</h1>
          <p>Use a strong password with uppercase, lowercase, number and symbol.</p>
        </div>
        <form className="stack" onSubmit={(event) => void handleSubmit(onSubmit)(event)}>
          {apiError ? <Alert tone="error">{apiError}</Alert> : null}
          <Input label="Name" error={errors.name?.message} {...register('name')} />
          <Input label="Email" type="email" error={errors.email?.message} {...register('email')} />
          <Input
            label="Password"
            type="password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Input
            label="Confirm password"
            type="password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <Button disabled={isSubmitting} type="submit">
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </Button>
        </form>
        <p>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
}
