const BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TIMEOUT_MS = 20_000;

/** status 0 means the server could not be reached at all. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors: Record<string, string> = {}
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Options = { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown; timeoutMs?: number };

export async function api<T>(path: string, { method = 'GET', body, timeoutMs = TIMEOUT_MS }: Options = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(BASE_URL + path, {
      method,
      credentials: 'include',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    throw new ApiError('We cannot reach the server. Check your internet connection and try again.', 0);
  }

  // A proxy or host can answer with an HTML error page, so never assume JSON.
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const fallback = 'Something went wrong on our side. Please try again.';
    throw new ApiError(data?.message ?? fallback, response.status, data?.errors);
  }
  return data as T;
}
