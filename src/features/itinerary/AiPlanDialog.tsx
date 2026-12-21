import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { TextArea } from '@/components/ui/Field';
import { Notice } from '@/components/ui/Notice';
import { useWritePlan } from './data';

type AiPlanDialogProps = { tripId: string; replaces: boolean; onClose: () => void };

export function AiPlanDialog({ tripId, replaces, onClose }: AiPlanDialogProps) {
  const [wish, setWish] = useState('');
  const write = useWritePlan(tripId, onClose);

  return (
    <Dialog title={replaces ? 'Make a new plan' : 'Plan with AI'} onClose={onClose}>
      <form
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          write.mutate(wish.trim());
        }}
      >
        <TextArea
          label="Anything special? (optional)"
          hint="For example: travelling with parents, no early mornings, one free afternoon."
          maxLength={300}
          value={wish}
          onChange={(event) => setWish(event.target.value)}
          disabled={write.isPending}
        />
        {replaces && <Notice>The new plan replaces the one you have now, with your own changes.</Notice>}
        {write.error && <Notice tone="danger">{write.error.message}</Notice>}
        <Button type="submit" loading={write.isPending}>
          {write.isPending ? 'Writing your plan…' : 'Write the plan'}
        </Button>
        <p role="status" className="text-sm text-muted">
          {write.isPending
            ? 'This usually takes 5 to 15 seconds.'
            : 'Google Gemini gets your cities, dates, number of people and interests. It does not get your name or email.'}
        </p>
      </form>
    </Dialog>
  );
}
