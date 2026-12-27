# Sitio web Astudillo Ingeniería

Sitio estático (HTML, CSS y JavaScript sin dependencias) para https://astudilloingenieria.cl/.

## Estructura

- `index.html`: inicio.
- `nosotros.html`, `servicios.html`, `servicio-*.html`: proyectos.
- `mediciones.html` y páginas de cada medición (`ensayos-vlf.html`, `termografia.html`, …).
- `arriendo.html`: catálogo de arriendo (buscador en `arriendo.js`).
- `megger-vlf-sinus-62kv.html`: ficha del Megger VLF con galería, cálculo por días y cotización por WhatsApp (`app.js`, `styles.css`).
- `contacto.html`: formulario que abre el correo (`contacto.js`, fechas en `disponibilidad.js`).
- `descargas.html` y `entrega-*.html`: búsqueda de entregas de **prueba** con PDFs de muestra (`muestras/`).
- `editar-disponibilidad.html`: herramienta interna para generar `disponibilidad.js` (no se indexa).
- Estilos generales en `estilos.css`, menús en `menu.js`, íconos en `iconos/`.

## Ver la página

```bash
npm start
# abre http://localhost:3000 (inicio) o http://localhost:3000/megger-vlf-sinus-62kv.html
```

## Qué incluye

- Encabezado con logo, menú (buscador + categorías desplegables) y contador de cotización.
- Galería con imagen principal y miniaturas.
- Marca, modelo, título y descripción.
- Caja de arriendo: días → total, "Agregar a Cotización", garantía y calibración.
- Aviso de retiro en sucursal y tabla de características técnicas.
- Carrusel de productos complementarios.
- Panel de cotización (neto, IVA 19%, total) con envío por WhatsApp; se guarda en el navegador.
- Botón flotante "¿Te ayudamos?" de WhatsApp.

## Personalizar

- **Textos y precios** del equipo y de los complementarios: directo en `index.html` (así Google los lee).
  Los precios que usa la cotización están en los atributos `data-price-per-day` y `data-guarantee`.
- **Nombre de la empresa** ("Astudillo Ingeniería"): está en `index.html` y en `og-image.png`.
- `WHATSAPP_NUMBER` en `app.js`: número de WhatsApp (también en los enlaces `wa.me` de `index.html`).
- `SVG` en `app.js`: ilustraciones de ejemplo; reemplázalas por fotos reales.
- Colores y tipografías: variables en `:root` de `styles.css`.

## SEO (para aparecer en Google)

Ya incluido:
- `<title>` y `meta description` con el equipo y "Calama".
- Contenido en el HTML (visible aunque JavaScript no cargue).
- Datos estructurados Schema.org: `Product` (precio por día en CLP), `LocalBusiness` (Calama), `FAQPage` y `BreadcrumbList`.
- Secciones "¿Para qué se usa?" y "Preguntas frecuentes".
- Vista previa al compartir (`og-image.png`), `favicon.svg`, `robots.txt` y `sitemap.xml`.

El dominio es `https://astudilloingenieria.cl/` (en `index.html`, `robots.txt` y `sitemap.xml`).

Pasos fuera del código:
1. Registrar el sitio en Google Search Console y enviar `sitemap.xml`.
2. Crear la ficha en Google Business Profile (Calama).
3. Conseguir reseñas y enlaces desde directorios, proveedores y redes sociales.

## Publicar con GitHub Pages

El workflow `.github/workflows/pages.yml` publica la carpeta `site/` cada vez que hay cambios en `main`.
Solo una vez: en GitHub ve a **Settings → Pages → Build and deployment → Source** y elige **GitHub Actions**.
La página queda en `https://astudilloingenieria.cl/` una vez configurado el dominio:

1. DNS del dominio (por ejemplo en Cloudflare): registros `A` de `@` a `185.199.108.153`, `185.199.109.153`,
   `185.199.110.153` y `185.199.111.153`, y `CNAME` de `www` a `diazgodoy-prog.github.io`.
2. En NIC Chile, poner los servidores de nombres que entregue el proveedor de DNS.
3. En GitHub: **Settings → Pages → Custom domain** = `astudilloingenieria.cl`, guardar y activar **Enforce HTTPS**.

## Tests

`tests/arriendo.spec.ts` (Page Object en `pages/ProductPage.ts`). Playwright levanta el servidor solo (`webServer` en `playwright.config.ts`):

```bash
npx playwright test tests/arriendo.spec.ts tests/seo.spec.ts
```

`tests/seo.spec.ts` revisa título, descripción, datos estructurados, robots.txt y sitemap.
