import { Component, computed, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { LoadStatus } from '../../../components/load-status/load-status';
import { errorMessage } from '../../../services/error-message';
import { DroneService, type Drone } from '../../../services/drone.service';
import { UserService } from '../../../services/user.service';

@Component({
  imports: [FormsModule, LoadStatus, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatTableModule],
  selector: 'app-drones',
  templateUrl: './drones.html',
})
export class Drones {
  protected droneService = inject(DroneService);
  private snackBar = inject(MatSnackBar);
  protected userService = inject(UserService);

  add = output<void>();
  edit = output<Drone>();
  open = output<Drone>();

  search = signal('');
  assignment = signal('all'); // 'all' | 'assigned' | 'unassigned'

  // Only admins see the Edit / Delete column
  columns = computed(() => {
    const cols = ['manufacturer', 'model', 'serialNumber', 'assignedUser', 'status'];
    return this.userService.isAdmin() ? [...cols, 'actions'] : cols;
  });

  filtered = computed(() => {
    const search = this.search().toLowerCase();
    return this.droneService.drones().filter((d) => {
      const text = `${d.manufacturer} ${d.model} ${d.serialNumber}`.toLowerCase();
      if (!text.includes(search)) return false;
      if (this.assignment() === 'assigned') return d.assignedUser !== null;
      if (this.assignment() === 'unassigned') return d.assignedUser === null;
      return true;
    });
  });

  deleteDrone(drone: Drone) {
    if (!confirm(`Delete ${drone.manufacturer} ${drone.model} (${drone.serialNumber})?`)) return;
    this.droneService.deleteDrone(drone.id).subscribe({
      next: () => this.snackBar.open(`Deleted ${drone.manufacturer} ${drone.model}`, 'Close', { duration: 4000 }),
      error: (err) =>
          this.snackBar.open(errorMessage(err, 'Could not delete the drone.'), 'Close', {
            duration: 8000,
            politeness: 'assertive',
          }),
    });
  }
}
