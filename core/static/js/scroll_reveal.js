document.documentElement.classList.add('js-ready');

document.addEventListener('DOMContentLoaded', () => {
  const elementos = document.querySelectorAll('.js-reveal');
  const prefiereMovimientoReducido = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  if (elementos.length) {
    if (!('IntersectionObserver' in window) || prefiereMovimientoReducido) {
      elementos.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const delay = el.dataset.revealDelay;
            if (delay) {
              el.style.transitionDelay = `${delay}ms`;
            }
            el.classList.add('is-visible');
            obs.unobserve(el);
          });
        },
        {
          threshold: 0.12,
          rootMargin: '0px 0px -40px 0px',
        }
      );

      elementos.forEach((el) => observer.observe(el));
    }
  }

  const progressBar = document.querySelector('.js-scroll-progress');
  const navbar = document.querySelector('.bev-navbar');
  let rafId = null;

  const actualizarScrollUI = () => {
    rafId = null;
    const scrollY = window.scrollY || window.pageYOffset;

    if (navbar) {
      navbar.classList.toggle('is-scrolled', scrollY > 40);
    }

    if (progressBar) {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const progreso =
        maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      progressBar.style.transform = `scaleX(${progreso})`;
    }
  };

  const onScroll = () => {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(actualizarScrollUI);
  };

  if (progressBar || navbar) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    actualizarScrollUI();
  }

  // Controlador seguro de transición de salida para navegadores sin View Transitions nativas
  const pageShell = document.querySelector('.bev-page-shell');
  window.addEventListener('pageshow', () => {
    pageShell?.classList.remove('is-leaving');
  });

  const soportaViewTransitions =
    'startViewTransition' in document ||
    (typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('view-transition-name', 'none'));

  if (pageShell && !soportaViewTransitions && !prefiereMovimientoReducido) {
    document.addEventListener('click', (e) => {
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

      const link = e.target.closest('a[href]');
      if (!link) return;

      const rawHref = link.getAttribute('href') || '';
      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:') ||
        rawHref.startsWith('javascript:') ||
        link.target === '_blank' ||
        link.hasAttribute('download') ||
        link.hasAttribute('data-no-transition') ||
        link.classList.contains('js-categoria-link') ||
        link.classList.contains('glightbox')
      ) {
        return;
      }

      let destino;
      try {
        destino = new URL(link.href, window.location.href);
      } catch (_err) {
        return;
      }

      if (destino.origin !== window.location.origin) return;

      const mismaRutaConHash =
        destino.pathname === window.location.pathname &&
        destino.search === window.location.search &&
        Boolean(destino.hash);
      if (mismaRutaConHash) return;

      e.preventDefault();
      pageShell.classList.add('is-leaving');
      window.setTimeout(() => {
        window.location.href = destino.href;
      }, 160);
    });
  }
});
