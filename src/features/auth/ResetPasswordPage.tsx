import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, ButtonLink } from '@/components/ui/Button';
import { PasswordField } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { ApiError } from '@/lib/api';
import { showServerError } from '@/lib/formErrors';
import { AuthPage } from './AuthPage';
import { HOME } from './redirect';
import { resetSchema } from './schemas';
import { useResetPassword } from './session';

/** Opened from the email. The secret part of the link is after "#". */
export function ResetPasswordPage() {
  const token = useLocation().hash.slice(1);
  const navigate = useNavigate();
  const reset = useResetPassword();
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '' },
  });
  const { errors } = formState;
  const badLink = !token || (reset.error instanceof ApiError && Boolean(reset.error.fieldErrors.token));

  const submit = handleSubmit(({ password }) =>
    reset.mutateAsync({ token, password }).then(
      () => navigate(HOME, { replace: true }),
      (error) => showServerError(error, ['password'], setError)
    )
  );

  return (
    <AuthPage
      title="New password"
      intro="Choose a new password. Then you are logged in here and signed out everywhere else."
      other={{ question: 'Remember the old one?', label: 'Log in', to: '/login' }}
    >
      {badLink ? (
        <>
          <Notice tone="danger">This link is incomplete, too old or was already used.</Notice>
          <ButtonLink to="/forgot-password">Send a new link</ButtonLink>
        </>
      ) : (
        <form onSubmit={submit} noValidate className="grid gap-5">
          <PasswordField
            label="New password"
            autoComplete="new-password"
            hint="At least 8 characters."
            error={errors.password?.message}
            {...register('password')}
          />
          {errors.root && <Notice tone="danger">{errors.root.message}</Notice>}
          <Button type="submit" loading={formState.isSubmitting}>Save password</Button>
        </form>
      )}
    </AuthPage>
  );
}
