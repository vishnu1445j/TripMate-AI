import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { PasswordField, TextField } from '@/components/ui/Field';
import { AuthPage } from './AuthPage';
import { showServerError } from '@/lib/formErrors';
import { loginSchema } from './schemas';
import { useLogin } from './session';

export function LoginPage() {
  const login = useLogin();
  const { state, search } = useLocation();
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const { errors } = formState;

  const submit = handleSubmit((values) =>
    login.mutateAsync(values).then(undefined, (error) => showServerError(error, ['email', 'password'], setError))
  );

  return (
    <AuthPage
      title="Log in"
      intro="Open your trips and add what you spent."
      other={{ question: 'New to TripMate?', label: 'Create an account', to: '/signup' }}
    >
      {state?.expired && <Notice>Your session has expired. Please log in again.</Notice>}
      <form onSubmit={submit} noValidate className="grid gap-5">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          error={errors.email?.message}
          {...register('email')}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Link
          to={`/forgot-password${search}`}
          className="-my-2.5 inline-block justify-self-start py-2.5 font-semibold text-primary underline underline-offset-4 hover:text-primary-strong"
        >
          Forgot password?
        </Link>
        {errors.root && <Notice tone="danger">{errors.root.message}</Notice>}
        <Button type="submit" loading={formState.isSubmitting}>Log in</Button>
      </form>
    </AuthPage>
  );
}
