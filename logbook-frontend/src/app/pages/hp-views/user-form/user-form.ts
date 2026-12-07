import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { errorMessage } from '../../../services/error-message';

import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { UserService, USER_ROLES, type User } from '../../../services/user.service';

@Component({
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  selector: 'app-user-form',
  templateUrl: './user-form.html',
})
export class UserForm implements OnInit {
  private userService = inject(UserService);
  private fb = inject(FormBuilder);

  user = input.required<User>(); // the user being edited
  done = output<void>();

  roles = USER_ROLES;
  private snackBar = inject(MatSnackBar);

  saving = signal(false);
  saveError = signal<string | null>(null);

  form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    role: ['Student', Validators.required],
  });

  ngOnInit() {
    this.form.patchValue(this.user());
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const user = this.form.value as Omit<User, 'id'>;
    // The backend rejects an email that's already used, and the message is shown here
    const request = this.userService.updateUser(this.user().id, user);
    this.saving.set(true);
    this.saveError.set(null);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.snackBar.open('User updated', 'Close', { duration: 4000 });
        this.done.emit();
      },
      error: (err) => this.saveError.set(errorMessage(err, 'Could not save the user.')),
    });
  }
}
