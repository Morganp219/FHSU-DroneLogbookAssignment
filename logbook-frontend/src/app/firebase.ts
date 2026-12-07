import { InjectionToken } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { type Auth, getAuth } from 'firebase/auth';
import { environment } from '../environments/environment';

// Firebase Auth instance, created once and shared app-wide via inject(FIREBASE_AUTH)
export const FIREBASE_AUTH = new InjectionToken<Auth>('FIREBASE_AUTH', {
  providedIn: 'root',
  factory: () => getAuth(initializeApp(environment.firebase)),
});
