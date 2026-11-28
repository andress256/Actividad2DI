import { Component, computed, inject, signal } from '@angular/core';
import type { SearchbarCustomEvent } from '@ionic/angular';
import {
  IonContent,
  IonHeader,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonNote,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';

import { PackageCardComponent } from '../components/package-card/package-card.component';
import type { PackageStatus, PackageStatusChange, PriorityFilter, WarehousePackage } from '../models/package.model';
import { PackageService } from '../services/package.service';

/** Texto del aviso según el estado al que pasa el paquete. */
const STATUS_TEXT: Readonly<Record<PackageStatus, string>> = {
  IN_TRANSIT: 'devuelto a «En tránsito»',
  INSPECTED: 'marcado como inspeccionado',
  REJECTED: 'marcado como rechazado',
};

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    IonList,
    IonItem,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    IonLabel,
    IonNote,
    PackageCardComponent,
  ],
})
export class HomePage {
  private readonly packageService = inject(PackageService);
  private readonly toastController = inject(ToastController);
  private openToast?: HTMLIonToastElement;

  readonly pendingCount = this.packageService.pendingCount;
  readonly inspectedCount = this.packageService.inspectedCount;
  readonly rejectedCount = this.packageService.rejectedCount;
  readonly priorityFilter = signal<PriorityFilter>('ALL');
  readonly searchTerm = signal('');

  /**
   * Lista visible. computed() memoriza el resultado y solo se recalcula cuando cambia
   * alguna de sus dependencias (paquetes, prioridad o término). No hay suscripciones
   * manuales, así que no hay nada que cancelar al destruir la página.
   */
  readonly filteredPackages = computed<readonly WarehousePackage[]>(() => {
    const priority = this.priorityFilter();
    const term = this.searchTerm();
    return this.packageService
      .packages()
      .filter((p) => priority === 'ALL' || p.priority === priority)
      .filter((p) => p.trackingCode.includes(term));
  });

  /** El debounce lo aplica ion-searchbar ([debounce]="300"): ionInput llega ya espaciado. */
  onSearch(event: SearchbarCustomEvent): void {
    this.searchTerm.set((event.detail.value ?? '').trim().toUpperCase());
  }

  onPriorityChange(value: PriorityFilter): void {
    this.priorityFilter.set(value);
  }

  onStatusChange(change: PackageStatusChange): void {
    this.changeStatus(change.id, change.newStatus);
  }

  resetStatus(id: string, sliding: IonItemSliding): void {
    this.changeStatus(id, 'IN_TRANSIT');
    void sliding.close();
  }

  /**
   * Aplica el cambio y da retroalimentación inmediata con un aviso que permite deshacerlo.
   * Se guarda el paquete anterior completo para que «Deshacer» recupere también su hora.
   */
  private changeStatus(id: string, newStatus: PackageStatus): void {
    const previous = this.packageService.packages().find((p) => p.id === id);
    if (!previous || previous.status === newStatus) {
      return;
    }
    this.packageService.updateStatus(id, newStatus);
    void this.showUndoToast(previous, newStatus);
  }

  private async showUndoToast(previous: WarehousePackage, newStatus: PackageStatus): Promise<void> {
    try {
      // Un solo aviso a la vez: el nuevo sustituye al anterior
      await this.openToast?.dismiss();
      this.openToast = await this.toastController.create({
        message: `${previous.trackingCode} ${STATUS_TEXT[newStatus]}.`,
        duration: 4000,
        position: 'bottom',
        cssClass: 'status-toast',
        buttons: [{ text: 'Deshacer', handler: () => this.packageService.restore(previous) }],
      });
      await this.openToast.present();
    } catch {
      // Si el aviso no puede mostrarse (p. ej. en tests sin DOM de Ionic), el cambio ya está aplicado
    }
  }
}
