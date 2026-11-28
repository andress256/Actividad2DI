import { TestBed } from '@angular/core/testing';

import type { PackageStatusChange, WarehousePackage } from '../../models/package.model';

import { PackageCardComponent } from './package-card.component';

const PKG: WarehousePackage = {
  id: 'test-id',
  trackingCode: 'LTK-0001-ES',
  destinationHub: 'Madrid',
  weightKg: 2,
  priority: 'STANDARD',
  status: 'IN_TRANSIT',
  timestamp: new Date('2026-11-27T08:00:00'),
};

describe('PackageCardComponent', () => {
  function setup(pkg: WarehousePackage = PKG) {
    const fixture = TestBed.createComponent(PackageCardComponent);
    fixture.componentRef.setInput('pkg', pkg);
    fixture.detectChanges();
    const emitted: PackageStatusChange[] = [];
    fixture.componentInstance.statusChange.subscribe((e) => emitted.push(e));
    return { fixture, component: fixture.componentInstance, emitted };
  }

  it('muestra el código de seguimiento', () => {
    const { fixture } = setup();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('LTK-0001-ES');
  });

  it('emite INSPECTED y REJECTED con el id del paquete', () => {
    const { component, emitted } = setup();
    component.inspect();
    component.reject();
    expect(emitted).toEqual([
      { id: 'test-id', newStatus: 'INSPECTED' },
      { id: 'test-id', newStatus: 'REJECTED' },
    ]);
  });

  it('no emite si el paquete ya tiene ese estado', () => {
    const { component, emitted } = setup({ ...PKG, status: 'INSPECTED' });
    component.inspect();
    expect(emitted).toEqual([]);
  });

  it('los botones de icono tienen nombre accesible', () => {
    const { fixture } = setup();
    const labels = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('ion-button')).map((b) =>
      b.getAttribute('aria-label'),
    );
    expect(labels).toEqual(['Marcar LTK-0001-ES como inspeccionado', 'Marcar LTK-0001-ES como rechazado']);
  });
});
