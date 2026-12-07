import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { Header } from './header';
import { UserService } from '../../services/user.service';
import { FIREBASE_AUTH } from '../../firebase';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [
        provideRouter([]),
        // Fakes so the test never talks to Firebase or the real API
        { provide: UserService, useValue: { currentUserName: signal('Test Pilot') } },
        { provide: FIREBASE_AUTH, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the signed-in user name', () => {
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Test Pilot');
  });
});
