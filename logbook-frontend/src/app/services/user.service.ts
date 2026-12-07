import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { finalize, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { errorMessage } from './error-message';
import { FIREBASE_AUTH } from '../firebase';

export type UserRole = 'Student' | 'Instructor' | 'Admin';
export const USER_ROLES: UserRole[] = ['Student', 'Instructor', 'Admin'];

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/users`;

  // The Firebase account that is signed in
  private firebaseUser = signal<FirebaseUser | null>(null);

  users = signal<User[]>([]);
  loading = signal(false);
  loadError = signal<string | null>(null);

  // Our user record that matches the signed-in Google/email account
  me = computed(() => {
    const email = this.firebaseUser()?.email?.toLowerCase();
    return this.users().find((u) => u.email === email);
  });

  /** Id of the signed-in user, or null */
  currentUser = computed(() => this.me()?.id ?? null);

  isAdmin = computed(() => this.me()?.role === 'Admin');

  /** Name to show in the header */
  currentUserName = computed(() => {
    const fbUser = this.firebaseUser();
    return this.me()?.name || fbUser?.displayName || fbUser?.email || '';
  });

  constructor() {
    onAuthStateChanged(inject(FIREBASE_AUTH), (fbUser) => {
      this.firebaseUser.set(fbUser);
      // Make sure the signed-in account has a user record in the database, then refresh the list
      if (fbUser) {
        this.http.post(`${this.url}/me`, {}).subscribe({
          next: () => this.loadUsers(),
          error: (err) => this.loadError.set(errorMessage(err, 'Could not set up your account.')),
        });
      }
    });
    this.loadUsers();
  }

  loadUsers() {
    this.loading.set(true);
    this.loadError.set(null);
    this.http
      .get<User[]>(this.url)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (users) => this.users.set(users),
        error: (err) => this.loadError.set(errorMessage(err, 'Could not load users.')),
      });
  }

  // Each change reloads the list so the page always matches the database
  updateUser(id: string, user: Omit<User, 'id'>) {
    return this.http.patch(`${this.url}/${id}`, user).pipe(tap(() => this.loadUsers()));
  }

  deleteUser(id: string) {
    return this.http.delete(`${this.url}/${id}`).pipe(tap(() => this.loadUsers()));
  }

  userName(userId: string | null) {
    if (!userId) return 'Unassigned';
    return this.users().find((u) => u.id === userId)?.name ?? 'Unknown user';
  }
}
