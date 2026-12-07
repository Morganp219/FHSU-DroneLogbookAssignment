import { Component, signal } from '@angular/core';
import { Header } from '../../components/header/header';
import { Dashboardmenu, type View } from '../../components/dashboardmenu/dashboardmenu';
import { Dashboard } from '../hp-views/dashboard/dashboard';
import { Drones } from '../hp-views/drones/drones';
import { Flights } from '../hp-views/flights/flights';
import { DroneForm } from '../hp-views/drone-form/drone-form';
import { DroneDetails } from '../hp-views/drone-details/drone-details';
import { FlightForm } from '../hp-views/flight-form/flight-form';
import { Users } from '../hp-views/users/users';
import { UserForm } from '../hp-views/user-form/user-form';
import type { Drone } from '../../services/drone.service';
import type { Flight } from '../../services/fleet';
import type { User } from '../../services/user.service';

@Component({
  imports: [Header, Dashboardmenu, Dashboard, Drones, DroneDetails, DroneForm, Flights, FlightForm, Users, UserForm],
  selector: 'app-homepage',
  styleUrl: './homepage.css',
  templateUrl: './homepage.html',
})
export class Homepage {
  view = signal<View>('dashboard');
  editingDrone = signal<Drone | null>(null);
  selectedDroneId = signal<string | null>(null);
  /** Where to go after the drone form closes */
  private droneFormReturn: View = 'drones';

  openDroneDetails(drone: Drone) {
    this.selectedDroneId.set(drone.id);
    this.view.set('drone-details');
  }

  openDroneForm(drone: Drone | null) {
    this.droneFormReturn = this.view() === 'drone-details' ? 'drone-details' : 'drones';
    this.editingDrone.set(drone);
    this.view.set('drone-form');
  }

  closeDroneForm() {
    this.editingDrone.set(null);
    this.view.set(this.droneFormReturn);
  }

  editingFlight = signal<Flight | null>(null);

  openFlightForm(flight: Flight | null) {
    this.editingFlight.set(flight);
    this.view.set('flight-form');
  }

  closeFlightForm() {
    this.editingFlight.set(null);
    this.view.set('flights');
  }

  editingUser = signal<User | null>(null);

  openUserForm(user: User) {
    this.editingUser.set(user);
    this.view.set('user-form');
  }

  closeUserForm() {
    this.editingUser.set(null);
    this.view.set('users');
  }
}
