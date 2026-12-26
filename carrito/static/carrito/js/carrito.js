const AUTO_CLOSE_MS = 4500;
const DOUBLE_CLICK_GUARD_MS = 250;

const ultimosClicks = new WeakMap();
let cartItems = [];
let pendingMutations = 0;
let autoCloseTimer = null;
let autoClosePending = false;
let isHoveringDropdown = false;

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

function getCsrfToken() {
  const input = document.querySelector('[name=csrfmiddlewaretoken]');
  return input ? input.value : getCookie('csrftoken');
}

function parsearNumero(valor) {
  if (typeof valor === 'number') return Number.isFinite(valor) ? valor : 0;
  const texto = String(valor ?? '').trim();
  if (!texto) return 0;

  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(texto)) {
    const num = Number(texto.replace(/\./g, '').replace(',', '.'));
    return Number.isFinite(num) ? num : 0;
  }

  if (/^-?\d+,\d+$/.test(texto)) {
    const num = Number(texto.replace(',', '.'));
    return Number.isFinite(num) ? num : 0;
  }

  const limpio = texto.replace(/[^\d.-]/g, '');
  const num = Number(limpio);
  return Number.isFinite(num) ? num : 0;
}

function formatearCOP(valor) {
  const monto = Math.max(0, Math.round(parsearNumero(valor)));
  return `$${monto.toLocaleString('es-CO')} COP`;
}

function formatearCorto(valor) {
  const monto = Math.max(0, Math.round(parsearNumero(valor)));
  return monto > 0 ? `$${monto.toLocaleString('es-CO')}` : '';
}

function clonarItems(items) {
  return items.map((item) => ({ ...item }));
}

function normalizarItems(lista) {
  if (!Array.isArray(lista)) return [];
  return lista
    .map((item) => ({
      id: Number(item.id),
      titulo: String(item.titulo || 'Libro'),
      precio: parsearNumero(item.precio),
      cantidad: Math.max(0, parseInt(item.cantidad, 10) || 0),
      imagen: String(item.imagen || ''),
    }))
    .filter((item) => Number.isFinite(item.id) && item.cantidad > 0);
}

function cargarEstadoInicial() {
  const scriptEl = document.getElementById('miniCartInitialData');
  if (!scriptEl) return [];
  try {
    return normalizarItems(JSON.parse(scriptEl.textContent || '[]'));
  } catch (_err) {
    return [];
  }
}

function calcularTotales(items) {
  let count = 0;
  let subtotal = 0;
  for (const item of items) {
    count += item.cantidad;
    subtotal += item.precio * item.cantidad;
  }
  return { count, subtotal };
}

function animarBadge(el) {
  el.classList.remove('is-bumped');
  void el.offsetWidth;
  el.classList.add('is-bumped');
}

function mostrarErrorMiniCart(mensaje) {
  const errorEl = document.getElementById('miniCartError');
  if (!errorEl) return;
  if (!mensaje) {
    errorEl.textContent = '';
    errorEl.hidden = true;
    return;
  }
  errorEl.textContent = mensaje;
  errorEl.hidden = false;
}

function crearElementoItem(item, { animarEntrada = false } = {}) {
  const row = document.createElement('div');
  row.className = animarEntrada
    ? 'bev-minicart__item is-entering'
    : 'bev-minicart__item';

  const thumbWrap = document.createElement('div');
  thumbWrap.className = 'bev-minicart__thumb-wrap';

  if (item.imagen) {
    const img = document.createElement('img');
    img.className = 'bev-minicart__thumb';
    img.src = item.imagen;
    img.alt = item.titulo;
    img.loading = 'lazy';
    thumbWrap.appendChild(img);
  } else {
    const placeholder = document.createElement('span');
    placeholder.className = 'bev-minicart__thumb bev-minicart__thumb--placeholder';
    placeholder.setAttribute('aria-hidden', 'true');
    const icon = document.createElement('i');
    icon.className = 'bi bi-book';
    placeholder.appendChild(icon);
    thumbWrap.appendChild(placeholder);
  }

  const removeBtn = document.createElement('button');
  removeBtn.type = 'button';
  removeBtn.className = 'bev-minicart__remove js-minicart-remove';
  removeBtn.dataset.libroId = String(item.id);
  removeBtn.setAttribute('aria-label', `Eliminar ${item.titulo} del carrito`);
  removeBtn.textContent = '×';
  thumbWrap.appendChild(removeBtn);

  const info = document.createElement('div');
  info.className = 'bev-minicart__info';

  const title = document.createElement('p');
  title.className = 'bev-minicart__title';
  title.textContent = item.titulo;

  const meta = document.createElement('p');
  meta.className = 'bev-minicart__meta';
  meta.textContent = `${item.cantidad} × ${formatearCOP(item.precio)}`;

  info.append(title, meta);
  row.append(thumbWrap, info);
  return row;
}

