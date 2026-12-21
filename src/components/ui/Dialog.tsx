import { X } from 'lucide-react';
import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { Notice } from './Notice';

type DialogProps = { title: string; onClose: () => void; children: ReactNode };

/**
 * The browser's own dialog: it keeps focus inside, closes on Esc and gives focus back.
 * It slides up from the bottom on phones. A tap outside does not close it, so a half-filled form is safe.
 */
export function Dialog({ title, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A layout effect, so the dialog is already open when a form inside it moves focus to a field.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        // React also passes on Esc from a dialog opened on top of this one.
        if (event.target === event.currentTarget) onClose();
      }}
      className="mx-auto mt-auto mb-0 max-h-[92dvh] w-full max-w-none animate-rise overflow-y-auto overscroll-contain rounded-t-2xl bg-background p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-text backdrop:bg-black/50 sm:my-auto sm:max-w-lg sm:rounded-2xl sm:p-6"
    >
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 id={titleId} className="font-heading text-2xl font-semibold">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-2 grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-secondary hover:text-text"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

type ConfirmButtonProps = {
  label: string;
  title: string;
  text: string;
  /** useChange's result for the action that needs a second look. */
  action: { mutate: () => void; isPending: boolean; error: Error | null };
};

/** A button for something that cannot be undone. It says what will be lost and asks first. */
export function ConfirmButton({ label, title, text, action }: ConfirmButtonProps) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <Button variant="danger" onClick={() => setAsking(true)}>{label}</Button>
      {asking && (
        <Dialog title={title} onClose={() => setAsking(false)}>
          <p className="text-muted">{text}</p>
          {action.error && <div className="mt-4"><Notice tone="danger">{action.error.message}</Notice></div>}
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => setAsking(false)}>Keep it</Button>
            <Button variant="danger" loading={action.isPending} onClick={() => action.mutate()}>{label}</Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
