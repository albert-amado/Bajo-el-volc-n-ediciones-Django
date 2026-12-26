# Arquitectura y Convenciones — Bajo el Volcán Ediciones

Documento de referencia oficial sobre la estructura actual, atomicidad de estilos, plantillas, JavaScript y backend Django del proyecto **Bajo el Volcán Ediciones**. Sirve como contrato técnico para mantener el orden y la coherencia en todos los cambios futuros.

## Tabla de contenido

1. [Mapa de archivos y carpetas](#1-mapa-de-archivos-y-carpetas)
2. [Arquitectura de estilos (CSS y atomicidad)](#2-arquitectura-de-estilos-css-y-atomicidad)
3. [Arquitectura de plantillas (HTML / Django Templates)](#3-arquitectura-de-plantillas-html--django-templates)
4. [Arquitectura de JavaScript](#4-arquitectura-de-javascript)
5. [Estructura Backend (Django)](#5-estructura-backend-django)
6. [Contrato de convenciones actuales (Reglas a respetar)](#6-contrato-de-convenciones-actuales-reglas-a-respetar)

---

## 1. Mapa de archivos y carpetas

Árbol del proyecto (hasta 5 niveles de profundidad; excluye `.git`, `.venv*`, `__pycache__`, `staticfiles`, `.pyc` y binarios pesados):

```text
Bajo-el-volc-n-ediciones-Django/
├── carrito/
│   ├── migrations/
│   │   └── __init__.py
│   ├── static/
│   │   └── carrito/
│   │       ├── css/
│   │       │   └── carrito.css
│   │       └── js/
│   │           ├── carrito.js
│   │           ├── carritopage.js
│   │           └── checkoutMessenger.js
│   ├── templates/
│   │   └── carrito/
│   │       └── carrito.html
│   ├── __init__.py
│   ├── admin.py
│   ├── apps.py
│   ├── models.py
│   ├── tests.py
│   ├── urls.py
│   └── views.py
├── catalogo/
│   ├── migrations/
│   │   ├── __init__.py
│   │   ├── 0001_initial.py
│   │   ├── 0002_remove_libro_imagen_hero.py
│   │   └── 0003_autor_instagram_url.py
│   ├── static/
│   │   └── catalogo/
│   │       ├── css/
│   │       │   ├── autor_detalle.css
│   │       │   ├── libro_card.css
│   │       │   ├── libro_detalle.css
│   │       │   ├── libros_contacto_form.css
│   │       │   ├── libros_grid.css
│   │       │   └── librosseccion.css
│   │       └── js/
│   │           ├── contacto_mail.js
│   │           └── libro_detalle.js
│   ├── templates/
│   │   └── catalogo/
│   │       ├── includes/
│   │       │   ├── libro_card.html
│   │       │   ├── libros_contacto_form.html
│   │       │   ├── libros_grid.html
│   │       │   └── libros_seccion.html
│   │       ├── autor_detalle.html
│   │       └── libro_detalle.html
│   ├── __init__.py
│   ├── admin.py
│   ├── apps.py
│   ├── models.py
│   ├── tests.py
│   ├── urls.py
│   └── views.py
├── contacto/
│   ├── migrations/
│   │   ├── __init__.py
│   │   └── 0001_initial.py
│   ├── static/
│   │   └── contacto/
│   │       └── css/
│   │           └── contacto.css
│   ├── templates/
│   │   └── contacto/
│   │       └── contacto.html
│   ├── __init__.py
│   ├── admin.py
│   ├── apps.py
│   ├── forms.py
│   ├── models.py
│   ├── tests.py
│   ├── urls.py
│   └── views.py
├── core/
│   ├── static/
│   │   ├── assets/
│   │   │   ├── fonts/
│   │   │   └── img/
│   │   │       ├── favicons/
│   │   │       ├── fondos/
│   │   │       └── ui/
│   │   ├── css/
│   │   │   ├── components/
│   │   │   │   ├── footer.css
│   │   │   │   ├── navbar.css
│   │   │   │   └── topbar.css
│   │   │   ├── body.css
│   │   │   ├── components.css
│   │   │   ├── panel_accesibilidad.css
│   │   │   └── var.css
│   │   └── js/
│   │       └── panel_accesibilidad.js
│   ├── templates/
│   │   ├── core/
│   │   │   └── base.html
│   │   └── includes/
│   │       ├── footer.html
│   │       ├── navbar.html
│   │       ├── panel_accesibilidad.html
│   │       └── topbar.html
│   ├── .env
│   ├── __init__.py
│   ├── asgi.py
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── equipo/
│   ├── migrations/
│   │   ├── __init__.py
│   │   └── 0001_initial.py
│   ├── static/
│   │   └── equipo/
│   │       ├── css/
│   │       │   └── nosotros.css
│   │       └── img/
│   │           ├── autores/
│   │           └── equipo/
│   ├── templates/
│   │   └── equipo/
│   │       └── nosotros.html
│   ├── __init__.py
│   ├── admin.py
│   ├── apps.py
│   ├── models.py
│   ├── tests.py
│   ├── urls.py
│   └── views.py
├── home/
│   ├── migrations/
│   │   ├── __init__.py
│   │   └── 0001_initial.py ... 0008_alter_bannercarrusel_descripcion_and_more.py
│   ├── static/
│   │   ├── assets/
│   │   │   └── doc/
│   │   └── home/
│   │       ├── css/
│   │       │   ├── carrusel_hero.css
│   │       │   ├── panel_categorias.css
│   │       │   └── seccion_autores.css
│   │       └── noticias/
│   ├── templates/
│   │   ├── home/
│   │   │   ├── index.html
│   │   │   └── seccion_autores.html
│   │   └── includes/
│   │       ├── carrusel_hero.html
│   │       └── panel_categorias.html
│   ├── __init__.py
│   ├── admin.py
│   ├── apps.py
│   ├── models.py
│   ├── tests.py
│   ├── urls.py
│   └── views.py
├── media/
│   ├── autores/
│   ├── carrusel/pdfs/
│   ├── home/
│   │   ├── hero/documentos/
│   │   └── premios/pdf/
│   ├── libros/hero/
│   ├── noticias/
│   │   ├── galeria/ (documentos/, imagenes/, videos/)
│   │   └── portadas/
│   ├── premios_carrusel/
│   └── team/
├── noticias/
│   ├── migrations/
│   │   ├── __init__.py
│   │   └── 0001_initial.py ... 0006_alter_noticia_resumen_alter_noticia_titulo.py
│   ├── static/
│   │   └── noticias/
│   │       ├── css/
│   │       │   ├── carrusel_hero.css
│   │       │   ├── libros_noticias_lateral.css
│   │       │   ├── listado.css
│   │       │   ├── listado_inicio.css
│   │       │   ├── noticia_detalle.css
│   │       │   └── premios_carrusel.css
│   │       └── js/
│   │           ├── listado_inicio.js
│   │           └── noticia_detalle.js
│   ├── templates/
│   │   └── noticias/
│   │       ├── libros_noticias_lateral.html
│   │       ├── listado.html
│   │       ├── listado_inicio.html
│   │       ├── noticia_detalle.html
│   │       └── premios_carrusel.html
│   ├── __init__.py
│   ├── admin.py
│   ├── apps.py
│   ├── forms.py
│   ├── models.py
│   ├── tests.py
│   ├── urls.py
│   └── views.py
├── .gitignore
├── esquema_workbench.sql
├── generar_esquema.py
├── manage.py
├── README.md
└── requirements.txt
```

---

## 2. Arquitectura de estilos (CSS y atomicidad)

### 2.1 Inventario completo de archivos CSS (25 archivos)

| Capa / App | Archivo | Rol exacto |
|---|---|---|
| **Core (Global)** | `core/static/css/var.css` | Única fuente de verdad de tokens primitivos (`--pr-*`), sombras, tipografías y variables semánticas por tema (`light` / `dark`). |
| **Core (Global)** | `core/static/css/body.css` | Reset ligero del `body`, responsividad base de `img/svg/video` y escalado tipográfico móvil de `.bev-display-4`, `.bev-section-title`, `.bev-lead`. |
| **Core (Global)** | `core/static/css/components.css` | Componentes transversales: `.bev-section-tag`, `.bev-divider`, `.bev-etiqueta*`, botones `.bev-btn-gold` / `.bev-btn-outline`, `.bev-container` y `.bev-toast-container`. |
| **Core (Global)** | `core/static/css/components/topbar.css` | Barra superior de contacto, marca y enlace de Instagram. |
| **Core (Global)** | `core/static/css/components/navbar.css` | Navegación principal sticky, logos desktop/mobile, separadores de enlaces, badge del carrito y menú colapsable móvil. |
| **Core (Global)** | `core/static/css/components/footer.css` | Pie de página editorial, enlaces, copyright y override para modo oscuro. |
| **Core (Global)** | `core/static/css/panel_accesibilidad.css` | Botón flotante de accesibilidad, botones del offcanvas, clases globales `.modo-grises` y `.texto-accesible` (además define `.bev-categorias-titulo`). |
| **Home** | `home/static/home/css/carrusel_hero.css` | Carrusel principal del inicio (`.bev-carousel-custom`, `.bev-slide`, flechas `.bev-hero-nav`, responsive de `420px` a `2200px`). |
| **Home** | `home/static/home/css/panel_categorias.css` | Barra lateral izquierda de filtros de categorías del catálogo (lista vertical en desktop, scroll horizontal en `<992px`). |
| **Home** | `home/static/home/css/seccion_autores.css` | Grid de autores en la página de inicio con avatar circular solapado sobre tarjeta de información. |
| **Catálogo** | `catalogo/static/catalogo/css/librosseccion.css` | Contenedor principal de la sección "Nuestras Novelas", título, línea divisoria y sticky del sidebar derecho. |
| **Catálogo** | `catalogo/static/catalogo/css/libros_grid.css` | Reglas mínimas de ancho y grid de 4 columnas (`.libros-main`, `.libros-grid`). |
| **Catálogo** | `catalogo/static/catalogo/css/libro_card.css` | Tarjeta atómica de libro en BEM (`.libro-card`, portada 2:3, overlay con acciones, cinta/etiqueta con `clip-path`, título y precio). |
| **Catálogo** | `catalogo/static/catalogo/css/libros_contacto_form.css` | Formulario de contacto embebido en el sidebar derecho del catálogo y regla `position: sticky` para `.bev-sticky`. |
| **Catálogo** | `catalogo/static/catalogo/css/libro_detalle.css` | Vista individual del libro: layout en 2 columnas, portada sticky, ficha técnica (`.bev-tech-sheet`), cita, descripción y bloque del autor. |
| **Catálogo** | `catalogo/static/catalogo/css/autor_detalle.css` | Vista de perfil del autor: cabecera con avatar solapado (`.autor-info-card`), biografía y listado de obras. |
| **Carrito** | `carrito/static/carrito/css/carrito.css` | Tabla del carrito, totales, botones de eliminar y acciones de checkout (WhatsApp, Gmail, llamada). *Se carga también en `index.html`.* |
| **Contacto** | `contacto/static/contacto/css/contacto.css` | Página dedicada de contacto: tarjetas de datos de la editorial, inputs del formulario Django y mensajes de feedback. |
| **Equipo** | `equipo/static/equipo/css/nosotros.css` | Página "Nosotros": tarjeta "¿Quiénes somos?" con sello de agua y tarjetas de miembros del equipo (`.bev-team-card`). |
| **Noticias** | `noticias/static/noticias/css/listado.css` | Página `/noticias/`: botones de filtro (`.bev-filtro`), tarjetas de noticias y badges por código de categoría (`.bev-cat-eve`, etc.). |
| **Noticias** | `noticias/static/noticias/css/listado_inicio.css` | Carrusel horizontal de "Novedades y Eventos" en el `index.html` (scroll-snap y botones de navegación). |
| **Noticias** | `noticias/static/noticias/css/noticia_detalle.css` | Vista detalle de noticia: artículo, galería de imágenes/videos/documentos (GLightbox) y sección de participantes con roles. |
| **Noticias** | `noticias/static/noticias/css/libros_noticias_lateral.css` | Mini-tarjetas de noticias para el sidebar lateral (actualmente comentado en `libros_seccion.html`). |
| **Noticias** | `noticias/static/noticias/css/premios_carrusel.css` | Carrusel de premios en BEM (`.bev-premios-carrusel__*`) con `aspect-ratio: 1943 / 1637` (parcial sin incluir actualmente en `index.html`). |
| **Noticias** | `noticias/static/noticias/css/carrusel_hero.css` | Versión alternativa/legada del carrusel hero con altura fija `clamp()` (no está referenciado en plantillas activas). |

### 2.2 Centralización de tokens / variables CSS

Existe una **centralización explícita** en `core/static/css/var.css`, organizada en dos niveles: **primitivos (`--pr-*`)** y **semánticos por tema**.

#### Tokens definidos en `:root`

* **Colores primitivos**:
  * Claros / neutros: `--pr-white`, `--pr-gray-50`, `--pr-gray-100`, `--pr-gray-200`, `--pr-gray-400`, `--pr-gray-1000`, `--pr-black`, `--pr-black-1100`, `--res-font-3000`.
  * Acentos / marca: `--pr-gray-1200` (`#F23838`), `--pr-gray-1400` (`#BBD679`), `--pr-gray-1500` (`#182B3A`).
  * Superficies oscuras: `--pr-dark-900` (`#141414`), `--pr-dark-800` (`#19191A`), `--pr-dark-700` (`#171717`).
  * Pruebas: `--pr-test-red`, `--pr-test-pink`, `--pr-test-blue`, `--pr-test-red-2`, `--pr-test-black`.
* **Etiquetas de libros e iconos de dominio**:
  * `--pr-etiqueta-preventa`, `--pr-etiqueta-nuevo`, `--pr-etiqueta-descuento`, `--pr-etiqueta-destacado`.
  * `--pr-icono-whatsapp`, `--wa-green`, `--wa-green-hover`, `--wa-green-strong`, `--wa-green-soft`, `--wa-green-shadow`, `--discount-green`.
  * Estados de error: `--status-error-bg`, `--status-error-border`, `--status-error-text`.
* **Transparencias y sombras**:
  * `--pr-glass-dark`, `--pr-glass-dark-08`, `--pr-glass-dark-12`, `--pr-glass-dark-15`, `--pr-glass-dark-28`, `--pr-glass-dark-90`.
  * `--pr-glass-light-08`, `--pr-glass-light-25`, `--pr-glass-light-70`, `--pr-glass-panel`.
  * `--shadow-md`, `--shadow-lg-soft`, `--shadow-xl-soft`, `--shadow-2xl-soft`, `--shadow-strong`, `--shadow-strong-md`.
* **Tipografías**:
  * `--font-display`: `"Playfair Display", serif`
  * `--font-body`: `"Lato", sans-serif`
  * `--font-heading`: `"Libre Baskerville", serif`
  * `--font-family`: `'Open Sans', Arial, sans-serif`
* **Variables semánticas (`:root, [data-bs-theme="light"]` y `[data-bs-theme="dark"]`)**:
  * Fondos: `--bg-body`, `--bg-surface`, `--bg-surface-alt`, `--bg-surface-card`, `--bg-elevated`, `--bg-hover`, `--site-bg-image`, `--bg-patron-volcan`, `--navbar-bg-image-book`.
  * Textos y bordes: `--text-primary`, `--text-body`, `--text-heading`, `--border-soft`.
  * Layout global: `--topbar-bg`, `--topbar-text`, `--topbar-muted`, `--topbar-hover`, `--topbar-border`, `--navbar-text`, `--navbar-accent`, `--navbar-logo-glow`, `--footer-bg`.

#### Vacíos y deuda técnica detectada en variables

* **No existen tokens centralizados** para espaciados, radios de borde ni escala de `z-index` (están definidos manualmente por archivo, ej. `z-index: 1020`, `1050`, `9975`).
* **Referencias a variables eliminadas**: `--pr-gray-900` y `--pr-gray-700` (unificadas en `--pr-black`) aún se referencian en `components.css`, `carrito.css`, `libro_detalle.css`, `listado.css` y `noticia_detalle.css`.
* **Typos / duplicados puntuales**: `var(--navbar)` y `var(--pr-w)` en `navbar.css`; `var(--pr-text-primary)` en `libro_detalle.css`; `var(--font-serif)` en `home/css/carrusel_hero.css`; `--pr-etiqueta-preventa` declarada 3 veces en `var.css`.

### 2.3 Soporte de temas, accesibilidad y media queries

* **Temas claro/oscuro**: Controlado mediante el atributo nativo de Bootstrap `data-bs-theme="light"` / `data-bs-theme="dark"` en `<html>`, gestionado por `core/static/js/panel_accesibilidad.js` con fallback a `prefers-color-scheme: dark` y persistencia en `localStorage` (`bev-tema`).
* **Accesibilidad**: Clases globales aplicadas sobre `<html>` desde `panel_accesibilidad.css`:
  * `.modo-grises` (`filter: grayscale(100%)`), persistida en `bev-grises`.
  * `.texto-accesible` (`font-size: 120%`), persistida en `bev-texto-grande`.
* **Media queries**: **No están centralizadas**. Se declaran dentro de cada archivo CSS por vista/componente, mezclando breakpoints de Bootstrap (`575.98px`/`576px`, `767.98px`/`768px`, `991.98px`/`992px`, `1200px`) con breakpoints personalizados (`360px`, `420px`, `480px`, `2200px`).

### 2.4 Convención de nombres y estilos inline

* **Convención de clases**:
  1. **Prefijo semántico de marca `bev-*`** (patrón dominante): `.bev-navbar`, `.bev-footer`, `.bev-noticia-card`, `.bev-author-profile`, `.bev-carrito-box`.
  2. **BEM (`bloque__elemento--modificador`)** en componentes atómicos recientes: `.libro-card`, `.libro-card__cover`, `.libro-card__etiqueta--pre`, `.bev-premios-carrusel__wrapper`, `.bev-hero-nav--prev`, `.bev-detail-block--under-cover`.
  3. **Utilitarias de Bootstrap 5.3.3** para grid y espaciado (`container`, `row`, `col-*`, `d-flex`, `gap-*`, `mb-*`).
  4. **Prefijo de comportamiento JS**: `.js-btn-carrito` para desacoplar hooks de JavaScript del CSS.
  * *Fugas globales a vigilar*: Varios CSS de vista sobrescriben clases de Bootstrap o etiquetas HTML sin alcance (`.lead`, `.fw-bold`, `.text-muted`, `.mb-4`, `.mb-1`, `.px-0`, `.gy-4`, `p`, `h1`).
* **Estilos inline en HTML** (solo 4 ocurrencias en todo el repositorio):
  1. `core/templates/core/base.html` (L151): `style="display: none; visibility: hidden"` en el `<iframe>` de `<noscript>` de Google Tag Manager.
  2. `equipo/templates/equipo/nosotros.html` (L58): `style="margin-right: 5px"` en el `<svg>` de Instagram.
  3. `noticias/templates/noticias/noticia_detalle.html` (L65): `style="height: 500px; object-fit: cover;"` en imágenes de galería.
  4. `noticias/templates/noticias/noticia_detalle.html` (L120): `style="background-color: var({{ participacion.etiqueta.color_css }}, var(--pr-gray-1500));"` (valor dinámico proveniente de base de datos).

---

## 3. Arquitectura de plantillas (HTML / Django Templates)

### 3.1 Jerarquía de herencia y bloques

Todas las páginas públicas extienden una única plantilla base: `core/templates/core/base.html`.

* **Bloques `{% block %}` definidos en `base.html`** (únicamente 3):
  1. `{% block extra_css %}{% endblock %}` — al cierre de `<head>`, después de los CSS globales.
  2. `{% block content %}{% endblock %}` — entre `includes/navbar.html` e `includes/footer.html`.
  3. `{% block extra_js %}{% endblock %}` — al cierre de `<body>`, después de los JS globales.
  * *Hallazgo relevante*: Varias plantillas hijas declaran `{% block title %}`, `{% block page_title %}`, `{% block description %}` o `{% block meta_description %}` que **no existen como bloques en `base.html`** (la base renderiza variables de contexto `{{ page_title }}` y `{{ description }}`), por lo que esos bloques actualmente se ignoran. Además, hay una etiqueta `</head>` suelta en la línea 28 de `base.html`.

* **Orden exacto de carga de CSS en `base.html`**:
  1. Google Fonts (`Open Sans`, `Libre Baskerville`, `Playfair Display`, `Lato`).
  2. Bootstrap Icons 1.11.3 (CDN jsDelivr).
  3. Bootstrap 5.3.3 CSS (CDN jsDelivr).
  4. `css/var.css` → `css/body.css` → `css/components.css`.
  5. `css/components/topbar.css` → `css/components/navbar.css` → `css/components/footer.css`.
  6. `css/panel_accesibilidad.css`.
  7. `{% block extra_css %}` (estilos de la vista activa).

* **Orden exacto de carga de JS en `base.html`**:
  1. En `<head>`: Google Tag Manager (inline), JSON-LD `Organization` y objeto global `window.CARRITO_URLS` (generado con `{% url %}`).
  2. Al cierre de `<body>`:
     1. `bootstrap.bundle.min.js` (5.3.3 CDN).
     2. `js/panel_accesibilidad.js`.
     3. `carrito/js/carrito.js` (`type="module"`).
     4. `catalogo/js/contacto_mail.js`.
     5. `{% block extra_js %}` (scripts de la vista activa).

### 3.2 Parciales y componentes reutilizables

| Ubicación | Archivo | Rol / Uso |
|---|---|---|
| `core/templates/includes/` | `topbar.html` | Barra superior global (teléfono, correo, enlace a contacto e Instagram). |
| `core/templates/includes/` | `navbar.html` | Navegación principal global + badge `#cartCount`. |
| `core/templates/includes/` | `footer.html` | Pie de página global. |
| `core/templates/includes/` | `panel_accesibilidad.html` | Botón flotante + Bootstrap Offcanvas de accesibilidad. |
| `home/templates/includes/` | `carrusel_hero.html` | Carrusel principal del home (renderiza `banners`). |
| `home/templates/includes/` | `panel_categorias.html` | Filtro lateral de categorías por query param `?categoria=...`. |
| `home/templates/home/` | `seccion_autores.html` | Sección "Nuestros autores" incluida en `home/index.html`. |
| `catalogo/templates/catalogo/includes/` | `libros_seccion.html` | Contenedor de 3 columnas del catálogo (categorías + grid + sidebar). |
| `catalogo/templates/catalogo/includes/` | `libros_grid.html` | Grilla responsive que itera `libros` e incluye `libro_card.html`. |
| `catalogo/templates/catalogo/includes/` | `libro_card.html` | Tarjeta individual atómica de libro. |
| `catalogo/templates/catalogo/includes/` | `libros_contacto_form.html` | Formulario rápido de contacto en sidebar del catálogo. |
| `noticias/templates/noticias/` | `listado_inicio.html` | Carrusel horizontal de noticias incluido en `home/index.html`. |
| `noticias/templates/noticias/` | `libros_noticias_lateral.html` | Sidebar mini de noticias (comentado en `libros_seccion.html`; incluye su propio `<link>` CSS). |
| `noticias/templates/noticias/` | `premios_carrusel.html` | Carrusel de premios (disponible, no incluido actualmente en `index.html`). |

### 3.3 Referencia a archivos estáticos y multimedia

* **Estáticos**: Se referencian con `{% load static %}` y `{% static 'ruta/relativa' %}`.
  * *Excepciones detectadas*: Rutas absolutas en `var.css` (`/static/assets/img/fondos/...`), enlace `/doc/bases.pdf` en `navbar.html` y enlaces de navegación hardcodeados (`/contacto`, `/noticias`, `/carrito`) en lugar de `{% url %}`.
* **Multimedia**: Se referencian siempre con `{{ objeto.campo.url }}` (ej. `libro.imagen.url`, `autor.foto.url`, `banner.archivo_pdf.url`, `item.video_archivo.url`). En producción se sirven mediante Cloudinary (`MediaCloudinaryStorage` para imágenes y `RawMediaCloudinaryStorage` para PDFs/videos/documentos), con `MEDIA_URL = "media/"` para desarrollo local.

---

## 4. Arquitectura de JavaScript

### 4.1 Inventario de archivos JS (8 archivos)

| Archivo | Alcance | Modo de carga | Responsabilidad |
|---|---|---|---|
| `core/static/js/panel_accesibilidad.js` | Global (`base.html`) | Clásico (`DOMContentLoaded`) | Gestiona tema claro/oscuro (`data-bs-theme`), escala de grises, tamaño de texto y persistencia en `localStorage`. |
| `carrito/static/carrito/js/carrito.js` | Global (`base.html`) + duplicado en `libro_detalle.html` | `type="module"` en `base.html` (clásico en `libro_detalle.html`) | Delegación de clicks en `.js-btn-carrito`, `POST` con CSRF a `window.CARRITO_URLS.agregar`, actualización de `#cartCount` y toast `#bevToast`. |
| `catalogo/static/catalogo/js/contacto_mail.js` | Global (`base.html`) | Clásico (`DOMContentLoaded`) | Captura `#btnEnviarLibros` (sidebar) y `#btnEnviarContacto` (página contacto) para abrir un `mailto:` prellenado. |
| `carrito/static/carrito/js/carritopage.js` | Por vista (`carrito.html`) | `type="module"` | Lee `#cartData` (`json_script`), gestiona eliminar ítem / vaciar carrito vía `fetch POST` y delega el checkout a `CheckoutMessenger`. |
| `carrito/static/carrito/js/checkoutMessenger.js` | Módulo importado por `carritopage.js` | ES Module (`export class`) | Clase pura `CheckoutMessenger`: calcula totales, formatea el mensaje de pedido en `es-CO` y genera/abre URLs de WhatsApp y `mailto:`. |
| `catalogo/static/catalogo/js/libro_detalle.js` | Por vista (`libro_detalle.html`) | Clásico (*error*: usa `import` sin `type="module"`) | Intenta importar `agregarAlCarrito` desde `./carrito.js` (ruta y export inexistentes; el botón ya funciona por la delegación global `.js-btn-carrito`). |
| `noticias/static/noticias/js/listado_inicio.js` | Por vista (`index.html`) | Clásico (`DOMContentLoaded`) | Controla los botones `#noticiasPrev` y `#noticiasNext` con `scrollBy` horizontal en `#noticiasCarrusel`. |
| `noticias/static/noticias/js/noticia_detalle.js` | Por vista (`noticia_detalle.html`) | Clásico (`DOMContentLoaded`) | Inicializa la librería externa `GLightbox` sobre `.glightbox` para imágenes y videos de galería. |

* **Librerías externas**: Bootstrap 5.3.3 Bundle (global vía CDN), GLightbox (solo en `noticia_detalle.html` vía CDN) y Google Tag Manager (`async` en `base.html`).
* **Bundler / atributos**: Vanilla JS puro sin bundler ni `package.json`. Ningún script local utiliza `defer`.

### 4.2 Enfoque arquitectónico

Sigue un enfoque **atómico/funcional por módulo** (archivos pequeños de 8 a 67 líneas con responsabilidad única) y **híbrido** en su sistema de carga: combina scripts clásicos con ES Modules (`type="module"` en el flujo de `carrito`). El patrón de referencia a replicar en futuras funcionalidades es `carritopage.js` + `checkoutMessenger.js` + `json_script`.

---

## 5. Estructura Backend (Django)

### 5.1 Configuración (`core/settings.py`) y apps instaladas

* **Archivo de configuración**: Único archivo `core/settings.py` (sin carpeta `settings/`).
* **Apps propias (6)**: `catalogo`, `equipo`, `contacto`, `noticias`, `home`, `carrito`.
* **Apps de terceros / contrib clave**: `cloudinary_storage`, `cloudinary`, `django.contrib.humanize` (usado para `|intcomma` en precios) y `whitenoise.middleware.WhiteNoiseMiddleware`.
* **Variables de entorno y almacenamiento**:
  * Gestionadas con `python-decouple` desde `core/.env` (`SECRET_KEY`, `DEBUG`, `DATABASE_URL`, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS`, `CLOUDINARY_*`).
  * Base de datos vía `dj_database_url.config(...)`.
  * `STORAGES`: `default` → `MediaCloudinaryStorage`; `staticfiles` → `CompressedManifestStaticFilesStorage` (WhiteNoise).
  * Localización: `LANGUAGE_CODE = 'es-co'`, `TIME_ZONE = 'America/Bogota'`, `USE_THOUSAND_SEPARATOR = True`.
  * Estáticos y media: `STATIC_URL = 'static/'`, `STATICFILES_DIRS = [BASE_DIR / "core" / "static"]`, `STATIC_ROOT = BASE_DIR / "staticfiles"`, `MEDIA_URL = "media/"`, `MEDIA_ROOT = BASE_DIR / "media"`.

### 5.2 Enrutamiento (`urls.py`), vistas, modelos y formularios

Todas las vistas son **Function-Based Views (FBV)** y todas las apps definen `app_name`:

| App | Prefijo en `core/urls.py` | Vistas principales | Modelos | Formularios |
|---|---|---|---|---|
| **home** | `""` | `index` (filtra libros por `?categoria=`, carga banners, slides, premios, 4 noticias y 6 autores) | `PremiosCarrusel`, `SlideHero`, `FraseEditorial`, `BannerCarrusel` | — |
| **catalogo** | `"catalogo/"` | `lista_libros`, `detalle_libro` (por `slug`), `detalle_autor` (por `pk`) | `Autor`, `Libro` (`TextChoices`: `Formato`, `Genero`, `Etiqueta`) | — |
| **carrito** | `"carrito/"` | `ver_carrito`, `agregar_al_carrito`, `eliminar_del_carrito`, `vaciar_carrito` (sesión + JSON API) | *(sin modelos; estado en sesión)* | — |
| **contacto** | `"contacto/"` | `contacto` (procesa `POST` y guarda en BD) | `MensajeEditorial` | `ContactoForm` (`ModelForm` con clases `bev-form-input`) |
| **equipo** | `""` (`nosotros/`) | `nosotros` | `MiembroEquipo` | — |
| **noticias** | `"noticias/"` | `lista`, `detalle` (`prefetch_related` de álbumes, multimedia y participaciones) | `Noticia`, `AlbumGaleria`, `MultimediaGaleria`, `EtiquetaRol`, `Participacion` | `AlbumAdminForm` (subida múltiple en Admin) |
| **auth** | `"cuentas/"` | `django.contrib.auth.urls` | — | — |

### 5.3 Configuración de despliegue

* Existe `requirements.txt` preparado para despliegue en PaaS (`Django==6.1.1`, `gunicorn`, `whitenoise`, `psycopg2-binary`, `dj-database-url`, `cloudinary`, `django-cloudinary-storage`, `python-decouple`).
* **No existen** archivos de plataforma o CI/CD (`vercel.json`, `Procfile`, `Dockerfile`, `render.yaml`, `.github/workflows/`). En la raíz se conservan utilidades de esquema de base de datos (`generar_esquema.py`, `esquema_workbench.sql`).

---

## 6. Contrato de convenciones actuales (Reglas a respetar)

1. **Tokens primero en `var.css`, nunca colores fijos en componentes**: Todo color, superficie, borde, tipografía o sombra reutilizable debe declararse en `core/static/css/var.css` (primitivo `--pr-*` + mapeo semántico en `:root, [data-bs-theme="light"]` y `[data-bs-theme="dark"]`) para garantizar compatibilidad automática con modo claro y oscuro.
2. **Aislamiento de CSS por app y prohibición de sobrescribir utilidades globales**: Los estilos transversales van en `core/static/css/` (y `components/`); los estilos de una vista o componente específico van en `<app>/static/<app>/css/<componente>.css` y se cargan únicamente vía `{% block extra_css %}`. No sobrescribir selectores globales (`p`, `h1`, `.lead`, `.fw-bold`, `.text-muted`, `.mb-*`) dentro de hojas de vista.
3. **Nomenclatura `bev-*` + BEM para componentes nuevos y `.js-*` para hooks**: Todas las clases propias deben llevar el prefijo de proyecto `bev-` (o el nombre del componente atómico en BEM como `libro-card__elemento--modificador`). Todo selector consumido por JavaScript debe usar prefijo `.js-*` o un `id` explícito, desacoplado de las clases visuales.
4. **Plantillas bajo `core/base.html` y parciales en `includes/`**: Toda vista completa debe extender `core/base.html` usando exclusivamente los bloques definidos (`extra_css`, `content`, `extra_js`). Todo fragmento reutilizable debe ubicarse en `core/templates/includes/` (si es global) o en `<app>/templates/<app>/includes/` (si pertenece a un dominio), sin estilos inline salvo valores dinámicos provenientes de la base de datos.
5. **JavaScript atómico, sin duplicar cargas y con ES Modules para lógica con estado**: Cada archivo JS debe resolver una sola responsabilidad y vivir en `<app>/static/<app>/js/` (o `core/static/js/` si es global). Los scripts específicos de vista se cargan solo en `{% block extra_js %}` (nunca duplicar scripts ya incluidos en `base.html`), recibiendo datos desde Django vía `json_script` o `data-*` y declarando `type="module"` cuando se use `import`/`export`.
6. **Referencias estáticas y multimedia siempre por tags/propiedades de Django**: Todo activo estático en HTML debe cargarse con `{% static '...' %}` y toda ruta interna con `{% url 'app_name:nombre' %}` (evitando rutas hardcodeadas). Todo archivo subido por usuarios/admin debe renderizarse con `.url` y utilizar `RawMediaCloudinaryStorage()` para archivos no-imagen (PDF, video, documentos).
7. **Fronteras estrictas entre apps Django**: Cada dominio mantiene sus propios `models.py`, `views.py` (FBV optimizadas con `select_related`/`prefetch_related`), `urls.py` con `app_name`, `forms.py`, `templates/<app>/` y `static/<app>/`. La app `home` actúa exclusivamente como orquestador de la portada consumiendo modelos de `catalogo` y `noticias` sin duplicar lógica de negocio.
