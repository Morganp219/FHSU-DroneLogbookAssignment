import { Component, computed, inject, output } from '@angular/core';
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
    if (confirm(`Delete ${user.name} (${user.email})?`)) {
      this.userService.deleteUser(user.id).subscribe({
        // The backend unassigns their drones, so refresh the drone list
        next: () => {
          this.droneService.loadDrones();
          this.snackBar.open(`Deleted ${user.name}`, 'Close', { duration: 4000 });
        },
        error: (err) =>
          this.snackBar.open(errorMessage(err, 'Could not delete the user.'), 'Close', {
            duration: 8000,
            politeness: 'assertive',
          }),
      });
    }
  }
}
