/** Prioridad de manipulación del paquete en la cinta. */
export type PackagePriority = 'CRITICAL' | 'STANDARD' | 'LOW';

/** Estado del paquete dentro del flujo de recepción e inspección. */
export type PackageStatus = 'IN_TRANSIT' | 'INSPECTED' | 'REJECTED';

/** Paquete recibido en el almacén de LogiTrack Express. */
export interface WarehousePackage {
  /** Identificador único (UUID v4). */
  readonly id: string;
  /** Código de seguimiento con formato LTK-XXXX-ES. */
  readonly trackingCode: string;
  readonly destinationHub: string;
  readonly weightKg: number;
  readonly priority: PackagePriority;
  readonly status: PackageStatus;
  readonly timestamp: Date;
}

/** Evento que emite la tarjeta de paquete al pulsar una acción rápida. */
export interface PackageStatusChange {
  id: string;
  newStatus: PackageStatus;
}

/** Valor del filtro de prioridad de la barra superior ('ALL' = sin filtro). */
export type PriorityFilter = PackagePriority | 'ALL';

/** Expresión regular del formato de código de seguimiento. */
export const TRACKING_CODE_PATTERN = /^LTK-\d{4}-ES$/;
