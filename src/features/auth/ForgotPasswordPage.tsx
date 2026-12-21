import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { showServerError } from '@/lib/formErrors';
import { AuthPage } from './AuthPage';
import { forgotSchema } from './schemas';
import { useForgotPassword } from './session';

export function ForgotPasswordPage() {
  const forgot = useForgotPassword();
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
  });
  const { errors } = formState;
  const submit = handleSubmit((values) =>
    forgot.mutateAsync(values).then(undefined, (error) => showServerError(error, ['email'], setError))
  );

  return (
    <AuthPage
      title="Forgot password"
      intro="We email you a link to choose a new one."
      other={{ question: 'Remember it again?', label: 'Log in', to: '/login' }}
    >
      <form onSubmit={submit} noValidate className="grid gap-5">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          spellCheck={false}
          error={errors.email?.message}
          {...register('email')}
        />
        {errors.root && <Notice tone="danger">{errors.root.message}</Notice>}
        {forgot.isSuccess && (
          <Notice>
            If {forgot.variables.email} has an account, the link is on its way. It works for 30 minutes. Check your spam
            folder too.
          </Notice>
        )}
        <Button type="submit" loading={formState.isSubmitting}>
          {forgot.isSuccess ? 'Send it again' : 'Send the link'}
        </Button>
      </form>
    </AuthPage>
  );
}
