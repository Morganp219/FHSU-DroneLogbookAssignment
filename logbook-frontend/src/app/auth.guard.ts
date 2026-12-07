import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { FIREBASE_AUTH } from './firebase';

// Sends signed-out users to the login page
export const authGuard: CanActivateFn = async () => {
  const auth = inject(FIREBASE_AUTH);
  const router = inject(Router);

  await auth.authStateReady();
  return auth.currentUser ? true : router.parseUrl('/login');
};
