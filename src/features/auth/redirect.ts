export const HOME = '/trips';

/** The page to open after login. Only pages of this app: "?next=https://evil.example" must not work. */
export function safeNext(next: string | null): string {
  if (!next?.startsWith('/')) return HOME;
  const url = new URL(next, window.location.origin);
  return url.origin === window.location.origin ? url.pathname + url.search + url.hash : HOME;
}
