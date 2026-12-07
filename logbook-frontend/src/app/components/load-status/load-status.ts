import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';

/** Shows a progress bar while data loads, or an error with a Retry button if loading failed */
@Component({
  imports: [MatButtonModule, MatProgressBarModule],
  selector: 'app-load-status',
  template: `
    @if (error(); as message) {
      <div role="alert" class="flex items-center justify-between gap-4 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-red-800">
        <span>{{ message }}</span>
        <button matButton="outlined" type="button" (click)="retry.emit()">Retry</button>
      </div>
    } @else if (loading()) {
      <mat-progress-bar mode="indeterminate" [attr.aria-label]="label()" />
      <span class="sr-only" role="status">{{ label() }}</span>
    }
  `,
})
export class LoadStatus {
  loading = input(false);
  error = input<string | null>(null);
  /** Read out by screen readers while loading, e.g. "Loading drones" */
  label = input('Loading');
  retry = output<void>();
}
