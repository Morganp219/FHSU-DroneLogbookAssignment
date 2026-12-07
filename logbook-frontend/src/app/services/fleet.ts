import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { finalize, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { errorMessage } from './error-message';

export interface Flight {
  id: string;
  date: string; // e.g. 2026-11-13
  droneId: string;
  location: string;
  durationMinutes: number;
  user: string; // user id
  notes?: string;
}

@Injectable({ providedIn: 'root' })
export class Fleet {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/flights`;

  flights = signal<Flight[]>([]);
  loading = signal(false);
  loadError = signal<string | null>(null);

  constructor() {
    this.loadFlights();
  }

  loadFlights() {
    this.loading.set(true);
    this.loadError.set(null);
    this.http
      .get<Flight[]>(this.url)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (flights) => this.flights.set(flights),
        error: (err) => this.loadError.set(errorMessage(err, 'Could not load flights.')),
      });
  }

  // Each change reloads the list so the page always matches the database
  addFlight(flight: Omit<Flight, 'id'>) {
    return this.http.post(this.url, flight).pipe(tap(() => this.loadFlights()));
  }

  updateFlight(id: string, flight: Omit<Flight, 'id'>) {
    return this.http.patch(`${this.url}/${id}`, flight).pipe(tap(() => this.loadFlights()));
  }

  deleteFlight(id: string) {
    return this.http.delete(`${this.url}/${id}`).pipe(tap(() => this.loadFlights()));
  }
}
