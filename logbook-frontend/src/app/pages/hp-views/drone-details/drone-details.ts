import { Component, computed, inject, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { DroneService, type Drone } from '../../../services/drone.service';
import { Fleet } from '../../../services/fleet';
import { UserService } from '../../../services/user.service';

@Component({
  imports: [DatePipe, MatButtonModule, MatCardModule, MatTableModule],
  selector: 'app-drone-details',
  templateUrl: './drone-details.html',
})
export class DroneDetails {
  private fleet = inject(Fleet);
  protected droneService = inject(DroneService);
  protected userService = inject(UserService);

  droneId = input<string | null>(null);
  back = output<void>();
  edit = output<Drone>();

  columns = ['date', 'location', 'duration', 'user'];

  drone = computed(() => this.droneService.drones().find((d) => d.id === this.droneId()));

  // This drone's flights, newest first
  flights = computed(() =>
    this.fleet
      .flights()
      .filter((f) => f.droneId === this.droneId())
      .sort((a, b) => b.date.localeCompare(a.date)),
  );

  totalMinutes = computed(() => this.flights().reduce((sum, f) => sum + f.durationMinutes, 0));
}
