import { test, expect } from '@playwright/test';

test.describe('Menú en celular', () => {
  test.use({ viewport: { width: 390, height: 760 } });

  for (const url of ['/', '/megger-vlf-sinus-62kv.html']) {
    test(`el botón ☰ abre y cierra el menú en ${url}`, async ({ page }) => {
      await page.goto(url);
      const toggle = page.getByTestId('nav-toggle');
      const nav = page.getByRole('navigation', { name: 'Navegación principal' });
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(nav).toBeHidden();

      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(nav.getByRole('link', { name: 'Contacto', exact: true })).toBeVisible();

      await page.keyboard.press('Escape');
      await expect(nav).toBeHidden();
      await expect(toggle).toBeFocused();
    });
  }

  test('en escritorio no aparece el botón ☰', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.getByTestId('nav-toggle')).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeVisible();
  });
});

test.describe('Formulario de contacto', () => {
  async function fill(page: import('@playwright/test').Page) {
    await page.goto('/contacto.html');
    await page.fill('[name=nombre]', 'Juan Pérez');
    await page.fill('[name=email]', 'juan@ejemplo.cl');
    await page.fill('[name=ubicacion]', 'Calama');
    await page.selectOption('[name=asunto]', 'Ensayos VLF en media tensión');
    await page.fill('[name=mensaje]', 'Necesito ensayar 3 circuitos de 15 kV.');
  }

  test('envía el mensaje completo por WhatsApp', async ({ page, context }) => {
    await context.route('https://wa.me/**', (route) => route.fulfill({ body: 'ok' }));
    await fill(page);
    const [popup] = await Promise.all([context.waitForEvent('page'), page.getByTestId('send-whatsapp').click()]);
    const url = new URL(popup.url());
    expect(url.pathname).toBe('/56987429762');
    const text = url.searchParams.get('text')!;
    expect(text).toContain('Ensayos VLF en media tensión');
    expect(text).toContain('Juan Pérez');
    expect(text).toContain('Calama');
    expect(text).toContain('3 circuitos de 15 kV');
    await expect(page).toHaveURL(/contacto\.html$/);
    await expect(page.getByTestId('contact-result')).toBeVisible();
  });

  test('no envía si faltan datos obligatorios', async ({ page, context }) => {
    let opened = false;
    context.on('page', () => (opened = true));
    await page.goto('/contacto.html');
    await page.getByTestId('send-whatsapp').click();
    await expect(page.getByTestId('contact-result')).toBeHidden();
    expect(opened).toBe(false);
  });
});
