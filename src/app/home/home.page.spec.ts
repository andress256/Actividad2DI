import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { HomePage } from './home.page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;

  beforeEach(async () => {
    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filtra por código de seguimiento con computed()', () => {
    const total = component.filteredPackages().length;
    component.searchTerm.set('LTK-1042');
    expect(component.filteredPackages().map((p) => p.trackingCode)).toEqual(['LTK-1042-ES']);
    component.searchTerm.set('');
    expect(component.filteredPackages().length).toBe(total);
  });

  it('combina el filtro de prioridad', () => {
    component.priorityFilter.set('CRITICAL');
    expect(component.filteredPackages().every((p) => p.priority === 'CRITICAL')).toBe(true);
  });

  it('actualiza el estado al recibir statusChange del hijo', () => {
    const first = component.filteredPackages()[0];
    component.onStatusChange({ id: first.id, newStatus: 'REJECTED' });
    expect(component.filteredPackages()[0].status).toBe('REJECTED');
  });
});
