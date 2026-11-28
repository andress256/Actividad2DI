import { Injectable, computed, signal } from '@angular/core';

import type { PackageStatus, WarehousePackage } from '../models/package.model';

/** Datos simulados de la cinta transportadora (estado inicial). */
const MOCK_PACKAGES: readonly WarehousePackage[] = [
  {
    id: '6f1c2a3e-8b4d-4e2f-9a1b-1c2d3e4f5a01',
    trackingCode: 'LTK-1042-ES',
    destinationHub: 'Madrid - Coslada',
    weightKg: 12.4,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-27T07:42:00'),
  },
  {
    id: '0b7e9d14-2c3a-4f5e-8d6c-7b8a9c0d1e02',
    trackingCode: 'LTK-2318-ES',
    destinationHub: 'Barcelona - Zona Franca',
    weightKg: 3.1,
    priority: 'STANDARD',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-27T07:55:00'),
  },
  {
    id: 'a3d5f7b9-1e2c-4a6b-9c8d-2e3f4a5b6c03',
    trackingCode: 'LTK-3375-ES',
    destinationHub: 'Valencia - Riba-roja',
    weightKg: 27.8,
    priority: 'LOW',
    status: 'REJECTED',
    timestamp: new Date('2026-11-27T08:03:00'),
  },
  {
    id: 'c9e8d7f6-5a4b-4c3d-8e2f-1a0b9c8d7e04',
    trackingCode: 'LTK-4401-ES',
    destinationHub: 'Sevilla - Dos Hermanas',
    weightKg: 8.0,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-27T08:11:00'),
  },
  {
    id: 'e1f2a3b4-c5d6-4e7f-8a9b-0c1d2e3f4a05',
    trackingCode: 'LTK-5560-ES',
    destinationHub: 'Zaragoza - PLAZA',
    weightKg: 1.6,
    priority: 'STANDARD',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-27T08:20:00'),
  },
  {
    id: 'f5e4d3c2-b1a0-4f9e-8d7c-6b5a4f3e2d06',
    trackingCode: 'LTK-6127-ES',
    destinationHub: 'Bilbao - Arasur',
    weightKg: 15.2,
    priority: 'LOW',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-27T08:34:00'),
  },
];

/**
 * Fuente única de verdad de los paquetes (capa de datos / Model del MVVM).
 * El estado vive en una signal privada; hacia fuera solo se expone en modo lectura
 * y únicamente se modifica mediante métodos que generan un array nuevo (inmutable).
 */
@Injectable({ providedIn: 'root' })
export class PackageService {
  private readonly _packages = signal<readonly WarehousePackage[]>(MOCK_PACKAGES);

  /** Lista de paquetes en solo lectura. */
  readonly packages = this._packages.asReadonly();

  /** Número de paquetes pendientes de inspección. */
  readonly pendingCount = computed(() => this.countByStatus('IN_TRANSIT'));

  /** Número de paquetes ya inspeccionados. */
  readonly inspectedCount = computed(() => this.countByStatus('INSPECTED'));

  /** Número de paquetes rechazados. */
  readonly rejectedCount = computed(() => this.countByStatus('REJECTED'));

  /** Cambia el estado de un paquete sin mutar el array ni el objeto original. */
  updateStatus(id: string, newStatus: PackageStatus): void {
    this._packages.update((list) =>
      list.map((p) => (p.id === id ? { ...p, status: newStatus, timestamp: new Date() } : p)),
    );
  }

  /** Devuelve un paquete a una versión anterior completa (estado y hora). Se usa para «Deshacer». */
  restore(previous: WarehousePackage): void {
    this._packages.update((list) => list.map((p) => (p.id === previous.id ? previous : p)));
  }

  private countByStatus(status: PackageStatus): number {
    return this._packages().filter((p) => p.status === status).length;
  }
}
