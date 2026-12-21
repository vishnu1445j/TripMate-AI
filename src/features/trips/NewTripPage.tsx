import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useSession } from '@/features/auth/session';
import { useCreateTrip } from './data';
import { TripSteps } from './TripForm';

export function NewTripPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const user = useSession().data?.user;
  const create = useCreateTrip((trip) => navigate(`/trips/${trip.id}`, { replace: true }));

  return (
    <div className="mx-auto max-w-2xl px-5 py-8">
      <title>New trip | TripMate</title>
      <h1 className="mb-8 font-heading text-4xl font-semibold">New trip</h1>
      <TripSteps
        draft={{
          origin: user?.homeCity ?? '',
          destination: params.get('destination') ?? '',
          startDate: '',
          endDate: '',
          travelers: '1',
          budget: params.get('budget') ?? '',
          travelStyle: user?.travelStyle ?? 'Standard',
          interests: [],
        }}
        suggestedDays={Number(params.get('days')) || undefined}
        submitLabel="Create trip"
        onSave={create.mutateAsync}
      />
      <p className="mt-10 border-t border-line pt-5 text-muted">
        Want ideas for hotels and places first?{' '}
        <Link to="/plan" className="font-semibold text-primary underline underline-offset-4">Open the trip planner</Link>
      </p>
    </div>
  );
}
