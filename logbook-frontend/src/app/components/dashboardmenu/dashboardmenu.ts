import { Component, model } from '@angular/core';

export type View = 'dashboard' | 'drones' | 'drone-details' | 'drone-form' | 'flights' | 'flight-form' | 'users' | 'user-form';

@Component({
  selector: 'app-dashboardmenu',
  styleUrl: './dashboardmenu.css',
  templateUrl: './dashboardmenu.html',
})
export class Dashboardmenu {
  selected = model<View>('dashboard');

  links: { label: string; view: View; activeFor: View[] }[] = [
    { label: 'Dashboard', view: 'dashboard', activeFor: ['dashboard'] },
    { label: 'Drones', view: 'drones', activeFor: ['drones', 'drone-details', 'drone-form'] },
    { label: 'Flights', view: 'flights', activeFor: ['flights', 'flight-form'] },
    { label: 'Users', view: 'users', activeFor: ['users', 'user-form'] },
  ];
}
