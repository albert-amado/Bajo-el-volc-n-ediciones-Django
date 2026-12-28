function inicializarFormularioContacto() {
  const form = document.getElementById("bevContactForm");
  if (!form) return;

  const submitBtn = document.getElementById("bevContactSubmit");
  const submitLabel = submitBtn?.querySelector(".bev-btn-submit__label");
  const counterEl = document.getElementById("bevMensajeCounter");

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_CHARS_RE = /^[0-9\s+\-()]+$/;
  const MAX_MENSAJE = 500;

  const fields = [
    {
      input: document.getElementById("id_nombre"),
      errorEl: document.getElementById("errorNombre"),
      validate(raw) {
        const val = raw.trim();
        if (!val) return "Por favor ingresa tu nombre.";
        if (val.length < 2) return "El nombre debe tener al menos 2 caracteres.";
        return "";
      },
    },
    {
      input: document.getElementById("id_apellido"),
      errorEl: document.getElementById("errorApellido"),
      validate(raw) {
        const val = raw.trim();
        if (!val) return "Por favor ingresa tu apellido.";
        if (val.length < 2) return "El apellido debe tener al menos 2 caracteres.";
        return "";
      },
    },
    {
      input: document.getElementById("id_telefono"),
      errorEl: document.getElementById("errorTelefono"),
      validate(raw) {
        const val = raw.trim();
        if (!val) return "Por favor ingresa tu teléfono o WhatsApp.";
        if (!PHONE_CHARS_RE.test(val)) {
          return "Usa solo dígitos, espacios o los símbolos +, -, ( ).";
        }
        const digitos = val.replace(/\D/g, "");
        if (digitos.length < 7 || digitos.length > 15) {
          return "Ingresa un número válido entre 7 y 15 dígitos.";
        }
        return "";
      },
    },
    {
      input: document.getElementById("id_correo"),
      errorEl: document.getElementById("errorCorreo"),
      validate(raw) {
        const val = raw.trim();
        if (!val) return "Por favor ingresa tu correo electrónico.";
        if (!EMAIL_RE.test(val)) {
          return "Ingresa un correo electrónico válido (ej. nombre@correo.com).";
        }
        return "";
      },
    },
    {
      input: document.getElementById("id_asunto"),
      errorEl: document.getElementById("errorAsunto"),
      validate(raw) {
        const val = raw.trim();
        if (!val) return "Por favor indica el motivo o asunto de tu mensaje.";
        if (val.length < 4) return "El asunto debe tener al menos 4 caracteres.";
        return "";
      },
    },
    {
      input: document.getElementById("id_mensaje"),
      errorEl: document.getElementById("errorMensaje"),
      validate(raw) {
        const val = raw.trim();
        if (!val) return "Por favor escribe tu mensaje.";
        if (val.length < 15) {
          return `El mensaje debe tener al menos 15 caracteres (llevas ${val.length}).`;
        }
        if (val.length > MAX_MENSAJE) {
          return `El mensaje no puede superar los ${MAX_MENSAJE} caracteres.`;
        }
        return "";
      },
    },
  ].filter((f) => f.input);

  const touched = new WeakSet();
  let isSubmitting = false;

  const prefiereMovimientoReducido = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function actualizarContadorMensaje() {
    const mensajeInput = document.getElementById("id_mensaje");
    if (!mensajeInput || !counterEl) return;
    const len = mensajeInput.value.length;
    counterEl.textContent = `${len} / ${MAX_MENSAJE}`;
    counterEl.classList.toggle("is-over", len > MAX_MENSAJE);
  }

  function validarCampo(field, { mostrarValido = true } = {}) {
    const { input, errorEl, validate } = field;
    const mensajeError = validate(input.value || "");

    if (mensajeError) {
      input.classList.add("is-invalid");
      input.classList.remove("is-valid");
      input.setAttribute("aria-invalid", "true");
      if (errorEl) {
        errorEl.textContent = mensajeError;
      }
      return false;
    }

    input.classList.remove("is-invalid");
    if (mostrarValido) {
      input.classList.add("is-valid");
    }
    input.setAttribute("aria-invalid", "false");
    if (errorEl) {
      errorEl.textContent = "";
    }
    return true;
  }

  for (const field of fields) {
    const { input, errorEl } = field;
    if (errorEl && errorEl.textContent.trim()) {
      touched.add(input);
      input.classList.add("is-invalid");
      input.setAttribute("aria-invalid", "true");
    }

    input.addEventListener("blur", () => {
      touched.add(input);
      validarCampo(field);
    });

    input.addEventListener("input", () => {
      if (input.id === "id_mensaje") {
        actualizarContadorMensaje();
      }
      if (touched.has(input) || input.classList.contains("is-invalid")) {
        validarCampo(field);
      }
    });
  }

  actualizarContadorMensaje();

  form.addEventListener("submit", (e) => {
    if (isSubmitting) {
      e.preventDefault();
      return;
    }

    let primerInvalido = null;
    for (const field of fields) {
      touched.add(field.input);
      const ok = validarCampo(field);
      if (!ok && !primerInvalido) {
        primerInvalido = field.input;
      }
    }

    if (primerInvalido) {
      e.preventDefault();
      primerInvalido.focus({ preventScroll: true });
      primerInvalido.scrollIntoView({
        behavior: prefiereMovimientoReducido ? "auto" : "smooth",
        block: "center",
      });
      return;
    }

    isSubmitting = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.setAttribute("aria-busy", "true");
    }
    if (submitLabel) {
      submitLabel.textContent = "Enviando...";
    }
  });
}

function copiarTextoAlPortapapeles(texto) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(texto);
  }

  return new Promise((resolve, reject) => {
    const temp = document.createElement("textarea");
    temp.value = texto;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    try {
      const ok = document.execCommand("copy");
      document.body.removeChild(temp);
      if (ok) {
        resolve();
      } else {
        reject(new Error("Copy failed"));
      }
    } catch (err) {
      document.body.removeChild(temp);
      reject(err);
    }
  });
}

function inicializarCopiarCorreo() {
  const botones = document.querySelectorAll(".js-copy-email");
  if (!botones.length) return;

  for (const btn of botones) {
    let resetTimer = null;

    btn.addEventListener("click", () => {
      const texto = btn.dataset.copyText || "";
      if (!texto) return;

      const labelEl = btn.querySelector(".js-copy-email-label");

      copiarTextoAlPortapapeles(texto)
        .then(() => {
          btn.classList.add("is-copied");
          if (labelEl) labelEl.textContent = "Copiado";
          btn.setAttribute("aria-label", `Correo ${texto} copiado al portapapeles`);

          if (resetTimer) clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            btn.classList.remove("is-copied");
            if (labelEl) labelEl.textContent = "Copiar";
            btn.setAttribute("aria-label", `Copiar correo ${texto}`);
          }, 2200);
        })
        .catch(() => {
          if (labelEl) labelEl.textContent = "Copiar";
        });
    });
  }
}

function inicializarPaginaContacto() {
  inicializarFormularioContacto();
  inicializarCopiarCorreo();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", inicializarPaginaContacto);
} else {
  inicializarPaginaContacto();
}
