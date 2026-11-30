import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import type { ToastButton, ToastOptions } from '@ionic/angular';
import { ToastController } from '@ionic/angular';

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

  it('enlaza en los dos sentidos el selector de prioridad con [(ngModel)]', async () => {
    const select = (fixture.nativeElement as HTMLElement).querySelector('ion-select')!;

    component.priorityFilter.set('LOW');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(select.value).toBe('LOW');

    select.value = 'CRITICAL';
    select.dispatchEvent(new CustomEvent('ionChange', { detail: { value: 'CRITICAL' } }));
    expect(component.priorityFilter()).toBe('CRITICAL');
  });

  it('actualiza el estado al recibir statusChange del hijo', () => {
    const first = component.filteredPackages()[0];
    component.onStatusChange({ id: first.id, newStatus: 'REJECTED' });
    expect(component.filteredPackages()[0].status).toBe('REJECTED');
  });
});

describe('HomePage · aviso con «Deshacer»', () => {
  it('muestra el aviso y «Deshacer» devuelve el paquete a su estado anterior', async () => {
    let options: ToastOptions | undefined;
    const fakeToast = { present: () => Promise.resolve(), dismiss: () => Promise.resolve(true) };
    TestBed.configureTestingModule({
      providers: [
        {
          provide: ToastController,
          useValue: {
            create: (opts: ToastOptions) => {
              options = opts;
              return Promise.resolve(fakeToast);
            },
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(HomePage);
    const page = fixture.componentInstance;
    const pkg = page.filteredPackages().find((p) => p.status === 'IN_TRANSIT')!;

    page.onStatusChange({ id: pkg.id, newStatus: 'INSPECTED' });
    await fixture.whenStable();

    expect(options?.message).toBe(`${pkg.trackingCode} marcado como inspeccionado.`);
    const undo = options?.buttons?.[0] as ToastButton;
    await undo.handler?.();
    expect(page.filteredPackages().find((p) => p.id === pkg.id)).toBe(pkg);
  });
});
