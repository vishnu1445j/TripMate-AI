import { useMutation, useQueryClient } from '@tanstack/react-query';

/**
 * Changes something on the server, then reloads trips and expenses, so every total on
 * screen comes from the server. onDone runs first: it closes the form or opens a page.
 */
export function useChange<Input, Output>(change: (input: Input) => Promise<Output>, onDone?: (output: Output) => void) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: change,
    onSuccess: (output) => {
      onDone?.(output);
      return client.invalidateQueries({ predicate: ({ queryKey: [name] }) => name === 'trips' || name === 'expenses' });
    },
  });
}
