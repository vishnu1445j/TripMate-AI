import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Choice, ChoiceGroup, PasswordField, TextField } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { newPasswordField, nameField } from '@/features/auth/schemas';
import { useSession, useSignOut, type User } from '@/features/auth/session';
import { CityField } from '@/features/places/CityField';
import type { Place } from '@/features/places/data';
import { TRAVEL_STYLES } from '@/features/trips/data';
import { formatDay } from '@/lib/dates';
import { showServerError } from '@/lib/formErrors';
import { useChangePassword, useDeleteAccount, useUpdateDetails } from './data';

const heading = 'font-heading text-2xl font-semibold';

const detailsSchema = z.object({
  name: nameField,
  homeCity: z.custom<Place | string>().transform((city) => (typeof city === 'object' ? city.name : city.trim())),
  travelStyle: z.enum(TRAVEL_STYLES),
});

function DetailsForm({ user }: { user: User }) {
  const update = useUpdateDetails();
  const { register, control, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(detailsSchema),
    defaultValues: { name: user.name, homeCity: user.homeCity as Place | string, travelStyle: user.travelStyle },
  });
  const { errors } = formState;

  const submit = handleSubmit((values) =>
    update.mutateAsync(values).then(undefined, (error) => showServerError(error, ['name', 'homeCity', 'travelStyle'], setError))
  );

  return (
    // Any change takes the "Saved" message away, so it never stands next to something unsaved.
    <form onSubmit={submit} onChange={() => update.isSuccess && update.reset()} noValidate className="mt-5 grid gap-5">
      <TextField label="Your name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <Controller
        control={control}
        name="homeCity"
        render={({ field }) => <CityField label="Home city" error={errors.homeCity?.message} {...field} />}
      />
      <ChoiceGroup label="How you like to travel" error={errors.travelStyle?.message}>
        {TRAVEL_STYLES.map((style) => <Choice key={style} value={style} {...register('travelStyle')}>{style}</Choice>)}
      </ChoiceGroup>
      <p className="text-sm text-muted">New trips start with this city and style. You can change them for each trip.</p>
      {errors.root && <Notice tone="danger">{errors.root.message}</Notice>}
      {update.isSuccess && <Notice>Saved.</Notice>}
      <Button type="submit" loading={formState.isSubmitting} className="justify-self-start">Save details</Button>
    </form>
  );
}

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.'),
  newPassword: newPasswordField,
});

function PasswordForm({ email }: { email: string }) {
  const change = useChangePassword();
  const { register, handleSubmit, setError, reset, formState } = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });
  const { errors } = formState;

  const submit = handleSubmit((values) =>
    change.mutateAsync(values).then(
      () => reset(),
      (error) => showServerError(error, ['currentPassword', 'newPassword'], setError)
    )
  );

  return (
    <form onSubmit={submit} onChange={() => change.isSuccess && change.reset()} noValidate className="mt-5 grid gap-5">
      {/* Tells a password manager which account this is. */}
      <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
      <PasswordField
        label="Current password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register('currentPassword')}
      />
      <PasswordField
        label="New password"
        autoComplete="new-password"
        hint="At least 8 characters."
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      {errors.root && <Notice tone="danger">{errors.root.message}</Notice>}
      {change.isSuccess && <Notice>Password changed. Your other devices are signed out.</Notice>}
      <Button type="submit" variant="secondary" loading={formState.isSubmitting} className="justify-self-start">
        Change password
      </Button>
    </form>
  );
}

function DeleteAccount() {
  const [asking, setAsking] = useState(false);
  const [password, setPassword] = useState('');
  const remove = useDeleteAccount();

  return (
    <>
      <Button variant="danger" onClick={() => setAsking(true)} className="mt-4">Delete account</Button>
      {asking && (
        <Dialog title="Delete your account?" onClose={() => setAsking(false)}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              remove.mutate({ password });
            }}
            className="grid gap-5"
          >
            <p className="text-muted">
              All your trips, plans, expenses and chats are deleted for good. Nobody can bring them back, also not us.
            </p>
            <PasswordField
              label="Your password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              error={remove.error?.message}
            />
            <div className="flex flex-wrap justify-end gap-3">
              <Button variant="secondary" onClick={() => setAsking(false)}>Keep my account</Button>
              <Button type="submit" variant="danger" loading={remove.isPending} disabled={!password}>Delete everything</Button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}

export function ProfilePage() {
  const user = useSession().data?.user;
  const signOut = useSignOut();
  if (!user) return null;

  return (
    <div className="mx-auto max-w-xl px-5 py-8">
      <title>Profile | TripMate</title>
      <h1 className="font-heading text-4xl font-semibold">Profile</h1>
      <p className="mt-2 break-words text-muted">
        {user.email}{user.createdAt && `, here since ${formatDay(user.createdAt.slice(0, 10))}`}
      </p>

      <section className="mt-9">
        <h2 className={heading}>Your details</h2>
        <DetailsForm user={user} />
      </section>
      <section className="mt-10 border-t border-line pt-8">
        <h2 className={heading}>Password</h2>
        <PasswordForm email={user.email} />
      </section>
      <section className="mt-10 border-t border-line pt-8">
        <h2 className={heading}>Sign out</h2>
        <p className="mt-2 text-muted">Your trips stay saved. Log in again on any device to see them.</p>
        {signOut.error && <div className="mt-4"><Notice tone="danger">You are still signed in. {signOut.error.message}</Notice></div>}
        <Button variant="secondary" loading={signOut.isPending} onClick={() => signOut.mutate()} className="mt-4">Sign out</Button>
      </section>
      <section className="mt-10 border-t border-line pt-8">
        <h2 className={heading}>Delete account</h2>
        <p className="mt-2 text-muted">You can download your expenses from Reports first.</p>
        <DeleteAccount />
      </section>
    </div>
  );
}
