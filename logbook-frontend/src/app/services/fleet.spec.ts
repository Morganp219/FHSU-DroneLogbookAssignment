import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Fleet, type Flight } from './fleet';
import { environment } from '../../environments/environment';

describe('Fleet (flight service)', () => {
  const url = `${environment.apiUrl}/flights`;
  let service: Fleet;
  let http: HttpTestingController;

  const flight: Flight = {
    id: 'f1',
    date: '2026-12-05',
    droneId: 'd1',
    location: 'Test Field A',
    durationMinutes: 25,
    user: 'u1',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Fleet);
    http = TestBed.inject(HttpTestingController);
    http.expectOne({ method: 'GET', url }).flush([flight]);
  });

  afterEach(() => http.verify());

  it('loads flights from the API when created', () => {
    expect(service.flights()).toEqual([flight]);
  });

  it('POSTs a new flight, then reloads the list', () => {
    const { id, ...newFlight } = flight;

    service.addFlight(newFlight).subscribe();

    const post = http.expectOne({ method: 'POST', url });
    expect(post.request.body).toEqual(newFlight);
    post.flush(flight, { status: 201, statusText: 'Created' });
    http.expectOne({ method: 'GET', url }).flush([flight]);
  });

  it('reports a validation error from the API', () => {
    let status: number | undefined;
    const { id, ...badFlight } = { ...flight, durationMinutes: 0 };

    service.addFlight(badFlight).subscribe({ error: (err) => (status = err.status) });

    http
      .expectOne({ method: 'POST', url })
      .flush({ message: 'Duration must be a number of at least 1 minute' }, { status: 400, statusText: 'Bad Request' });
    expect(status).toBe(400);
  });
});
