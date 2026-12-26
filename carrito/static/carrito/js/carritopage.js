import { CheckoutMessenger } from './checkoutMessenger.js';

let cartItems = [];
let currentStep = 1;

function getCookie(name) {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

function getCsrfToken() {
  const input = document.querySelector('[name=csrfmiddlewaretoken]');
  return input ? input.value : getCookie('csrftoken');
}

function formatearCOP(valor) {
  const monto = Math.max(0, Math.round(Number(valor) || 0));
  return `$${monto.toLocaleString('es-CO')} COP`;
}

function formatearCorto(valor) {
  const monto = Math.max(0, Math.round(Number(valor) || 0));
  return monto > 0 ? `$${monto.toLocaleString('es-CO')}` : '';
}

function leerItemsIniciales() {
  const el = document.getElementById('cartData');
  if (!el) return [];
  try {
    const parsed = JSON.parse(el.textContent || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (_err) {
    return [];
  }
}

function calcularTotales(items) {
  let totalLibros = 0;
  let subtotal = 0;
  for (const item of items) {
    const cantidad = Number(item.cantidad || 0);
    const precio = Number(item.precio || 0);
    totalLibros += cantidad;
    subtotal += cantidad * precio;
  }
  return { totalLibros, subtotal };
}

function obtenerCostoEnvio() {
  const checked = document.querySelector('input[name="shipping_method"]:checked');
  if (!checked) return 0;
  const cost = Number(checked.dataset.shippingCost || 0);
  return Number.isFinite(cost) ? cost : 0;
}

function actualizarResumenPaso2() {
  const { totalLibros, subtotal } = calcularTotales(cartItems);
  const envio = obtenerCostoEnvio();
  const total = subtotal + envio;

  const booksCountEl = document.getElementById('cartBooksCount');
  if (booksCountEl) {
    booksCountEl.textContent = `${totalLibros} ${totalLibros === 1 ? 'libro' : 'libros'}`;
  }

  const cartTotalEl = document.getElementById('cartTotal');
  if (cartTotalEl) {
    cartTotalEl.textContent = formatearCOP(subtotal);
  }

  const summarySubtotalEl = document.getElementById('summarySubtotal');
  if (summarySubtotalEl) {
    summarySubtotalEl.textContent = formatearCOP(subtotal);
  }

  const summaryTotalEl = document.getElementById('summaryTotal');
  if (summaryTotalEl) {
    summaryTotalEl.textContent = formatearCOP(total);
  }

  // Mantiene sincronizado el indicador del navbar si el usuario elimina ítems aquí
  const navBadge = document.getElementById('cartCount');
  if (navBadge) {
    navBadge.textContent = String(totalLibros);
  }
  const navTotal = document.getElementById('miniCartNavTotal');
  if (navTotal) {
    navTotal.textContent = formatearCorto(subtotal);
  }

  const listEl = document.getElementById('summaryOrderList');
  if (!listEl) return;

  listEl.replaceChildren();
  const fragment = document.createDocumentFragment();
  for (const item of cartItems) {
    const li = document.createElement('li');
    li.className = 'bev-order-item';
    li.dataset.libroId = String(item.id);

    const nameSpan = document.createElement('span');
    nameSpan.className = 'bev-order-item__name';
    nameSpan.textContent = `${item.titulo} `;

    const qtyStrong = document.createElement('strong');
    qtyStrong.className = 'bev-order-item__qty';
    qtyStrong.textContent = `× ${item.cantidad}`;
    nameSpan.appendChild(qtyStrong);

    const priceSpan = document.createElement('span');
    priceSpan.className = 'bev-order-item__price';
    priceSpan.textContent = formatearCOP(Number(item.precio || 0) * Number(item.cantidad || 0));

    li.append(nameSpan, priceSpan);
    fragment.appendChild(li);
  }
  listEl.appendChild(fragment);
}

function actualizarStepper(step) {
  const items = document.querySelectorAll('.bev-stepper-item');
  items.forEach((li) => {
    const itemStep = Number(li.dataset.stepItem);
    const btn = li.querySelector('.js-step-trigger');

    li.classList.remove('is-active', 'is-completed');
    if (btn) btn.removeAttribute('aria-current');

    if (itemStep < step) {
      li.classList.add('is-completed');
    } else if (itemStep === step) {
      li.classList.add('is-active');
      if (btn) btn.setAttribute('aria-current', 'step');
    }
  });
}

function irAPaso(step, { scroll = true, syncHash = true } = {}) {
  const targetStep = Number(step);
  if (targetStep !== 1 && targetStep !== 2) return;
  if (targetStep === 2 && cartItems.length === 0) return;

  const step1 = document.getElementById('stepCarrito');
  const step2 = document.getElementById('stepDetalles');
  if (!step1 || (targetStep === 2 && !step2)) return;

  currentStep = targetStep;

  if (targetStep === 1) {
    step1.hidden = false;
    step1.classList.add('is-active');
    if (step2) {
      step2.hidden = true;
      step2.classList.remove('is-active');
    }
    if (syncHash && window.location.hash === '#checkout') {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  } else {
    step1.hidden = true;
    step1.classList.remove('is-active');
    step2.hidden = false;
    step2.classList.add('is-active');
    actualizarResumenPaso2();
    if (syncHash && window.location.hash !== '#checkout') {
      history.replaceState(null, '', `${window.location.pathname}${window.location.search}#checkout`);
    }
  }

  actualizarStepper(targetStep);

  if (scroll) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function sincronizarOpcionesEnvio() {
  const radios = document.querySelectorAll('input[name="shipping_method"]');
  radios.forEach((radio) => {
    radio.closest('.bev-radio-card')?.classList.toggle('is-selected', radio.checked);
  });
  actualizarResumenPaso2();
}

function sincronizarAcordeonPago() {
  const radios = document.querySelectorAll('input[name="payment_method"]');
  radios.forEach((radio) => {
    const card = radio.closest('.bev-payment-option');
    if (!card) return;
    card.classList.toggle('is-selected', radio.checked);
    const desc = card.querySelector('.bev-payment-option__desc');
    if (desc) {
      desc.hidden = !radio.checked;
    }
  });
}

function sincronizarDireccionAlternativa() {
  const checkbox = document.getElementById('shipToDifferent');
  const block = document.getElementById('altShippingFields');
  if (!checkbox || !block) return;
  block.hidden = !checkbox.checked;
}

function mostrarFeedbackCheckout(mensaje, tipo = 'info') {
  const el = document.getElementById('checkoutFeedback');
  if (!el) return;
  el.className = `bev-checkout-feedback bev-checkout-feedback--${tipo}`;
  el.textContent = mensaje;
  el.hidden = false;
}

function limpiarFeedbackCheckout() {
  const el = document.getElementById('checkoutFeedback');
  if (!el) return;
  el.textContent = '';
  el.hidden = true;
}

async function eliminarDelCarrito(id) {
  const libroId = Number(id);
  const res = await fetch(window.CARRITO_URLS.eliminar, {
    method: 'POST',
    headers: {
      'X-CSRFToken': getCsrfToken(),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: `libro_id=${encodeURIComponent(id)}`,
  });
  const data = await res.json();
  if (!data.ok) return;

  cartItems = cartItems.filter((item) => Number(item.id) !== libroId);
  const row = document.querySelector(`.bev-carrito-row[data-libro-id="${libroId}"]`);
  if (row) row.remove();

  if (cartItems.length === 0) {
    window.location.reload();
    return;
  }

  actualizarResumenPaso2();
}

async function vaciarCarrito() {
  const res = await fetch(window.CARRITO_URLS.vaciar, {
    method: 'POST',
    headers: { 'X-CSRFToken': getCsrfToken() },
  });
  const data = await res.json();
  if (data.ok) window.location.reload();
}

function validarFormularioCheckout(form) {
  limpiarFeedbackCheckout();
  const campos = form.querySelectorAll('input[required], select[required], textarea[required]');
  let primerInvalido = null;

  campos.forEach((campo) => {
    campo.classList.remove('is-invalid');
    const esValido = campo.checkValidity();
    if (!esValido) {
      campo.classList.add('is-invalid');
      if (!primerInvalido) primerInvalido = campo;
    }
  });

  if (primerInvalido) {
    const esTerminos = primerInvalido.id === 'acceptTerms';
    mostrarFeedbackCheckout(
      esTerminos
        ? 'Debes aceptar los términos y condiciones para continuar.'
        : 'Por favor completa todos los campos obligatorios marcados con *.',
      'error'
    );
    primerInvalido.focus();
    return false;
  }

  return true;
}

function manejarEnvioCheckout(e) {
  e.preventDefault();
  const form = e.currentTarget;
  if (!validarFormularioCheckout(form)) return;

  const metodo = form.querySelector('input[name="payment_method"]:checked')?.value || 'transferencia';

  if (metodo === 'whatsapp') {
    new CheckoutMessenger().openWhatsApp(cartItems);
    mostrarFeedbackCheckout(
      'Abrimos WhatsApp con el detalle de tu pedido para coordinar el pago y envío de inmediato.',
      'info'
    );
    return;
  }

  if (metodo === 'gmail') {
    new CheckoutMessenger().openEmail(cartItems);
    mostrarFeedbackCheckout(
      'Preparamos tu correo con el resumen del pedido para coordinar la entrega con nuestro equipo.',
      'info'
    );
    return;
  }

  mostrarFeedbackCheckout(
    'Tus datos fueron validados correctamente. El registro automático de pedidos y pasarela de pago estará disponible próximamente; mientras tanto, puedes coordinar al instante usando WhatsApp o Gmail.',
    'info'
  );
  document.getElementById('checkoutFeedback')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function inicializarPaginaCarrito() {
  cartItems = leerItemsIniciales();

  sincronizarOpcionesEnvio();
  sincronizarAcordeonPago();
  sincronizarDireccionAlternativa();

  const checkoutForm = document.getElementById('checkoutForm');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', manejarEnvioCheckout);
    checkoutForm.addEventListener('input', (e) => {
      if (e.target.classList?.contains('is-invalid') && e.target.checkValidity()) {
        e.target.classList.remove('is-invalid');
      }
    });
  }

  document.querySelectorAll('input[name="shipping_method"]').forEach((radio) => {
    radio.addEventListener('change', sincronizarOpcionesEnvio);
  });

  document.querySelectorAll('input[name="payment_method"]').forEach((radio) => {
    radio.addEventListener('change', sincronizarAcordeonPago);
  });

  const altShippingToggle = document.getElementById('shipToDifferent');
  if (altShippingToggle) {
    altShippingToggle.addEventListener('change', sincronizarDireccionAlternativa);
  }

  // Si llega con #checkout desde "Finalizar compra" del mini-carrito y hay libros, abrir Paso 2 directo
  if (window.location.hash === '#checkout' && cartItems.length > 0) {
    irAPaso(2, { scroll: false, syncHash: false });
  } else {
    actualizarStepper(1);
  }
}

document.addEventListener('click', (e) => {
  const removeBtn = e.target.closest('.bev-btn-remove');
  if (removeBtn) {
    eliminarDelCarrito(removeBtn.dataset.id);
    return;
  }

  if (e.target.closest('#clearCart')) {
    vaciarCarrito();
    return;
  }

  if (e.target.closest('#buyWhatsApp')) {
    new CheckoutMessenger().openWhatsApp(cartItems);
    return;
  }

  if (e.target.closest('#buyEmail')) {
    new CheckoutMessenger().openEmail(cartItems);
    return;
  }

  if (e.target.closest('.js-go-checkout')) {
    irAPaso(2);
    return;
  }

  if (e.target.closest('.js-go-cart')) {
    irAPaso(1);
    return;
  }

  const stepTrigger = e.target.closest('.js-step-trigger');
  if (stepTrigger && !stepTrigger.disabled) {
    irAPaso(stepTrigger.dataset.step);
  }
});

window.addEventListener('hashchange', () => {
  if (window.location.hash === '#checkout' && cartItems.length > 0 && currentStep !== 2) {
    irAPaso(2, { scroll: true, syncHash: false });
  } else if (window.location.hash !== '#checkout' && currentStep !== 1) {
    irAPaso(1, { scroll: true, syncHash: false });
  }
});

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', inicializarPaginaCarrito);
} else {
  inicializarPaginaCarrito();
}
