# 🌋 Bajo el Volcán Ediciones — Web & CMS

[![Sitio en Producción](https://img.shields.io/badge/Sitio_en_Producción-bajoelvolcanediciones.com-b22222?style=for-the-badge&logo=googlechrome&logoColor=white)](https://bajoelvolcanediciones.com)
[![Django](https://img.shields.io/badge/Django-092E20?style=for-the-badge&logo=django&logoColor=white)](https://www.djangoproject.com/)
[![PostgreSQL](https://img.shields.io/badge/Neon_PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Render](https://img.shields.io/badge/Render-000000?style=for-the-badge&logo=render&logoColor=white)](https://render.com/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com/)

Plataforma web oficial y sistema de gestión de contenidos (CMS) de la editorial literaria **Bajo el Volcán Ediciones**, actualmente **desplegada en producción**.

🔗 **Visitar sitio web en vivo:** [https://bajoelvolcanediciones.com](https://bajoelvolcanediciones.com)

---

## 📖 Sobre el Proyecto

Refactorización y migración del sitio web estático original (Astro + JSON) hacia una arquitectura backend dinámica y escalable con **Django** y **PostgreSQL**, conservando y evolucionando la identidad visual editorial.

A través de un panel administrativo (**Django Admin**), el equipo editorial gestiona de forma autónoma:

* 📚 **Catálogo de Libros:** portadas, sinopsis, precios, categorías, preventas y títulos destacados.
* ✍️ **Perfiles de Autores:** biografías y obras vinculadas.
* 📰 **Novedades, Eventos y Galerías:** publicaciones editoriales, convocatorias, lanzamientos y galerías fotográficas por evento.
* 🎞️ **Carrusel Principal Dinámico:** banners promocionales administrables desde el backend.
* 📩 **Contacto Directo:** formulario integrado y acceso directo a WhatsApp.
* 🎨 **Accesibilidad y Temas:** soporte para modo claro, modo oscuro y escala de grises mediante variables CSS centralizadas.

---

## 🛠️ Stack Tecnológico e Infraestructura en Producción

| Capa | Tecnología | Uso en el proyecto |
| :--- | :--- | :--- |
| **Backend** | Python, Django | Lógica de negocio, vistas, modelos y panel CMS |
| **Frontend** | HTML5, CSS3, JavaScript, Bootstrap | Plantillas Django, diseño responsive y sistema de temas |
| **Base de Datos** | PostgreSQL (Neon DB) | Base de datos relacional gestionada en la nube |
| **Almacenamiento Media** | Cloudinary | Hospedaje y entrega optimizada de portadas, banners y galerías |
| **Despliegue (PaaS)** | Render (`render.yaml` / `build.sh`) | Servidor de producción con despliegue continuo desde GitHub |
| **Dominio y DNS** | Hostinger | Gestión de dominio personalizado (`bajoelvolcanediciones.com`) |

---

## 🗂️ Estructura General del Proyecto

```text
Bajo-el-volc-n-ediciones-Django/
├── core/                  # Configuración principal de Django (settings, urls, wsgi)
├── home/                  # Portada, carrusel principal y vistas generales
├── catalogo/              # Modelos y vistas de libros, categorías y autores
├── noticias/              # Novedades, eventos y galerías fotográficas
├── contacto/              # Formulario de contacto y mensajería
├── templates/             # Plantillas base y componentes compartidos
├── static/                # Hojas de estilo CSS (variables y módulos), JS e imágenes locales
├── build.sh               # Script de compilación y recolección de estáticos para Render
├── render.yaml            # Configuración de infraestructura como código en Render
├── requirements.txt       # Dependencias de Python
└── manage.py              # CLI de administración de Django
