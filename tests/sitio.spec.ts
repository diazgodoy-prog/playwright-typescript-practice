import { test, expect } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const SITE = path.join(__dirname, '..', 'site');
const pages = fs.readdirSync(SITE).filter((f) => f.endsWith('.html'));

test.describe('Sitio Astudillo Ingeniería', () => {
  test('el inicio muestra el logo y el menú principal', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Astudillo Ingeniería/);
    await expect(page.locator('header img[alt="Astudillo Ingeniería"]')).toBeVisible();
    for (const name of ['Inicio', 'Nosotros', 'Arriendo de equipos', 'Descargas', 'Contacto']) {
      await expect(page.getByRole('navigation', { name: 'Navegación principal' }).getByRole('link', { name, exact: true })).toBeVisible();
    }
  });

  test('el catálogo de arriendo lleva a la ficha del Megger VLF', async ({ page }) => {
    await page.goto('/arriendo.html');
    await page.getByTestId('ficha-megger').click();
    await expect(page).toHaveURL(/megger-vlf-sinus-62kv\.html$/);
    await expect(page.locator('h1')).toHaveText('Megger VLF Sinus 62kV + Tangente Delta');
  });

  test('ningún enlace interno está roto', async ({ request }) => {
    const broken: string[] = [];
    const checked = new Set<string>();
    for (const file of pages) {
      const html = fs.readFileSync(path.join(SITE, file), 'utf8');
      const refs = [...html.matchAll(/(?:href|src)="([^"#?]+)[^"]*"/g)].map((m) => m[1]);
      for (const ref of refs) {
        if (/^(https?:|mailto:|tel:|data:)/.test(ref)) continue;
        const target = ref === './' ? '/' : '/' + ref.replace(/^\.\//, '');
        if (checked.has(target)) continue;
        checked.add(target);
        const res = await request.get(target);
        if (res.status() !== 200) broken.push(`${file} → ${ref} (${res.status()})`);
      }
    }
    expect(broken, broken.join('\n')).toEqual([]);
  });

  test('todas las páginas usan el teléfono y correo de la empresa', async () => {
    for (const file of pages) {
      const html = fs.readFileSync(path.join(SITE, file), 'utf8');
      expect(html, file).not.toContain('56996159472');
      const phones = [...html.matchAll(/wa\.me\/(\d+)/g)].map((m) => m[1]);
      for (const phone of phones) expect(phone, file).toBe('56987429762');
    }
  });

  test('las páginas públicas están en el sitemap y las internas no', async ({ request }) => {
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('<loc>https://astudilloingenieria.cl/</loc>');
    expect(sitemap).toContain('megger-vlf-sinus-62kv.html');
    expect(sitemap).toContain('ensayos-vlf.html');
    expect(sitemap).not.toContain('editar-disponibilidad.html');
    expect(sitemap).not.toContain('entrega-vlf.html');
  });
});
