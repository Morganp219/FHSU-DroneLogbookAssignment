import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { errorMessage } from '../../../services/error-message';

import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { DroneService, DRONE_STATUSES, type Drone } from '../../../services/drone.service';
import { UserService } from '../../../services/user.service';

@Component({
  imports: [ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  selector: 'app-drone-form',
  templateUrl: './drone-form.html',
})
export class DroneForm implements OnInit {
  private droneService = inject(DroneService);
  protected userService = inject(UserService);
  private fb = inject(FormBuilder);

  drone = input<Drone | null>(null); // null = adding a new drone
  done = output<void>();

  statuses = DRONE_STATUSES;
  private snackBar = inject(MatSnackBar);

  saving = signal(false);
  saveError = signal<string | null>(null);

  form = this.fb.group({
    manufacturer: ['', Validators.required],
    model: ['', Validators.required],
    serialNumber: ['', Validators.required],
    status: ['', Validators.required],
    assignedUser: [null as string | null],
    notes: [''],
  });

  ngOnInit() {
    const drone = this.drone();
    if (drone) this.form.patchValue(drone);
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const drone = this.form.value as Omit<Drone, 'id'>;
    const existing = this.drone();
    const request = existing
      ? this.droneService.updateDrone(existing.id, drone)
      : this.droneService.addDrone(drone);

    this.saving.set(true);
    this.saveError.set(null);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.snackBar.open(existing ? 'Drone updated' : 'Drone added', 'Close', { duration: 4000 });
        this.done.emit();
      },
      error: (err) => this.saveError.set(errorMessage(err, 'Could not save the drone.')),
    });
  }
}
