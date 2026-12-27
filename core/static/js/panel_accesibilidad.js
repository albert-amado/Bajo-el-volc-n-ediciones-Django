function inicializarAccesibilidad() {
  const html = document.documentElement;

  const root = document.getElementById("bevA11yRoot");
  const trigger = document.getElementById("bevA11yTrigger");
  const panel = document.getElementById("bevA11yPanel");
  const closeBtn = document.getElementById("bevA11yClose");
  const readingGuide = document.getElementById("bevReadingGuide");

  if (!root || !trigger || !panel) return;

  const cornerButtons = Array.from(root.querySelectorAll(".js-a11y-corner"));
  const cbButtons = Array.from(root.querySelectorAll(".js-a11y-cb"));

  const btnFontDown = document.getElementById("btnTextoDisminuir");
  const btnFontUp = document.getElementById("btnTextoAumentar");
  const fontPctEl = document.getElementById("bevA11yFontPct");

  const btnModoOscuro = document.getElementById("btnModoOscuro");
  const btnAltoContraste = document.getElementById("btnAltoContraste");
  const btnModoGrises = document.getElementById("btnModoGrises");
  const btnGuiaLectura = document.getElementById("btnGuiaLectura");
  const btnResaltarEnlaces = document.getElementById("btnResaltarEnlaces");
  const btnPausarAnimaciones = document.getElementById("btnPausarAnimaciones");
  const btnRestablecer = document.getElementById("btnRestablecer");

  const POSICIONES_VALIDAS = [
    "bottom-right",
    "bottom-left",
    "top-right",
    "top-left",
  ];
  const MODOS_CB_VALIDOS = ["normal", "protanopia", "deuteranopia", "tritanopia"];
  const FONT_STEPS = [85, 90, 100, 110, 120, 130, 135];
  const GUIDE_HALF_HEIGHT = 17;

  const STORAGE_KEYS = {
    tema: "bev-tema",
    grises: "bev-grises",
    textoLegado: "bev-texto-grande",
    contraste: "bev-a11y-contrast",
    daltonismo: "bev-a11y-colorblind",
    fontPct: "bev-a11y-font",
    guia: "bev-a11y-guide",
    enlaces: "bev-a11y-links",
    animaciones: "bev-a11y-motion",
    posicion: "bev-a11y-position",
  };

  let fontPctActual = 100;
  let guideActive = false;
  let guideRafId = null;
  let guideTargetY = Math.round(window.innerHeight / 2);

  function leerStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch (_err) {
      return null;
    }
  }

  function escribirStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (_err) {
      // Ignora cuotas o navegación privada estricta
    }
  }

  function eliminarStorage(key) {
    try {
      localStorage.removeItem(key);
    } catch (_err) {
      // Ignora errores de almacenamiento
    }
  }

  function abrirPanel() {
    panel.hidden = false;
    window.requestAnimationFrame(() => {
      panel.classList.add("is-open");
    });
    trigger.setAttribute("aria-expanded", "true");
  }

  function cerrarPanel({ devolverFoco = false } = {}) {
    panel.classList.remove("is-open");
    panel.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    if (devolverFoco) {
      trigger.focus();
    }
  }

  function estaAbiertoPanel() {
    return !panel.hidden;
  }

  function actualizarIndicadorHerramientasActivas() {
    const tieneActivas =
      html.getAttribute("data-a11y-contrast") === "high" ||
      html.classList.contains("modo-grises") ||
      html.classList.contains("a11y-highlight-links") ||
      html.classList.contains("a11y-reduce-motion") ||
      guideActive ||
      Boolean(html.getAttribute("data-a11y-colorblind")) ||
      fontPctActual !== 100;

    root.classList.toggle("has-active-tools", tieneActivas);
  }

  function aplicarPosicion(posicion, { guardar = true } = {}) {
    const valida = POSICIONES_VALIDAS.includes(posicion)
      ? posicion
      : "bottom-right";

    for (const pos of POSICIONES_VALIDAS) {
      root.classList.remove(`bev-a11y--${pos}`);
    }
    root.classList.add(`bev-a11y--${valida}`);
    root.dataset.position = valida;

    for (const btn of cornerButtons) {
      const activo = btn.dataset.corner === valida;
      btn.classList.toggle("is-active", activo);
      btn.setAttribute("aria-pressed", String(activo));
    }

    if (guardar) {
      escribirStorage(STORAGE_KEYS.posicion, valida);
    }
  }

  function aplicarTema(tema, { guardar = true } = {}) {
    const modo = tema === "dark" ? "dark" : "light";
    html.setAttribute("data-bs-theme", modo);
    if (btnModoOscuro) {
      btnModoOscuro.setAttribute("aria-pressed", String(modo === "dark"));
    }
    if (guardar) {
      escribirStorage(STORAGE_KEYS.tema, modo);
    }
  }

  function aplicarAltoContraste(activo, { guardar = true } = {}) {
    if (activo) {
      html.setAttribute("data-a11y-contrast", "high");
    } else {
      html.removeAttribute("data-a11y-contrast");
    }
    if (btnAltoContraste) {
      btnAltoContraste.setAttribute("aria-pressed", String(Boolean(activo)));
    }
    if (guardar) {
      escribirStorage(STORAGE_KEYS.contraste, activo ? "high" : "normal");
    }
    actualizarIndicadorHerramientasActivas();
  }

  function aplicarGrises(activo, { guardar = true } = {}) {
    html.classList.toggle("modo-grises", Boolean(activo));
    if (btnModoGrises) {
      btnModoGrises.setAttribute("aria-pressed", String(Boolean(activo)));
    }
    if (guardar) {
      escribirStorage(STORAGE_KEYS.grises, String(Boolean(activo)));
    }
    actualizarIndicadorHerramientasActivas();
  }

  function aplicarResaltarEnlaces(activo, { guardar = true } = {}) {
    html.classList.toggle("a11y-highlight-links", Boolean(activo));
    if (btnResaltarEnlaces) {
      btnResaltarEnlaces.setAttribute("aria-pressed", String(Boolean(activo)));
    }
    if (guardar) {
      escribirStorage(STORAGE_KEYS.enlaces, String(Boolean(activo)));
    }
    actualizarIndicadorHerramientasActivas();
  }

  function sincronizarCarruselConAnimaciones(pausado) {
    const heroCarousel = document.getElementById("heroCarousel");
    if (!heroCarousel || !window.bootstrap?.Carousel) return;
    try {
      const instancia =
        window.bootstrap.Carousel.getOrCreateInstance(heroCarousel);
      if (pausado) {
        instancia.pause();
      } else {
        instancia.cycle();
      }
    } catch (_err) {
      // Sin instancia activa de carrusel
    }
  }

  function aplicarPausarAnimaciones(activo, { guardar = true } = {}) {
    html.classList.toggle("a11y-reduce-motion", Boolean(activo));
    if (btnPausarAnimaciones) {
      btnPausarAnimaciones.setAttribute("aria-pressed", String(Boolean(activo)));
    }
    sincronizarCarruselConAnimaciones(Boolean(activo));
    if (guardar) {
      escribirStorage(STORAGE_KEYS.animaciones, String(Boolean(activo)));
    }
    actualizarIndicadorHerramientasActivas();
  }

  function aplicarDaltonismo(modo, { guardar = true } = {}) {
    const valido = MODOS_CB_VALIDOS.includes(modo) ? modo : "normal";
    if (valido === "normal") {
      html.removeAttribute("data-a11y-colorblind");
    } else {
      html.setAttribute("data-a11y-colorblind", valido);
    }

    for (const btn of cbButtons) {
      const activo = btn.dataset.cb === valido;
      btn.classList.toggle("is-active", activo);
      btn.setAttribute("aria-pressed", String(activo));
    }

    if (guardar) {
      escribirStorage(STORAGE_KEYS.daltonismo, valido);
    }
    actualizarIndicadorHerramientasActivas();
  }

  function normalizarFontPct(valor) {
    const num = Number(valor);
    if (!Number.isFinite(num)) return 100;
    const acotado = Math.min(135, Math.max(85, Math.round(num)));
    let masCercano = FONT_STEPS[0];
    let diffMin = Math.abs(acotado - masCercano);
    for (const paso of FONT_STEPS) {
      const diff = Math.abs(acotado - paso);
      if (diff < diffMin) {
        diffMin = diff;
        masCercano = paso;
      }
    }
    return masCercano;
  }

  function aplicarFontPct(pct, { guardar = true } = {}) {
    fontPctActual = normalizarFontPct(pct);
    html.classList.remove("texto-accesible");

    if (fontPctActual === 100) {
      html.style.fontSize = "";
    } else {
      html.style.fontSize = `${fontPctActual}%`;
    }

    if (fontPctEl) {
      fontPctEl.textContent = `${fontPctActual}%`;
    }
    if (btnFontDown) {
      btnFontDown.disabled = fontPctActual <= FONT_STEPS[0];
    }
    if (btnFontUp) {
      btnFontUp.disabled = fontPctActual >= FONT_STEPS[FONT_STEPS.length - 1];
    }

    if (guardar) {
      escribirStorage(STORAGE_KEYS.fontPct, String(fontPctActual));
      eliminarStorage(STORAGE_KEYS.textoLegado);
    }
    actualizarIndicadorHerramientasActivas();
  }

  function renderizarGuia() {
    guideRafId = null;
    if (!readingGuide || !guideActive) return;
    const y = Math.max(
      0,
      Math.min(
        window.innerHeight - GUIDE_HALF_HEIGHT * 2,
        Math.round(guideTargetY - GUIDE_HALF_HEIGHT)
      )
    );
    readingGuide.style.transform = `translateY(${y}px)`;
  }

  function programarGuia(clientY) {
    guideTargetY = clientY;
    if (guideRafId !== null) return;
    guideRafId = window.requestAnimationFrame(renderizarGuia);
  }

  function onPointerMove(e) {
    programarGuia(e.clientY);
  }

  function onTouchMove(e) {
    const touch = e.touches && e.touches[0];
    if (touch) {
      programarGuia(touch.clientY);
    }
  }

  function aplicarGuiaLectura(activo, { guardar = true } = {}) {
    guideActive = Boolean(activo);
    if (readingGuide) {
      readingGuide.classList.toggle("is-active", guideActive);
    }
    if (btnGuiaLectura) {
      btnGuiaLectura.setAttribute("aria-pressed", String(guideActive));
    }

    if (guideActive) {
      window.addEventListener("mousemove", onPointerMove, { passive: true });
      window.addEventListener("touchmove", onTouchMove, { passive: true });
      programarGuia(guideTargetY);
    } else {
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      if (guideRafId !== null) {
        window.cancelAnimationFrame(guideRafId);
        guideRafId = null;
      }
    }

    if (guardar) {
      escribirStorage(STORAGE_KEYS.guia, String(guideActive));
    }
    actualizarIndicadorHerramientasActivas();
  }

  function aplicarEstadoInicial() {
    const temaGuardado = leerStorage(STORAGE_KEYS.tema);
    if (temaGuardado === "dark" || temaGuardado === "light") {
      aplicarTema(temaGuardado, { guardar: false });
    } else {
      const prefiereOscuro = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      aplicarTema(prefiereOscuro ? "dark" : "light", { guardar: false });
    }

    aplicarPosicion(leerStorage(STORAGE_KEYS.posicion) || "bottom-right", {
      guardar: false,
    });
    aplicarAltoContraste(leerStorage(STORAGE_KEYS.contraste) === "high", {
      guardar: false,
    });
    aplicarGrises(leerStorage(STORAGE_KEYS.grises) === "true", {
      guardar: false,
    });
    aplicarDaltonismo(leerStorage(STORAGE_KEYS.daltonismo) || "normal", {
      guardar: false,
    });
    aplicarResaltarEnlaces(leerStorage(STORAGE_KEYS.enlaces) === "true", {
      guardar: false,
    });
    aplicarPausarAnimaciones(leerStorage(STORAGE_KEYS.animaciones) === "true", {
      guardar: false,
    });

    const fontGuardado = leerStorage(STORAGE_KEYS.fontPct);
    if (fontGuardado !== null) {
      aplicarFontPct(fontGuardado, { guardar: false });
    } else if (leerStorage(STORAGE_KEYS.textoLegado) === "true") {
      aplicarFontPct(120, { guardar: false });
    } else {
      aplicarFontPct(100, { guardar: false });
    }

    aplicarGuiaLectura(leerStorage(STORAGE_KEYS.guia) === "true", {
      guardar: false,
    });
  }

  // Eventos del widget
  trigger.addEventListener("click", () => {
    if (estaAbiertoPanel()) {
      cerrarPanel();
    } else {
      abrirPanel();
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      cerrarPanel({ devolverFoco: true });
    });
  }

  document.addEventListener("click", (e) => {
    if (estaAbiertoPanel() && !root.contains(e.target)) {
      cerrarPanel();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && estaAbiertoPanel()) {
      cerrarPanel({ devolverFoco: true });
    }
  });

  for (const btn of cornerButtons) {
    btn.addEventListener("click", () => {
      aplicarPosicion(btn.dataset.corner);
    });
  }

  if (btnFontDown) {
    btnFontDown.addEventListener("click", () => {
      const idx = FONT_STEPS.indexOf(fontPctActual);
      if (idx > 0) {
        aplicarFontPct(FONT_STEPS[idx - 1]);
      }
    });
  }

  if (btnFontUp) {
    btnFontUp.addEventListener("click", () => {
      const idx = FONT_STEPS.indexOf(fontPctActual);
      if (idx !== -1 && idx < FONT_STEPS.length - 1) {
        aplicarFontPct(FONT_STEPS[idx + 1]);
      }
    });
  }

  if (btnModoOscuro) {
    btnModoOscuro.addEventListener("click", () => {
      const actual = html.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
      aplicarTema(actual);
    });
  }

  if (btnAltoContraste) {
    btnAltoContraste.addEventListener("click", () => {
      const activo = html.getAttribute("data-a11y-contrast") !== "high";
      aplicarAltoContraste(activo);
    });
  }

  if (btnModoGrises) {
    btnModoGrises.addEventListener("click", () => {
      aplicarGrises(!html.classList.contains("modo-grises"));
    });
  }

  if (btnGuiaLectura) {
    btnGuiaLectura.addEventListener("click", () => {
      aplicarGuiaLectura(!guideActive);
    });
  }

  if (btnResaltarEnlaces) {
    btnResaltarEnlaces.addEventListener("click", () => {
      aplicarResaltarEnlaces(!html.classList.contains("a11y-highlight-links"));
    });
  }

  if (btnPausarAnimaciones) {
    btnPausarAnimaciones.addEventListener("click", () => {
      aplicarPausarAnimaciones(!html.classList.contains("a11y-reduce-motion"));
    });
  }

  for (const btn of cbButtons) {
    btn.addEventListener("click", () => {
      aplicarDaltonismo(btn.dataset.cb);
    });
  }

  if (btnRestablecer) {
    btnRestablecer.addEventListener("click", () => {
      Object.values(STORAGE_KEYS).forEach(eliminarStorage);

      const prefiereOscuro = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      aplicarTema(prefiereOscuro ? "dark" : "light", { guardar: false });
      aplicarAltoContraste(false, { guardar: false });
      aplicarGrises(false, { guardar: false });
      aplicarDaltonismo("normal", { guardar: false });
      aplicarResaltarEnlaces(false, { guardar: false });
      aplicarPausarAnimaciones(false, { guardar: false });
      aplicarGuiaLectura(false, { guardar: false });
      aplicarFontPct(100, { guardar: false });
      aplicarPosicion("bottom-right", { guardar: false });
    });
  }

  aplicarEstadoInicial();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", inicializarAccesibilidad);
} else {
  inicializarAccesibilidad();
}
