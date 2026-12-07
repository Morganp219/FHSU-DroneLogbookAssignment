import { inject } from '@angular/core';
import type { HttpInterceptorFn } from '@angular/common/http';
import { FIREBASE_AUTH } from './firebase';
import { from, switchMap } from 'rxjs';

// Adds the signed-in user's Firebase token to every API request
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(FIREBASE_AUTH);

  const getToken = async () => {
    await auth.authStateReady();
    return auth.currentUser ? auth.currentUser.getIdToken() : null;
  };

  return from(getToken()).pipe(
    switchMap((token) => {
      if (!token) return next(req);
      return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
    }),
  );
};