function renderMiniCart({ animar = false, enteringId = null } = {}) {
  const { count, subtotal } = calcularTotales(cartItems);

  const badgeEl = document.getElementById('cartCount');
  if (badgeEl) {
    badgeEl.textContent = String(count);
    if (animar) {
      animarBadge(badgeEl);
    }
  }

  const navTotalEl = document.getElementById('miniCartNavTotal');
  if (navTotalEl) {
    navTotalEl.textContent = formatearCorto(subtotal);
  }

  const subtotalEl = document.getElementById('miniCartSubtotal');
  if (subtotalEl) {
    subtotalEl.textContent = formatearCOP(subtotal);
  }

  const listEl = document.getElementById('miniCartList');
  if (!listEl) return;

  listEl.replaceChildren();
  if (cartItems.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'bev-minicart__empty';
    empty.textContent = 'Tu carrito está vacío';
    listEl.appendChild(empty);
    return;
  }

  const fragment = document.createDocumentFragment();
  let enteringEl = null;
  for (const item of cartItems) {
    const esNuevo = enteringId !== null && item.id === enteringId;
    const itemEl = crearElementoItem(item, { animarEntrada: esNuevo });
    if (esNuevo) enteringEl = itemEl;
    fragment.appendChild(itemEl);
  }
  listEl.appendChild(fragment);

  if (enteringEl && listEl.scrollHeight > listEl.clientHeight) {
    listEl.scrollTop = listEl.scrollHeight;
  }
}

function limpiarAutoCierre() {
  if (autoCloseTimer !== null) {
    clearTimeout(autoCloseTimer);
    autoCloseTimer = null;
  }
}

function programarAutoCierre() {
  limpiarAutoCierre();
  autoClosePending = true;
  if (isHoveringDropdown) return;
  autoCloseTimer = setTimeout(() => {
    autoClosePending = false;
    cerrarMiniCart();
  }, AUTO_CLOSE_MS);
}

function abrirMiniCart({ autoCerrar = false } = {}) {
  const dropdown = document.getElementById('miniCartDropdown');
  const toggleBtn = document.getElementById('miniCartToggle');
  if (!dropdown) return;

  dropdown.classList.add('is-open');
  dropdown.setAttribute('aria-hidden', 'false');
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-expanded', 'true');
  }

  if (autoCerrar) {
    programarAutoCierre();
  } else {
    autoClosePending = false;
    limpiarAutoCierre();
  }
}

function cerrarMiniCart() {
  const dropdown = document.getElementById('miniCartDropdown');
  const toggleBtn = document.getElementById('miniCartToggle');
  if (!dropdown) return;

  dropdown.classList.remove('is-open');
  dropdown.setAttribute('aria-hidden', 'true');
  if (toggleBtn) {
    toggleBtn.setAttribute('aria-expanded', 'false');
  }
  autoClosePending = false;
  limpiarAutoCierre();
}

function estaAbiertoMiniCart() {
  const dropdown = document.getElementById('miniCartDropdown');
  return Boolean(dropdown?.classList.contains('is-open'));
}

function extraerDatosLibro(btn) {
  const id = Number(btn.dataset.libroId || btn.dataset.id);
  const card = btn.closest('.libro-card');

  const titulo =
    btn.dataset.titulo?.trim() ||
    card?.querySelector('.libro-card__titulo')?.textContent?.trim() ||
    document.querySelector('.bev-book-page-title')?.textContent?.trim() ||
    'Libro';

  const precio = parsearNumero(btn.dataset.precio);

  const imagen =
    btn.dataset.imagen?.trim() ||
    card?.querySelector('.libro-card__cover img')?.getAttribute('src') ||
    document.querySelector('.bev-book-detail-image')?.getAttribute('src') ||
    '';

  return { id, titulo, precio, imagen };
}

