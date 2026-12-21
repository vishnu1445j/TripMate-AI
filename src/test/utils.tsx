import { QueryClientProvider } from '@tanstack/react-query';
import { cleanup, render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router-dom';
import { afterEach, vi } from 'vitest';
import { createQueryClient } from '@/app/queryClient';

// jsdom does not implement these. Focus, Esc and scrolling are checked in a real browser.
HTMLDialogElement.prototype.showModal = function () { this.open = true; };
HTMLDialogElement.prototype.close = function () { this.open = false; };
Element.prototype.scrollIntoView = () => {};

type Reply = [status: number, body?: unknown];
export type Call = { key: string; body: unknown };

/** Answers fetch by "METHOD /path". A reply can be a function when it changes between calls. */
export function mockApi(replies: Record<string, Reply | (() => Reply)>) {
  const calls: Call[] = [];
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    const key = `${init.method} ${url.replace('/api', '')}`;
    calls.push({ key, body: init.body && JSON.parse(init.body as string) });
    const reply = replies[key];
    if (!reply) throw new TypeError('offline');
    const [status, body] = typeof reply === 'function' ? reply() : reply;
    return new Response(status === 204 ? null : JSON.stringify(body ?? {}), { status });
  });
  return calls;
}

export function openApp(routes: RouteObject[], path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const client = createQueryClient();
  render(<QueryClientProvider client={client}><RouterProvider router={router} /></QueryClientProvider>);
  return { router, client };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
