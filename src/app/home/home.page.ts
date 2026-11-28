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
} from '@ionic/angular';

import { PackageCardComponent } from '../components/package-card/package-card.component';
import type { PackageStatusChange, PriorityFilter, WarehousePackage } from '../models/package.model';
import { PackageService } from '../services/package.service';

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

  readonly pendingCount = this.packageService.pendingCount;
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
    this.packageService.updateStatus(change.id, change.newStatus);
  }

  resetStatus(id: string, sliding: IonItemSliding): void {
    this.packageService.updateStatus(id, 'IN_TRANSIT');
    void sliding.close();
  }
}
