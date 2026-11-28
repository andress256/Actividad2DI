import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Output, input } from '@angular/core';
import { IonBadge, IonButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline, closeCircleOutline } from 'ionicons/icons';

import type { PackagePriority, PackageStatus, PackageStatusChange, WarehousePackage } from '../../models/package.model';

/** Etiquetas en castellano, las mismas que usa el filtro de prioridad de la barra superior. */
const PRIORITY_LABELS: Readonly<Record<PackagePriority, string>> = {
  CRITICAL: 'Crítica',
  STANDARD: 'Estándar',
  LOW: 'Baja',
};

/**
 * Tarjeta de presentación de un paquete (componente "tonto"/presentacional).
 * No conoce el PackageService: recibe el paquete por input() y comunica la
 * intención del operario al padre mediante el evento statusChange.
 */
@Component({
  selector: 'app-package-card',
  templateUrl: './package-card.component.html',
  styleUrls: ['./package-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IonLabel, IonBadge, IonButton, IonIcon, DatePipe, DecimalPipe],
})
export class PackageCardComponent {
  /** Paquete a representar (obligatorio y de solo lectura). */
  readonly pkg = input.required<WarehousePackage>();

  /** Notifica al contenedor el nuevo estado elegido por el operario. */
  @Output() readonly statusChange = new EventEmitter<PackageStatusChange>();

  /** Texto visible de cada prioridad (solo presentación). */
  protected readonly priorityLabels = PRIORITY_LABELS;

  constructor() {
    addIcons({ checkmarkCircleOutline, closeCircleOutline });
  }

  inspect(): void {
    this.emit('INSPECTED');
  }

  reject(): void {
    this.emit('REJECTED');
  }

  private emit(newStatus: PackageStatus): void {
    const current = this.pkg();
    if (current.status !== newStatus) {
      this.statusChange.emit({ id: current.id, newStatus });
    }
  }
}
