import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Notice } from '@/components/ui/Notice';
import { PasswordField, TextField } from '@/components/ui/Field';
import { AuthPage } from './AuthPage';
import { showServerError } from '@/lib/formErrors';
import { signupSchema } from './schemas';
import { useSignup } from './session';

export function SignupPage() {
  const signup = useSignup();
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: '', email: '', password: '' },
  });
  const { errors } = formState;

  const submit = handleSubmit((values) =>
    signup.mutateAsync(values).then(undefined, (error) => showServerError(error, ['name', 'email', 'password'], setError))
  );

  return (
    <AuthPage
      title="Create an account"
      intro="Plan a trip, set a budget and track every rupee."
      other={{ question: 'Already have an account?', label: 'Log in', to: '/login' }}
    >
      <form onSubmit={submit} noValidate className="grid gap-5">
        <TextField label="Your name" autoComplete="name" error={errors.name?.message} {...register('name')} />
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
          autoComplete="new-password"
          hint="At least 8 characters."
          error={errors.password?.message}
          {...register('password')}
        />
        {errors.root && <Notice tone="danger">{errors.root.message}</Notice>}
        <Button type="submit" loading={formState.isSubmitting}>Create account</Button>
      </form>
    </AuthPage>
  );
}