async function agregarAlCarrito(btn) {
  const { id, titulo, precio, imagen } = extraerDatosLibro(btn);
  if (!Number.isFinite(id) || !window.CARRITO_URLS?.agregar) return;

  const prevItems = clonarItems(cartItems);
  mostrarErrorMiniCart('');

  // Optimistic UI (0ms): actualiza estado en memoria, badge y despliega el mini-carrito al instante
  const existente = cartItems.find((item) => item.id === id);
  if (existente) {
    existente.cantidad += 1;
    if (!existente.imagen && imagen) existente.imagen = imagen;
  } else {
    cartItems.push({ id, titulo, precio, cantidad: 1, imagen });
  }

  renderMiniCart({ animar: true, enteringId: id });
  abrirMiniCart({ autoCerrar: true });

  pendingMutations += 1;

  try {
    const res = await fetch(window.CARRITO_URLS.agregar, {
      method: 'POST',
      headers: {
        'X-CSRFToken': getCsrfToken(),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `libro_id=${encodeURIComponent(id)}`,
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    if (!data.ok) {
      throw new Error(data.error || 'Error en respuesta');
    }

    if (pendingMutations === 1 && Array.isArray(data.items)) {
      cartItems = normalizarItems(data.items);
      renderMiniCart({ animar: false });
    }
  } catch (_err) {
    if (pendingMutations === 1) {
      cartItems = prevItems;
    } else {
      const actual = cartItems.find((item) => item.id === id);
      if (actual) {
        actual.cantidad -= 1;
        if (actual.cantidad <= 0) {
          cartItems = cartItems.filter((item) => item.id !== id);
        }
      }
    }
    renderMiniCart({ animar: false });
    mostrarErrorMiniCart('No se pudo agregar el libro. Inténtalo nuevamente.');
    abrirMiniCart({ autoCerrar: false });
  } finally {
    pendingMutations = Math.max(0, pendingMutations - 1);
  }
}

async function eliminarDelMiniCart(btn) {
  const id = Number(btn.dataset.libroId);
  if (!Number.isFinite(id) || !window.CARRITO_URLS?.eliminar) return;

  const prevItems = clonarItems(cartItems);
  mostrarErrorMiniCart('');

  // Optimistic UI (0ms): elimina el ítem de la pila al instante
  cartItems = cartItems.filter((item) => item.id !== id);
  renderMiniCart({ animar: false });

  pendingMutations += 1;

  try {
    const res = await fetch(window.CARRITO_URLS.eliminar, {
      method: 'POST',
      headers: {
        'X-CSRFToken': getCsrfToken(),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: `libro_id=${encodeURIComponent(id)}`,
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = await res.json();
    if (!data.ok) {
      throw new Error(data.error || 'Error en respuesta');
    }

    if (pendingMutations === 1 && Array.isArray(data.items)) {
      cartItems = normalizarItems(data.items);
      renderMiniCart({ animar: false });
    }
  } catch (_err) {
    cartItems = prevItems;
    renderMiniCart({ animar: false });
    mostrarErrorMiniCart('No se pudo eliminar el libro. Inténtalo nuevamente.');
  } finally {
    pendingMutations = Math.max(0, pendingMutations - 1);
  }
}

function inicializarMiniCart() {
  cartItems = cargarEstadoInicial();
  renderMiniCart({ animar: false });

  const dropdown = document.getElementById('miniCartDropdown');
  if (dropdown) {
    dropdown.addEventListener('mouseenter', () => {
      isHoveringDropdown = true;
      limpiarAutoCierre();
    });

    dropdown.addEventListener('mouseleave', () => {
      isHoveringDropdown = false;
      if (autoClosePending && estaAbiertoMiniCart()) {
        programarAutoCierre();
      }
    });
  }
}

document.addEventListener('click', (e) => {
  const addBtn = e.target.closest('.js-btn-carrito');
  if (addBtn) {
    const ahora = Date.now();
    const ultimo = ultimosClicks.get(addBtn) || 0;
    if (ahora - ultimo < DOUBLE_CLICK_GUARD_MS) return;
    ultimosClicks.set(addBtn, ahora);
    agregarAlCarrito(addBtn);
    return;
  }

  const removeBtn = e.target.closest('.js-minicart-remove');
  if (removeBtn) {
    e.stopPropagation();
    eliminarDelMiniCart(removeBtn);
    return;
  }

  const toggleBtn = e.target.closest('#miniCartToggle');
  if (toggleBtn) {
    if (estaAbiertoMiniCart()) {
      cerrarMiniCart();
    } else {
      mostrarErrorMiniCart('');
      abrirMiniCart({ autoCerrar: false });
    }
    return;
  }

  if (estaAbiertoMiniCart() && !e.target.closest('#miniCartWrapper')) {
    cerrarMiniCart();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && estaAbiertoMiniCart()) {
    const estabaDentro = Boolean(
      document.activeElement?.closest('#miniCartWrapper')
    );
    cerrarMiniCart();
    if (estabaDentro) {
      document.getElementById('miniCartToggle')?.focus();
    }
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializarMiniCart);
} else {
  inicializarMiniCart();
}
