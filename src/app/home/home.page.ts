import { Component, inject, signal } from '@angular/core';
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
import { PackageStatusChange, PriorityFilter, WarehousePackage } from '../models/package.model';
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
  searchTerm = '';

  onSearch(event: Event): void {
    const value = (event.target as HTMLIonSearchbarElement).value;
    this.searchTerm = (value ?? '').trim().toUpperCase();
  }

  onPriorityChange(value: PriorityFilter): void {
    this.priorityFilter.set(value);
  }

  filteredPackages(): readonly WarehousePackage[] {
    const priority = this.priorityFilter();
    return this.packageService
      .packages()
      .filter((p) => priority === 'ALL' || p.priority === priority)
      .filter((p) => p.trackingCode.includes(this.searchTerm));
  }

  onStatusChange(change: PackageStatusChange): void {
    this.packageService.updateStatus(change.id, change.newStatus);
  }

  resetStatus(id: string, sliding: IonItemSliding): void {
    this.packageService.updateStatus(id, 'IN_TRANSIT');
    void sliding.close();
  }
}
