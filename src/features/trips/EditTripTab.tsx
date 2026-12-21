import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/Dialog';
import { Notice } from '@/components/ui/Notice';
import { useExpenses } from '@/features/expenses/data';
import { plural } from '@/lib/dates';
import { useDeleteTrip, useTrip, useUpdateTrip } from './data';
import { toDraft } from './form';
import { TripForm } from './TripForm';

export function EditTripTab() {
  const trip = useTrip();
  const navigate = useNavigate();
  const openTrip = () => navigate(`/trips/${trip.id}`);
  const update = useUpdateTrip(trip.id, openTrip);
  const setStatus = useUpdateTrip(trip.id, openTrip);
  const remove = useDeleteTrip(trip.id, () => navigate('/trips', { replace: true }));
  const count = useExpenses().filter((expense) => expense.tripId === trip.id).length;
  const cancelled = trip.status === 'cancelled';

  return (
    <div className="max-w-2xl">
      <h2 className="mb-6 font-heading text-2xl font-semibold">Edit trip</h2>
      <TripForm draft={toDraft(trip)} submitLabel="Save changes" onSave={update.mutateAsync} />
      <section className="mt-12 border-t border-line pt-6">
        <h2 className="font-heading text-xl font-semibold">{cancelled ? 'This trip is cancelled' : 'Not going any more?'}</h2>
        <p className="mt-1 text-muted">
          {cancelled
            ? 'Restore it to see it with your other trips again.'
            : 'Cancel the trip to keep its expenses, or delete it with everything in it.'}
        </p>
        {setStatus.error && <div className="mt-4"><Notice tone="danger">{setStatus.error.message}</Notice></div>}
        <div className="mt-4 flex flex-wrap gap-3">
          <Button
            variant="secondary"
            loading={setStatus.isPending}
            onClick={() => setStatus.mutate({ status: cancelled ? 'upcoming' : 'cancelled' })}
          >
            {cancelled ? 'Restore trip' : 'Cancel trip'}
          </Button>
          <ConfirmButton
            label="Delete trip"
            title={`Delete your trip to ${trip.destination}?`}
            text={
              count > 0
                ? `Its ${plural(count, 'expense')} will be deleted too. You cannot undo this.`
                : 'You cannot undo this.'
            }
            action={remove}
          />
        </div>
      </section>
    </div>
  );
}
