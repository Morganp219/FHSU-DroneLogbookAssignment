import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { FIREBASE_AUTH } from '../../firebase';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  imports: [ReactiveFormsModule, MatButtonModule, MatDialogModule, MatFormFieldModule, MatInputModule],
  selector: 'app-login-dialog',
  templateUrl: './login-dialog.html',
})
export class LoginDialog {
  private auth = inject(FIREBASE_AUTH);
  private dialogRef = inject(MatDialogRef<LoginDialog>);
  private fb = inject(FormBuilder);

  /** true = create a new account, false = sign in */
  creating = signal(false);
  loading = signal(false);
  error = signal<string | null>(null);

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  toggleMode() {
    this.creating.update((c) => !c);
    this.error.set(null);
  }

  async submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const email = this.form.value.email!.trim();
    const password = this.form.value.password!;

    this.loading.set(true);
    this.error.set(null);
    try {
      if (this.creating()) {
        await createUserWithEmailAndPassword(this.auth, email, password);
      } else {
        await signInWithEmailAndPassword(this.auth, email, password);
      }
      this.dialogRef.close(true);
    } catch (e: any) {
      if (e?.code === 'auth/invalid-credential') {
        this.error.set('Wrong email or password');
      } else if (e?.code === 'auth/email-already-in-use') {
        this.error.set('An account with this email already exists');
      } else {
        this.error.set('Something went wrong. Please try again.');
        console.error(e);
      }
    } finally {
      this.loading.set(false);
    }
  }
}
