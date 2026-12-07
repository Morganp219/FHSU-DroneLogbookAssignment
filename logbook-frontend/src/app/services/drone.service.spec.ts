import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DroneService, type Drone } from './drone.service';
import { environment } from '../../environments/environment';

describe('DroneService', () => {
  const url = `${environment.apiUrl}/drones`;
  let service: DroneService;
  let http: HttpTestingController;

  const drone: Drone = {
    id: 'd1',
    manufacturer: 'DJI',
    model: 'Air 2S',
    serialNumber: 'SN-001',
    assignedUser: null,
    status: 'Available',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(DroneService);
    http = TestBed.inject(HttpTestingController);

    // The service loads the drone list as soon as it is created
    http.expectOne({ method: 'GET', url }).flush([drone]);
  });

  afterEach(() => http.verify());

  it('loads drones from the API when created', () => {
    expect(service.drones()).toEqual([drone]);
  });

  it('POSTs a new drone, then reloads the list', () => {
    const { id, ...newDrone } = { ...drone, id: 'd2', serialNumber: 'SN-002' };

    service.addDrone(newDrone).subscribe();

    const post = http.expectOne({ method: 'POST', url });
    expect(post.request.body).toEqual(newDrone);
    post.flush({ ...newDrone, id });

    http.expectOne({ method: 'GET', url }).flush([drone, { ...newDrone, id }]);
    expect(service.drones().length).toBe(2);
  });

  it('PATCHes an existing drone by id', () => {
    const { id, ...changes } = { ...drone, status: 'Maintenance' as const };

    service.updateDrone(id, changes).subscribe();

    const patch = http.expectOne({ method: 'PATCH', url: `${url}/d1` });
    expect(patch.request.body).toEqual(changes);
    patch.flush({ ...changes, id });

    http.expectOne({ method: 'GET', url }).flush([{ ...changes, id }]);
    expect(service.drones()[0].status).toBe('Maintenance');
  });

  it('DELETEs a drone by id, then reloads the list', () => {
    service.deleteDrone('d1').subscribe();

    http.expectOne({ method: 'DELETE', url: `${url}/d1` }).flush(drone);
    http.expectOne({ method: 'GET', url }).flush([]);
    expect(service.drones()).toEqual([]);
  });

  it('passes the API error message to the caller and does not reload', () => {
    let message: string | undefined;

    service.deleteDrone('missing').subscribe({ error: (err) => (message = err.error.message) });

    http
      .expectOne({ method: 'DELETE', url: `${url}/missing` })
      .flush({ message: 'Drone not found' }, { status: 404, statusText: 'Not Found' });
    expect(message).toBe('Drone not found');
    // http.verify() in afterEach confirms no reload GET was sent
  });

  it('tracks loading and clears it when the list arrives', () => {
    service.loadDrones();
    expect(service.loading()).toBe(true);

    http.expectOne({ method: 'GET', url }).flush([drone]);
    expect(service.loading()).toBe(false);
    expect(service.loadError()).toBeNull();
  });

  it('shows a connection message when the server cannot be reached', () => {
    service.loadDrones();

    // status 0 is what the browser reports when the request never gets a response
    http.expectOne({ method: 'GET', url }).error(new ProgressEvent('error'), { status: 0 });

    expect(service.loading()).toBe(false);
    expect(service.loadError()).toMatch(/Can't reach the server/);
    expect(service.drones()).toEqual([drone]); // keeps the last good list
  });

  it('builds a readable drone name, or "Unknown drone"', () => {
    expect(service.droneName('d1')).toBe('DJI Air 2S');
    expect(service.droneName('nope')).toBe('Unknown drone');
  });
});
