import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../environments/environment';
import { UserService, type User } from './user.service';

describe('UserService', () => {
  const url = `${environment.apiUrl}/users`;
  let service: UserService;
  let http: HttpTestingController;

  const user: User = {
    id: 'u1',
    name: 'Test User',
    email: 'test@example.com',
    role: 'Student',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UserService);
    http = TestBed.inject(HttpTestingController);
    http.expectOne({ method: 'GET', url }).flush([user]);
  });

  afterEach(() => http.verify());

  it('loads users from the API', () => {
    expect(service.users()).toEqual([user]);
  });

  it('patches a user and reloads the list', () => {
    const update = { name: 'Updated User', email: user.email, role: 'Instructor' as const };

    service.updateUser(user.id, update).subscribe();

    const patch = http.expectOne({ method: 'PATCH', url: `${url}/${user.id}` });
    expect(patch.request.body).toEqual(update);
    patch.flush({ ...user, ...update });
    http.expectOne({ method: 'GET', url }).flush([{ ...user, ...update }]);

    expect(service.users()[0].name).toBe('Updated User');
  });

  it('deletes a user and reloads the list', () => {
    service.deleteUser(user.id).subscribe();

    const remove = http.expectOne({ method: 'DELETE', url: `${url}/${user.id}` });
    remove.flush(user);
    http.expectOne({ method: 'GET', url }).flush([]);

    expect(service.users()).toEqual([]);
  });
});
