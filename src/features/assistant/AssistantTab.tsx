import { useQuery } from '@tanstack/react-query';
import { SendHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ConfirmButton } from '@/components/ui/Dialog';
import { Notice } from '@/components/ui/Notice';
import { Spinner } from '@/components/ui/Spinner';
import { useTrip } from '@/features/trips/data';
import { cn } from '@/lib/cn';
import { useAiEnabled } from './ai';
import { messagesQuery, useAsk, useClearMessages, type Message } from './data';

const MAX_LENGTH = 1000;
const IDEAS = ['How much can I still spend?', 'What should I pack?', 'What should I eat there?'];

function Bubble({ role, text }: Pick<Message, 'role' | 'text'>) {
  const mine = role === 'user';
  return (
    <li
      className={cn(
        'max-w-[85%] rounded-2xl px-4 py-3 break-words whitespace-pre-line',
        mine ? 'justify-self-end bg-primary text-on-primary' : 'justify-self-start border border-line bg-surface'
      )}
    >
      <span className="sr-only">{mine ? 'You: ' : 'Assistant: '}</span>
      {text}
    </li>
  );
}

function Chat({ messages }: { messages: Message[] }) {
  const trip = useTrip();
  const ask = useAsk(trip.id);
  const [draft, setDraft] = useState('');
  const clear = useClearMessages(trip.id, ask.reset);
  const end = useRef<HTMLDivElement>(null);

  const isEmpty = messages.length === 0 && !ask.isPending;
  useEffect(() => {
    if (!isEmpty) end.current?.scrollIntoView({ block: 'end' });
  }, [messages.length, ask.isPending, isEmpty]);

  const send = (text: string) => {
    if (!text.trim() || ask.isPending) return;
    setDraft('');
    // What was typed comes back when there is no answer, so nothing has to be typed twice.
    ask.mutate(text.trim(), { onError: () => setDraft((current) => current || text) });
  };

  return (
    <div className="max-w-3xl">
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-3">
        <h2 className="font-heading text-2xl font-semibold">Ask about this trip</h2>
        {messages.length > 0 && (
          <ConfirmButton
            label="Clear chat"
            title="Clear this chat?"
            text="All questions and answers of this trip will be deleted. You cannot undo this."
            action={clear}
          />
        )}
      </div>

      {isEmpty && (
        <div className="mt-2">
          <p className="max-w-prose text-muted">
            The assistant knows your dates, budget, spending, day plan and the weather. Ask in any language you like.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {IDEAS.map((idea) => <Button key={idea} variant="secondary" onClick={() => send(idea)}>{idea}</Button>)}
          </div>
        </div>
      )}

      <ul role="log" aria-label="Chat" className="mt-6 grid gap-3">
        {messages.map((message) => <Bubble key={message.id} {...message} />)}
        {ask.isPending && <Bubble role="user" text={ask.variables} />}
        {ask.isPending && (
          <li className="flex items-center gap-3 px-1 py-2 text-muted"><Spinner /> Thinking…</li>
        )}
      </ul>
      {ask.error && <div className="mt-4"><Notice tone="danger">{ask.error.message}</Notice></div>}

      <form
        className={cn('mt-6 bg-background py-3', !isEmpty && 'sticky bottom-18 lg:bottom-0')}
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
      >
        <div className="flex items-end gap-2">
          <textarea
            aria-label="Your question"
            placeholder="Type your question"
            rows={1}
            maxLength={MAX_LENGTH}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                send(draft);
              }
            }}
            className="field-sizing-content max-h-40 min-h-12 min-w-0 flex-1 resize-none rounded-xl border border-control bg-surface px-3.5 py-2.5 text-base transition-colors placeholder:text-muted hover:border-primary"
          />
          <Button type="submit" aria-label="Send" disabled={!draft.trim() || ask.isPending} className="size-12 shrink-0 px-0">
            <SendHorizontal size={20} aria-hidden="true" />
          </Button>
        </div>
      </form>
      <p className="mt-1 text-sm text-muted">
        Answers come from Google Gemini and can be wrong. It gets your trip and your messages, not your name or email.
      </p>
      <div ref={end} className="scroll-mb-24" />
    </div>
  );
}

export function AssistantTab() {
  const trip = useTrip();
  const aiEnabled = useAiEnabled();
  const { data: messages, error, refetch, isFetching } = useQuery(messagesQuery(trip.id));

  if (aiEnabled === false) {
    return (
      <div className="max-w-prose">
        <h2 className="font-heading text-2xl font-semibold">The assistant is not set up yet</h2>
        <p className="mt-2 text-muted">
          This server has no AI key, so nobody can answer here. Your trip, plan, budget and expenses work without it.
        </p>
      </div>
    );
  }
  if (messages && aiEnabled) return <Chat key={trip.id} messages={messages} />;
  if (error) {
    return (
      <div className="grid justify-items-start gap-4">
        <Notice tone="danger">{error.message}</Notice>
        <Button loading={isFetching} onClick={() => refetch()}>Try again</Button>
      </div>
    );
  }
  return <p role="status" className="flex items-center gap-3 text-muted"><Spinner /> Opening the assistant…</p>;
}
