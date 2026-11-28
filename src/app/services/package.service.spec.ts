import { TestBed } from '@angular/core/testing';

import { TRACKING_CODE_PATTERN } from '../models/package.model';

import { PackageService } from './package.service';

describe('PackageService', () => {
  let service: PackageService;

  beforeEach(() => {
    service = TestBed.inject(PackageService);
  });

  it('carga los paquetes simulados con códigos LTK-XXXX-ES', () => {
    const list = service.packages();
    expect(list.length).toBeGreaterThan(0);
    expect(list.every((p) => TRACKING_CODE_PATTERN.test(p.trackingCode))).toBe(true);
  });

  it('actualiza el estado generando un array nuevo (inmutable)', () => {
    const before = service.packages();
    const target = before.find((p) => p.status === 'IN_TRANSIT')!;

    service.updateStatus(target.id, 'INSPECTED');

    const after = service.packages();
    expect(after).not.toBe(before);
    expect(after.find((p) => p.id === target.id)?.status).toBe('INSPECTED');
    expect(target.status).toBe('IN_TRANSIT');
  });

  it('recalcula los pendientes de inspección', () => {
    const pending = service.pendingCount();
    const target = service.packages().find((p) => p.status === 'IN_TRANSIT')!;
    service.updateStatus(target.id, 'REJECTED');
    expect(service.pendingCount()).toBe(pending - 1);
  });

  it('cuenta los paquetes de cada estado y la suma es el total', () => {
    const total = service.pendingCount() + service.inspectedCount() + service.rejectedCount();
    expect(total).toBe(service.packages().length);
  });

  it('restore() deshace un cambio devolviendo el paquete original', () => {
    const original = service.packages().find((p) => p.status === 'IN_TRANSIT')!;
    service.updateStatus(original.id, 'REJECTED');
    service.restore(original);
    expect(service.packages().find((p) => p.id === original.id)).toBe(original);
  });
});
