import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { FIREBASE_AUTH } from '../../firebase';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { LoginDialog } from '../../components/login-dialog/login-dialog';

@Component({
  imports: [MatButtonModule, MatFormFieldModule],
  selector: 'app-login-page',
  styleUrl: './login-page.css',
  templateUrl: './login-page.html',
})
export class LoginPage {
  private auth = inject(FIREBASE_AUTH);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  loading = signal(false);
  error = signal<string | null>(null);

  async signInWithGoogle() {
    this.loading.set(true);
    this.error.set(null);
    try {
      await signInWithPopup(this.auth, new GoogleAuthProvider());
      await this.router.navigateByUrl('/home');
    } catch (e: any) {
      if (e?.code !== 'auth/popup-closed-by-user') {
        this.error.set('Sign in failed. Please try again.');
        console.error(e);
      }
    } finally {
      this.loading.set(false);
    }
  }

  openEmailLogin() {
    this.dialog
      .open(LoginDialog, { width: '400px' })
      .afterClosed()
      .subscribe((signedIn) => {
        if (signedIn) this.router.navigateByUrl('/home');
      });
  }
}
