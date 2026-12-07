import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { finalize, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { errorMessage } from './error-message';

export type DroneStatus = 'Available' | 'In Use' | 'Maintenance' | 'Retired';
export const DRONE_STATUSES: DroneStatus[] = ['Available', 'In Use', 'Maintenance', 'Retired'];

export interface Drone {
  id: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  assignedUser: string | null; // user id
  status: DroneStatus;
  notes?: string;
}

@Injectable({ providedIn: 'root' })
export class DroneService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/drones`;

  drones = signal<Drone[]>([]);
  loading = signal(false);
  loadError = signal<string | null>(null);

  constructor() {
    this.loadDrones();
  }

  loadDrones() {
    this.loading.set(true);
    this.loadError.set(null);
    this.http
      .get<Drone[]>(this.url)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (drones) => this.drones.set(drones),
        error: (err) => this.loadError.set(errorMessage(err, 'Could not load drones.')),
      });
  }

  // Each change reloads the list so the page always matches the database
  addDrone(drone: Omit<Drone, 'id'>) {
    return this.http.post(this.url, drone).pipe(tap(() => this.loadDrones()));
  }

  updateDrone(id: string, drone: Omit<Drone, 'id'>) {
    return this.http.patch(`${this.url}/${id}`, drone).pipe(tap(() => this.loadDrones()));
  }

  deleteDrone(id: string) {
    return this.http.delete(`${this.url}/${id}`).pipe(tap(() => this.loadDrones()));
  }

  droneName(droneId: string) {
    const drone = this.drones().find((d) => d.id === droneId);
    return drone ? `${drone.manufacturer} ${drone.model}` : 'Unknown drone';
  }
}
