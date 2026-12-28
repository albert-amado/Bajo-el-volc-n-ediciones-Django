# Reglas del Proyecto — Bajo el Volcán Ediciones

## 1. Lectura previa y alcance estricto
- **Leer `README.md` primero:** Antes de proponer o escribir código en cualquier tarea nueva, lee `README.md` para respetar la estructura de carpetas, convenciones, stack y flujo de trabajo del proyecto.
- **Inspeccionar antes de editar:** Revisa los archivos existentes (`models.py`, templates, hojas CSS y JS) para trabajar sobre los selectores, variables y lógica actuales sin duplicar código.
- **Solo lo solicitado:** Implementa únicamente lo que se pidió en el prompt. No refactorices, renombres ni modifiques componentes, rutas o estilos ajenos a la tarea actual.

## 2. Código modular, limpio y fragmentado
- Mantén responsabilidades separadas: divide CSS, JS y plantillas en módulos o parciales coherentes en lugar de acumular código en archivos monolíticos.
- Evita estilos en línea (`style="..."`) y hacks con `!important` salvo que sea estrictamente necesario y justificado.
- Elimina reglas muertas o duplicadas únicamente dentro del componente que estés tocando.

## 3. Integridad de Django, Admin y Cloudinary
- Nunca rompas etiquetas de Django (`{% ... %}`, `{{ ... }}`), rutas `{% url %}` ni enlaces de medios/imágenes servidos desde **Cloudinary**.
- **Archivos estáticos:** referencia CSS, JS e imágenes locales siempre con `{% static %}` para no romper el despliegue en Render.
- Si modificas un bloque alimentado por el panel de **Django Admin** (carrusel, libros, noticias, galería), inspecciona primero `models.py` para usar los nombres exactos de los campos y conserva renderizado condicional (`{% if ... %}`) para no ocultar datos configurados por el administrador.
- Respeta la configuración de producción (Neon DB PostgreSQL, Render, `ALLOWED_HOSTS`, `CSRF_TRUSTED_ORIGINS` y variables de entorno `.env`); nunca expongas secretos ni credenciales en el código.

## 4. Identidad visual y soporte de temas
- Usa siempre las **variables CSS existentes** del proyecto; no escribas colores fijos que rompan la legibilidad.
- Todo cambio visual debe funcionar correctamente en los tres modos: **claro, oscuro y escala de grises**.
- Respeta la identidad editorial del sitio (tipografía serif en títulos, sans-serif legible en cuerpo, acento rojo de marca, líneas divisorias limpias de `1px`) y evita efectos innecesarios que choquen con esa estética.

## 5. Estándar Responsive obligatorio
- Todo componente nuevo o modificado debe adaptarse limpiamente a **móvil (`375px`)**, **tablet (`768px`)** y **laptop/escritorio (`1366px+`)**.
- Cero scroll horizontal accidental (`overflow-x`): corrige la causa raíz del desbordamiento en lugar de ocultarlo a ciegas.
- Asegura que imágenes, portadas y modales/lightboxes respeten límites responsivos (`max-width`, `max-height`, `aspect-ratio`, `object-fit`) y que el contenido superior nunca quede tapado por la barra de navegación fija.
- En móvil, desactiva o suaviza efectos 3D/transformaciones que generen desbordamiento y mantén botones y controles táctiles cómodos.

## 6. Flujo de trabajo y cierre de cada tarea
- **Entorno local:** Windows (PowerShell) con `.venv`; nunca ejecutes comandos destructivos de base de datos ni toques producción (Neon DB) sin confirmación explícita.
- **Control de Git:** trabaja respetando la rama activa (`desarrollo`) sin asumir despliegue directo a `main`; nunca ejecutes `git commit`, `git push` ni merge a `main` automáticamente y deja siempre los cambios listos en `desarrollo` para revisión.
- **Idioma:** responde y comenta el código siempre en español.
- Al finalizar cada tarea, entrega siempre un reporte breve con:
  1. **Archivos exactos modificados o creados.**
  2. **Causa raíz** (si fue una corrección de error).
  3. **Lista rápida de verificación** (qué revisar en DevTools en `375px`, `768px` y `1366px`, y en modo claro/oscuro antes de hacer commit/push).
