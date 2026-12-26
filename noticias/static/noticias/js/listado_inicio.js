document.addEventListener("DOMContentLoaded", () => {
  const carrusel = document.getElementById("noticiasCarrusel");
  const btnPrev = document.getElementById("noticiasPrev");
  const btnNext = document.getElementById("noticiasNext");
  const progressBar = document.querySelector(".js-noticias-progress");
  if (!carrusel || !btnPrev || !btnNext) return;

  const prefiereMovimientoReducido = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const scrollBehavior = prefiereMovimientoReducido ? "auto" : "smooth";

  const obtenerPasoTarjeta = () => {
    const primeraTarjeta = carrusel.querySelector(".bev-noticia-item");
    if (!primeraTarjeta) return 368;
    const estilos = window.getComputedStyle(carrusel);
    const gap = parseFloat(estilos.columnGap || estilos.gap) || 0;
    return Math.round(primeraTarjeta.getBoundingClientRect().width + gap);
  };

  let rafId = null;

  const sincronizarControles = () => {
    rafId = null;
    const maxScroll = Math.max(0, carrusel.scrollWidth - carrusel.clientWidth);
    const scrollLeft = carrusel.scrollLeft;

    const alInicio = scrollLeft <= 2;
    const alFinal = maxScroll <= 2 || scrollLeft >= maxScroll - 2;

    btnPrev.disabled = alInicio;
    btnPrev.classList.toggle("is-disabled", alInicio);

    btnNext.disabled = alFinal;
    btnNext.classList.toggle("is-disabled", alFinal);

    if (progressBar) {
      const minVisible =
        carrusel.scrollWidth > 0
          ? Math.min(1, Math.max(0.18, carrusel.clientWidth / carrusel.scrollWidth))
          : 1;
      const ratio = maxScroll > 2 ? Math.min(1, Math.max(0, scrollLeft / maxScroll)) : 1;
      const escala = minVisible + ratio * (1 - minVisible);
      progressBar.style.transform = `scaleX(${escala})`;
    }
  };

  const programarActualizacion = () => {
    if (rafId !== null) return;
    rafId = window.requestAnimationFrame(sincronizarControles);
  };

  btnPrev.addEventListener("click", () => {
    carrusel.scrollBy({ left: -obtenerPasoTarjeta(), behavior: scrollBehavior });
  });

  btnNext.addEventListener("click", () => {
    carrusel.scrollBy({ left: obtenerPasoTarjeta(), behavior: scrollBehavior });
  });

  carrusel.addEventListener("scroll", programarActualizacion, { passive: true });
  window.addEventListener("resize", programarActualizacion, { passive: true });
  sincronizarControles();
});