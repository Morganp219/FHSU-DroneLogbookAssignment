import { Component, computed, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { Fleet } from '../../../services/fleet';
import { LoadStatus } from '../../../components/load-status/load-status';
import { DroneService } from '../../../services/drone.service';
import { UserService } from '../../../services/user.service';

@Component({
  imports: [DatePipe, LoadStatus, MatCardModule, MatTableModule],
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private fleet = inject(Fleet);
  protected droneService = inject(DroneService);
  protected userService = inject(UserService);

  columns = ['date', 'drone', 'location', 'duration', 'user'];

  // The dashboard needs all three lists, so combine their load states
  loading = computed(() => this.fleet.loading() || this.droneService.loading() || this.userService.loading());
  loadError = computed(() => this.fleet.loadError() ?? this.droneService.loadError() ?? this.userService.loadError());

  retry() {
    this.fleet.loadFlights();
    this.droneService.loadDrones();
    this.userService.loadUsers();
  }

  totalMinutes = computed(() => this.fleet.flights().reduce((sum, f) => sum + f.durationMinutes, 0));

  stats = computed(() => [
    { label: 'Total Flights', value: this.fleet.flights().length, caption: 'Recorded flights' },
    { label: 'Total Flight Hours', value: (this.totalMinutes() / 60).toFixed(2), caption: `${this.totalMinutes()} minutes total` },
    { label: 'Registered Drones', value: this.droneService.drones().length, caption: 'School fleet' },
    {
      label: 'Assigned Drones',
      value: this.droneService.drones().filter((d) => d.assignedUser === this.userService.currentUser()).length,
      caption: 'Assigned to you',
    },
  ]);

  // The 5 newest flights
  recentFlights = computed(() =>
    [...this.fleet.flights()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
  );

  // Flights and minutes for each drone name, e.g. "DJI Air 2S"
  usageByDrone = computed(() => {
    const usage: { name: string; flights: number; minutes: number }[] = [];
    for (const flight of this.fleet.flights()) {
      const name = this.droneService.droneName(flight.droneId);
      let row = usage.find((u) => u.name === name);
      if (!row) {
        row = { name, flights: 0, minutes: 0 };
        usage.push(row);
      }
      row.flights++;
      row.minutes += flight.durationMinutes;
    }
    return usage;
  });
}
