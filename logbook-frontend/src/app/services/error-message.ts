import { HttpErrorResponse } from '@angular/common/http';

/** Turns a failed API request into a message a user can act on */
export function errorMessage(err: unknown, fallback: string): string {
  if (!(err instanceof HttpErrorResponse)) return fallback;

  // Status 0 means the request never got a response: server down or no internet
  if (err.status === 0) return "Can't reach the server. Check your connection and try again.";
  if (err.status === 401) return 'Your session has expired. Please sign out and sign in again.';
  if (err.status === 403) return "You don't have permission to do that.";
  if (err.status >= 500) return 'The server had a problem. Please try again in a moment.';

  const message: unknown = err.error?.message;
  return typeof message === 'string' && message ? message : fallback;
}
