document.addEventListener('DOMContentLoaded', () => {
  const container =
    document.getElementById('bevLibrosGridContainer') ||
    document.querySelector('[data-libros-container]');
  const listaCategorias = document.getElementById('listaCategorias');

  if (!container || !listaCategorias) return;

  const links = Array.from(
    listaCategorias.querySelectorAll('.js-categoria-link')
  );
  if (!links.length) return;

  const categoriasValidas = new Set(
    links.map((link) => link.dataset.categoria).filter(Boolean)
  );
  const prefiereMovimientoReducido = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  let activeController = null;

  function obtenerCategoriaDeUrl(urlObj) {
    const param = urlObj.searchParams.get('categoria');
    if (param && categoriasValidas.has(param)) {
      return param;
    }
    return 'todos';
  }

  function actualizarCategoriaActiva(categoriaObjetivo) {
    for (const link of links) {
      const esActiva = link.dataset.categoria === categoriaObjetivo;
      const item = link.closest('.bev-categoria-item');
      if (item) {
        item.classList.toggle('activo', esActiva);
      }
      link.classList.toggle('is-active', esActiva);
      if (esActiva) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    }
  }

  function revelarTarjetas(scope) {
    const elementos = scope.querySelectorAll('.js-reveal');
    if (!elementos.length) return;

    if (prefiereMovimientoReducido) {
      elementos.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    elementos.forEach((el) => {
      const delay = el.dataset.revealDelay;
      if (delay) {
        el.style.transitionDelay = `${delay}ms`;
      }
    });

    void scope.offsetWidth;
    window.requestAnimationFrame(() => {
      elementos.forEach((el) => el.classList.add('is-visible'));
    });
  }

  async function cargarCategoria(urlHref, { actualizarHistorial = true } = {}) {
    let destinoUrl;
    try {
      destinoUrl = new URL(urlHref, window.location.href);
    } catch (_err) {
      return;
    }

    const categoriaObjetivo = obtenerCategoriaDeUrl(destinoUrl);

    // Respuesta visual inmediata (0 ms)
    actualizarCategoriaActiva(categoriaObjetivo);

    const alturaActual = container.offsetHeight;
    if (alturaActual > 0) {
      container.style.minHeight = `${alturaActual}px`;
    }
    container.classList.add('is-loading');
    container.setAttribute('aria-busy', 'true');

    if (activeController) {
      activeController.abort();
    }
    const controller = new AbortController();
    activeController = controller;

    try {
      const response = await fetch(destinoUrl.toString(), {
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const html = await response.text();
      if (controller !== activeController) return;

      container.innerHTML = html;
      revelarTarjetas(container);

      container.classList.remove('is-loading');
      container.removeAttribute('aria-busy');
      container.style.minHeight = '';
      activeController = null;

      if (actualizarHistorial) {
        window.history.pushState(
          { categoriaUrl: destinoUrl.href },
          '',
          destinoUrl.href
        );
      }

      // Recalcula la barra de avance de scroll ante cambios de altura
      window.dispatchEvent(new Event('resize'));

      // Si el usuario filtró desde arriba (viendo el hero) y el catálogo está fuera de la vista superior, desplaza suavemente
      if (actualizarHistorial) {
        const rect = container.getBoundingClientRect();
        const fueraDeVistaSuperior =
          rect.top > window.innerHeight * 0.55 || rect.bottom < 120;
        if (fueraDeVistaSuperior) {
          const destinoScroll =
            document.getElementById('seccionNuestrasNovelas') || container;
          destinoScroll.scrollIntoView({
            behavior: prefiereMovimientoReducido ? 'auto' : 'smooth',
            block: 'start',
          });
        }
      }
    } catch (err) {
      if (err && err.name === 'AbortError') {
        return;
      }
      window.location.assign(destinoUrl.href);
    }
  }

  listaCategorias.addEventListener('click', (e) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }

    const link = e.target.closest('.js-categoria-link');
    if (!link) return;

    const rawHref = link.getAttribute('href');
    if (!rawHref) return;

    e.preventDefault();

    const destinoUrl = new URL(rawHref, window.location.href);
    const categoriaActual = obtenerCategoriaDeUrl(
      new URL(window.location.href)
    );
    const categoriaDestino = obtenerCategoriaDeUrl(destinoUrl);

    if (categoriaDestino === categoriaActual && !activeController) {
      return;
    }

    cargarCategoria(destinoUrl.href, { actualizarHistorial: true });
  });

  window.addEventListener('popstate', (e) => {
    const destinoHref = e.state?.categoriaUrl || window.location.href;
    let destinoUrl;
    try {
      destinoUrl = new URL(destinoHref, window.location.href);
    } catch (_err) {
      return;
    }

    if (destinoUrl.pathname !== window.location.pathname) return;

    cargarCategoria(destinoUrl.href, { actualizarHistorial: false });
  });
});
