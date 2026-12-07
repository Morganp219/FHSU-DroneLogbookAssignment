import { Component, computed, inject, output, signal } from '@angular/core';
import { DatePipe, formatDate } from '@angular/common';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, type PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { LoadStatus } from '../../../components/load-status/load-status';
import { errorMessage } from '../../../services/error-message';
import { Fleet, type Flight } from '../../../services/fleet';
import { DroneService } from '../../../services/drone.service';
import { UserService } from '../../../services/user.service';

@Component({
  imports: [
    DatePipe,
    LoadStatus,
    MatButtonModule,
    MatDatepickerModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatSelectModule,
    MatTableModule,
  ],
  providers: [provideNativeDateAdapter()],
  selector: 'app-flights',
  templateUrl: './flights.html',
})
export class Flights {
  protected fleet = inject(Fleet);
  private snackBar = inject(MatSnackBar);
  protected droneService = inject(DroneService);
  protected userService = inject(UserService);

  add = output<void>();
  edit = output<Flight>();

  columns = ['date', 'drone', 'location', 'duration', 'user', 'actions'];

  // Filters
  date = signal<Date | null>(null);
  droneId = signal<string | null>(null);

  // Paging
  pageIndex = signal(0);
  pageSize = signal(10);

  // Flights that match the filters, newest first
  filtered = computed(() => {
    const date = this.date() ? formatDate(this.date()!, 'yyyy-MM-dd', 'en-US') : null;
    return this.fleet
      .flights()
      .filter((f) => !date || f.date === date)
      .filter((f) => !this.droneId() || f.droneId === this.droneId())
      .sort((a, b) => b.date.localeCompare(a.date));
  });

  // The flights on the current page
  page = computed(() => {
    const start = this.pageIndex() * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize());
  });

  onPage(e: PageEvent) {
    this.pageIndex.set(e.pageIndex);
    this.pageSize.set(e.pageSize);
  }

  deleteFlight(flight: Flight) {
    if (!confirm(`Delete the ${flight.date} flight at ${flight.location}?`)) return;
    this.fleet.deleteFlight(flight.id).subscribe({
      next: () => this.snackBar.open('Flight deleted', 'Close', { duration: 4000 }),
      error: (err) =>
          this.snackBar.open(errorMessage(err, 'Could not delete the flight.'), 'Close', {
            duration: 8000,
            politeness: 'assertive',
          }),
    });
  }
}
