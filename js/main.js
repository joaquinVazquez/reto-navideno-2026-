import { construirUrlWhatsApp } from "./whatsapp.js";

document.documentElement.classList.remove("no-js");
document.documentElement.classList.add("js");

function iniciarAnimacionesScroll() {
  const elementos = document.querySelectorAll(".reveal-on-scroll");
  if (!elementos.length) return;

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReduced || !("IntersectionObserver" in window)) {
    elementos.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  elementos.forEach((el) => observer.observe(el));
}

function iniciarNieveNavidena() {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (prefersReduced) return;

  const capaNieve = document.createElement("div");
  capaNieve.className = "snow-layer";
  capaNieve.setAttribute("aria-hidden", "true");

  const simbolos = ["❄", "❅", "•"];
  const cantidadCopos = window.innerWidth < 640 ? 12 : 20;

  for (let i = 0; i < cantidadCopos; i++) {
    const copo = document.createElement("span");
    copo.className = "snowflake";
    copo.textContent = simbolos[i % simbolos.length];

    const izquierda = Math.random() * 100;
    const duracion = 8 + Math.random() * 9;
    const retraso = Math.random() * -12;
    const tamano = 0.65 + Math.random() * 0.75;

    copo.style.left = `${izquierda}%`;
    copo.style.animationDuration = `${duracion}s`;
    copo.style.animationDelay = `${retraso}s`;
    copo.style.fontSize = `${tamano}rem`;
    copo.style.opacity = `${0.35 + Math.random() * 0.45}`;

    capaNieve.appendChild(copo);
  }

  hero.prepend(capaNieve);
}

function iniciarContadorCarrera() {
  const diasEl = document.getElementById("cd-dias");
  const horasEl = document.getElementById("cd-horas");
  const minutosEl = document.getElementById("cd-minutos");
  const segundosEl = document.getElementById("cd-segundos");
  const segundosLineEl = document.getElementById("cd-segundos-line");

  if (!diasEl || !horasEl || !minutosEl || !segundosEl) return;

  // Domingo 20 de diciembre de 2026 a las 7:00 a.m. (hora local)
  const fechaSalida = new Date(2026, 11, 20, 7, 0, 0);

  const render = () => {
    const ahora = new Date();
    const diff = fechaSalida - ahora;

    if (diff <= 0) {
      diasEl.textContent = "00";
      horasEl.textContent = "00";
      minutosEl.textContent = "00";
      segundosEl.textContent = "00s";
      if (segundosLineEl) {
        segundosLineEl.textContent = "¡La jornada ha iniciado!";
      }
      return false;
    }

    const totalSegundos = Math.floor(diff / 1000);
    const dias = Math.floor(totalSegundos / 86400);
    const horas = Math.floor((totalSegundos % 86400) / 3600);
    const minutos = Math.floor((totalSegundos % 3600) / 60);
    const segundos = totalSegundos % 60;

    diasEl.textContent = String(dias).padStart(2, "0");
    horasEl.textContent = String(horas).padStart(2, "0");
    minutosEl.textContent = String(minutos).padStart(2, "0");
    segundosEl.textContent = `${String(segundos).padStart(2, "0")}s`;

    return true;
  };

  if (render()) {
    const timer = setInterval(() => {
      if (!render()) {
        clearInterval(timer);
      }
    }, 1000);
  }
}

function actualizarEstadoVentanaOficial() {
  const statusEl = document.getElementById("estado-ventana-registro");
  if (!statusEl) return;

  statusEl.textContent =
    "Inscripciones abiertas: elige Inscripción Oficial ($75 MXN con folio y medalla) o Participación Libre ($0 MXN) y da el primer paso hoy.";
}

function configurarSelectoresModalidad() {
  const triggers = document.querySelectorAll("[data-select-modalidad]");
  const selectModalidad = document.getElementById("tipo_registro");
  if (!triggers.length || !selectModalidad) return;

  triggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      const valor = btn.getAttribute("data-select-modalidad");
      if (valor) {
        selectModalidad.value = valor;
      }
    });
  });
}

