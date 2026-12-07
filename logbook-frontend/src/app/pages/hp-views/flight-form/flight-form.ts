import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { errorMessage } from '../../../services/error-message';

import { formatDate } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Fleet, type Flight } from '../../../services/fleet';
import { UserService } from '../../../services/user.service';
import { DroneService } from '../../../services/drone.service';

@Component({
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  providers: [provideNativeDateAdapter()],
  selector: 'app-flight-form',
  templateUrl: './flight-form.html',
})
export class FlightForm implements OnInit {
  private fleet = inject(Fleet);
  private userService = inject(UserService);
  private droneService = inject(DroneService);
  private fb = inject(FormBuilder);

  flight = input<Flight | null>(null); // null = recording a new flight
  done = output<void>();
  private snackBar = inject(MatSnackBar);

  saving = signal(false);
  saveError = signal<string | null>(null);

  // Drones assigned to me, plus the drone already on the flight being edited
  drones = computed(() =>
    this.droneService
      .drones()
      .filter((d) => d.assignedUser === this.userService.currentUser() || d.id === this.flight()?.droneId),
  );

  form = this.fb.group({
    droneId: ['', Validators.required],
    date: [null as Date | null, Validators.required],
    durationMinutes: [null as number | null, [Validators.required, Validators.min(1)]],
    location: ['', Validators.required],
    notes: [''],
  });

  ngOnInit() {
    const flight = this.flight();
    if (flight) {
      // Adding the time makes the browser read the date in local time
      this.form.patchValue({ ...flight, date: new Date(flight.date + 'T00:00') });
    }
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const existing = this.flight();
    const user = existing?.user ?? this.userService.currentUser();
    if (!user) {
      this.saveError.set('Your account has not finished setting up. Refresh the page and try again.');
      return;
    }

    const v = this.form.value;
    const flight = {
      droneId: v.droneId!,
      date: formatDate(v.date!, 'yyyy-MM-dd', 'en-US'),
      durationMinutes: v.durationMinutes!,
      location: v.location!,
      notes: v.notes ?? '',
      user,
    };

    const request = existing
      ? this.fleet.updateFlight(existing.id, flight)
      : this.fleet.addFlight(flight);

    this.saving.set(true);
    this.saveError.set(null);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: () => {
        this.snackBar.open(existing ? 'Flight updated' : 'Flight recorded', 'Close', { duration: 4000 });
        this.done.emit();
      },
      error: (err) => this.saveError.set(errorMessage(err, 'Could not save the flight.')),
    });
  }
}
