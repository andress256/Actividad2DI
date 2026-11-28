import { expect, test } from '@playwright/test';

test('muestra la cinta de paquetes', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('ion-title')).toContainText('LogiTrack Express');
  await expect(page.locator('app-package-card')).toHaveCount(6);
});

test('inspeccionar un paquete cambia su estado en la interfaz', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('app-package-card', { hasText: 'LTK-1042-ES' });
  await expect(card).toContainText('IN_TRANSIT');
  await card.getByRole('button', { name: 'Marcar LTK-1042-ES como inspeccionado' }).click();
  await expect(card).toContainText('INSPECTED');
});

test('la búsqueda filtra por código de seguimiento', async ({ page }) => {
  await page.goto('/');
  await page.locator('ion-searchbar input').fill('ltk-4401');
  await expect(page.locator('app-package-card')).toHaveCount(1);
  await expect(page.locator('app-package-card')).toContainText('LTK-4401-ES');
});
