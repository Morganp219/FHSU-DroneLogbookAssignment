import { Component, computed, inject, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { LoadStatus } from '../../../components/load-status/load-status';
import { errorMessage } from '../../../services/error-message';
import { DroneService } from '../../../services/drone.service';
import { UserService, type User } from '../../../services/user.service';

@Component({
  imports: [LoadStatus, MatButtonModule, MatTableModule],
  selector: 'app-users',
  templateUrl: './users.html',
})
export class Users {
  protected droneService = inject(DroneService);
  protected userService = inject(UserService);
  private snackBar = inject(MatSnackBar);
  protected deletingIds = signal<Set<string>>(new Set());

  /** Fired when "Edit" is clicked on a user */
  edit = output<User>();

  // Only admins see the Edit / Delete column
  columns = computed(() => {
    const cols = ['name', 'email', 'role', 'drones'];
    return this.userService.isAdmin() ? [...cols, 'actions'] : cols;
  });

  assignedDrones(userId: string) {
    return this.droneService.drones().filter((d) => d.assignedUser === userId).length;
  }

  deleteUser(user: User) {
    if (this.deletingIds().has(user.id)) return;
    if (!confirm(`Delete ${user.name} (${user.email})?`)) return;

    this.deletingIds.update((ids) => new Set(ids).add(user.id));
    this.userService.deleteUser(user.id).subscribe({
      // The backend unassigns their drones, so refresh the drone list
      next: () => {
        this.finishDelete(user.id);
        this.droneService.loadDrones();
        this.snackBar.open(`Deleted ${user.name}`, 'Close', { duration: 4000 });
      },
      error: (err) => {
        this.finishDelete(user.id);
        this.snackBar.open(errorMessage(err, 'Could not delete the user.'), 'Close', {
          duration: 8000,
          politeness: 'assertive',
        });
      },
    });
  }

  private finishDelete(id: string) {
    this.deletingIds.update((ids) => {
      const next = new Set(ids);
      next.delete(id);
      return next;
    });
  }
}
