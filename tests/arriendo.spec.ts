import { test, expect } from '@playwright/test';
import { ProductPage } from '../pages/ProductPage';

test.describe('Página de arriendo - Megger VLF Sinus 62kV', () => {
  // Sin animaciones: evita clics sobre el panel mientras se desliza (falla intermitente en Firefox)
  test.use({ reducedMotion: 'reduce' });

  let productPage: ProductPage;

  test.beforeEach(async ({ page }) => {
    productPage = new ProductPage(page);
    await productPage.goto();
  });

  test('muestra la información del equipo', async () => {
    await expect(productPage.title).toHaveText('Megger VLF Sinus 62kV + Tangente Delta');
    await expect(productPage.brand).toContainText('Megger');
    await expect(productPage.model).toContainText('Sinus 62');
    await expect(productPage.pricePerDay).toHaveText('$1.000.000');
    await expect(productPage.total).toHaveText('$1.000.000');
    await expect(productPage.guarantee).toContainText('$60.000.000');
    await expect(productPage.calibration).toBeVisible();
    await expect(productPage.shippingNotice).toContainText('sin factibilidad de envío');
  });

  test('calcula el total según los días de arriendo', async () => {
    await productPage.setDays(3);
    await expect(productPage.total).toHaveText('$3.000.000');
  });

  test('cambia la imagen principal al hacer clic en una miniatura', async () => {
    await expect(productPage.galleryThumbs).toHaveCount(4);
    await productPage.galleryThumbs.nth(2).click();
    await expect(productPage.galleryMain).toHaveAttribute('data-index', '2');
    await expect(productPage.galleryThumbs.nth(2)).toHaveAttribute('aria-current', 'true');
  });

  test('agrega el equipo y un complementario a la cotización', async () => {
    await productPage.setDays(2);
    await productPage.addToQuoteButton.click();
    await expect(productPage.cartCount).toHaveText('1');

    await productPage.addRelated('Detector de Alto Voltaje');
    await expect(productPage.cartCount).toHaveText('2');

    await productPage.openQuote();
    await expect(productPage.quoteDrawer).toHaveClass(/open/);
    await expect(productPage.quoteItems).toHaveCount(2);
    // 2 x 1.000.000 + 1 x 39.000 = 2.039.000 neto; + 19% IVA = 2.426.410
    await expect(productPage.quoteNet).toHaveText('$2.039.000');
    await expect(productPage.quoteTotal).toHaveText('$2.426.410');
  });

  test('quita un equipo de la cotización', async () => {
    await productPage.addToQuoteButton.click();
    await productPage.openQuote();
    await productPage.quoteItems.first().getByTestId('quote-item-remove').click();
    await expect(productPage.quoteItems).toHaveCount(0);
    await expect(productPage.cartCount).toHaveText('0');
  });

  test('el menú Mediciones despliega los servicios con íconos', async () => {
    await expect(productPage.mainNav.getByRole('link', { name: 'Arriendo de equipos' })).toHaveAttribute('aria-current', 'page');

    await productPage.openMenu(productPage.medicionesMenu);
    await expect(productPage.medicionesMenu).toHaveAttribute('open', '');
    const vlf = productPage.medicionesMenu.getByRole('link', { name: 'Ensayos VLF en media tensión' });
    await expect(vlf).toBeVisible();
    await expect(vlf.locator('img')).toHaveAttribute('src', 'iconos/ensayos-vlf.webp');
  });

  test('abrir un menú cierra el otro', async () => {
    await productPage.openMenu(productPage.proyectosMenu);
    await expect(productPage.proyectosMenu).toHaveAttribute('open', '');
    await productPage.openMenu(productPage.medicionesMenu);
    await expect(productPage.medicionesMenu).toHaveAttribute('open', '');
    await expect(productPage.proyectosMenu).not.toHaveAttribute('open', '');
  });

  test('los íconos y el logo cargan', async ({ page, request }) => {
    const sources = await page.locator('header img').evaluateAll((imgs) => imgs.map((i) => i.getAttribute('src')));
    expect(sources.length).toBeGreaterThan(10);
    for (const src of new Set(sources)) {
      expect((await request.get('/' + src)).status(), src!).toBe(200);
    }
  });
});
