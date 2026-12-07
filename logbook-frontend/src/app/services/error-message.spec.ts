import { HttpErrorResponse } from '@angular/common/http';
import { errorMessage } from './error-message';

describe('errorMessage', () => {
  const fail = (status: number, error: unknown = null) => new HttpErrorResponse({ status, error });

  it('explains a network/connection problem', () => {
    expect(errorMessage(fail(0), 'fallback')).toMatch(/Can't reach the server/);
  });

  it('uses the message the API sent back', () => {
    expect(errorMessage(fail(409, { message: 'That value is already in use' }), 'fallback')).toBe(
      'That value is already in use',
    );
  });

  it('hides server internals on a 500', () => {
    expect(errorMessage(fail(500, { message: 'E11000 internal details' }), 'fallback')).toMatch(/server had a problem/);
  });

  it('explains expired sign-in and missing permission', () => {
    expect(errorMessage(fail(401), 'fallback')).toMatch(/sign in again/);
    expect(errorMessage(fail(403), 'fallback')).toMatch(/permission/);
  });

  it('falls back when there is no useful message', () => {
    expect(errorMessage(fail(400), 'Could not save.')).toBe('Could not save.');
    expect(errorMessage(new Error('boom'), 'Could not save.')).toBe('Could not save.');
  });
});
