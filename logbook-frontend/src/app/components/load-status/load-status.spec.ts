import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadStatus } from './load-status';

describe('LoadStatus', () => {
  let fixture: ComponentFixture<LoadStatus>;
  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [LoadStatus] }).compileComponents();
    fixture = TestBed.createComponent(LoadStatus);
  });

  it('shows nothing when idle', async () => {
    await fixture.whenStable();
    expect(el().textContent?.trim()).toBe('');
  });

  it('shows a progress bar and screen-reader text while loading', async () => {
    fixture.componentRef.setInput('loading', true);
    fixture.componentRef.setInput('label', 'Loading drones');
    await fixture.whenStable();

    expect(el().querySelector('mat-progress-bar')).not.toBeNull();
    expect(el().querySelector('[role="status"]')?.textContent).toContain('Loading drones');
  });

  it('shows the error as an alert with a Retry button that emits', async () => {
    let retried = false;
    fixture.componentInstance.retry.subscribe(() => (retried = true));
    fixture.componentRef.setInput('error', "Can't reach the server.");
    await fixture.whenStable();

    expect(el().querySelector('[role="alert"]')?.textContent).toContain("Can't reach the server.");
    el().querySelector('button')!.click();
    expect(retried).toBe(true);
  });
});
