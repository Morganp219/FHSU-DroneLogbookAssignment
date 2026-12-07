import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Dashboardmenu } from './dashboardmenu';

describe('Dashboardmenu', () => {
  let component: Dashboardmenu;
  let fixture: ComponentFixture<Dashboardmenu>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboardmenu],
    }).compileComponents();

    fixture = TestBed.createComponent(Dashboardmenu);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