function limpiarTelefono(valor) {
  return valor.replace(/\D/g, "");
}

function configurarFormulario() {
  const form = document.getElementById("registro-form");
  const feedbackEl = document.getElementById("form-feedback");
  const waBoxEl = document.getElementById("whatsapp-action-box");

  if (!form || !feedbackEl || !waBoxEl) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    feedbackEl.textContent = "";
    feedbackEl.className = "form-feedback";
    waBoxEl.hidden = true;
    waBoxEl.innerHTML = "";

    const nombreCompleto = form.nombre_completo.value.trim();
    const telefonoWhatsApp = form.telefono_whatsapp.value.trim();
    const digitosTelefono = limpiarTelefono(telefonoWhatsApp);
    const tipoRegistro = form.tipo_registro
      ? form.tipo_registro.value
      : "inscripcion_oficial_75";
    const notas = form.notas ? form.notas.value.trim() : "";

    if (nombreCompleto.length < 2) {
      feedbackEl.textContent = "Por favor escribe tu nombre completo.";
      feedbackEl.classList.add("is-error");
      form.nombre_completo.focus();
      return;
    }

    if (digitosTelefono.length < 10) {
      feedbackEl.textContent =
        "Ingresa un número de WhatsApp válido (al menos 10 dígitos).";
      feedbackEl.classList.add("is-error");
      form.telefono_whatsapp.focus();
      return;
    }

    const urlWhatsApp = construirUrlWhatsApp({
      nombreCompleto,
      telefonoWhatsApp,
      tipoRegistro,
      notas,
    });

    // Apertura directa en un solo paso
    const ventana = window.open(urlWhatsApp, "_blank", "noopener,noreferrer");

    feedbackEl.textContent = ventana
      ? "Abriendo WhatsApp con tu mensaje listo..."
      : "Si WhatsApp no se abrió automáticamente, usa el enlace de abajo:";
    feedbackEl.classList.add("is-success");

    waBoxEl.innerHTML = `
      <a
        href="${urlWhatsApp}"
        target="_blank"
        rel="noopener noreferrer"
        class="btn btn-primary btn-full"
      >
        Abrir WhatsApp ahora
      </a>
    `;
    waBoxEl.hidden = false;
  });
}

function configurarRecordatorioNavideno() {
  const pill = document.getElementById("floating-festive-pill");
  const btnCerrar = document.getElementById("btn-cerrar-festivo");
  const seccionRegistro = document.getElementById("registro");

  if (!pill) return;

  let cerradoManualmente = false;

  if (btnCerrar) {
    btnCerrar.addEventListener("click", () => {
      cerradoManualmente = true;
      pill.hidden = true;
    });
  }

  if (!seccionRegistro || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (cerradoManualmente) return;
        pill.classList.toggle("is-hidden-by-scroll", entry.isIntersecting);
      });
    },
    { threshold: 0.15 }
  );

  observer.observe(seccionRegistro);
}

function configurarVisorMapaRuta() {
  const lightbox = document.getElementById("mapa-lightbox");
  const triggerFigura = document.getElementById("trigger-mapa-lightbox");
  const btnAmpliar = document.getElementById("btn-ampliar-ruta");
  const btnCerrar = document.getElementById("btn-cerrar-lightbox");

  if (!lightbox) return;

  const abrir = () => {
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const cerrar = () => {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  };

  if (triggerFigura) {
    triggerFigura.addEventListener("click", abrir);
    triggerFigura.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        abrir();
      }
    });
  }

  if (btnAmpliar) btnAmpliar.addEventListener("click", abrir);
  if (btnCerrar) btnCerrar.addEventListener("click", cerrar);

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) cerrar();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.hidden) cerrar();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  iniciarAnimacionesScroll();
  iniciarNieveNavidena();
  iniciarContadorCarrera();
  actualizarEstadoVentanaOficial();
  configurarSelectoresModalidad();
  configurarFormulario();
  configurarRecordatorioNavideno();
  configurarVisorMapaRuta();
});