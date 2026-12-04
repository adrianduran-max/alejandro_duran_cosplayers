/* =========================================================
   script.js — Cosplays (Trabajo Final, Alejandro Durán)
   Se carga en todas las páginas (index, eventos, populares).
   Cada función revisa si su elemento existe antes de actuar.
   ========================================================= */

document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
  menuMovil();
  marcarPaginaActual();
  sombraHeader();
  botonArriba();
  animarAlBajar();
  imagenesDeRespaldo();
  modalDetalle();
  buscadorEventos();
  anioActual();
});

/* 1. Menú hamburguesa en móviles */
function menuMovil() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('nav');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const abierto = nav.classList.toggle('abierto');
    toggle.setAttribute('aria-expanded', abierto);
    toggle.textContent = abierto ? '✕' : '☰';
  });

  nav.querySelectorAll('a').forEach(enlace =>
    enlace.addEventListener('click', () => {
      nav.classList.remove('abierto');
      toggle.setAttribute('aria-expanded', false);
      toggle.textContent = '☰';
    })
  );
}

/* 2. Subraya en el menú la página en la que estás (como en el wireframe) */
function marcarPaginaActual() {
  const pagina = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach(enlace => {
    const destino = enlace.getAttribute('href');
    if (destino === pagina) {
      enlace.classList.add('activo');
      enlace.setAttribute('aria-current', 'page');
    }
  });
}

/* 3. Sombra en el header al hacer scroll */
function sombraHeader() {
  const header = document.querySelector('.header');
  if (!header) return;
  const actualizar = () => header.classList.toggle('header--sombra', window.scrollY > 10);
  window.addEventListener('scroll', actualizar, { passive: true });
  actualizar();
}

/* 4. Botón flotante "volver arriba" */
function botonArriba() {
  const boton = document.getElementById('btnArriba');
  if (!boton) return;
  window.addEventListener('scroll', () => {
    boton.classList.toggle('btn-flotante--visible', window.scrollY > 400);
  }, { passive: true });
  boton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* 5. Los elementos con .aparecer se animan al entrar en pantalla */
function animarAlBajar() {
  const elementos = document.querySelectorAll('.aparecer');
  if (!('IntersectionObserver' in window)) {
    elementos.forEach(el => el.classList.add('visible'));
    return;
  }
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add('visible');
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.15 });
  elementos.forEach(el => observador.observe(el));
}

/* 6. Si una imagen no carga (ruta mal escrita), muestra un recuadro en su lugar */
function imagenesDeRespaldo() {
  document.querySelectorAll('img').forEach(img => {
    const reemplazar = () => {
      const caja = document.createElement('div');
      caja.className = 'placeholder-img ' + img.className;
      caja.setAttribute('role', 'img');
      caja.setAttribute('aria-label', img.alt);
      caja.textContent = 'Imagen no encontrada: ' + img.getAttribute('src');
      img.replaceWith(caja);
    };
    if (img.complete && img.naturalWidth === 0) reemplazar();
    else img.addEventListener('error', reemplazar);
  });
}

/* 7. Ventana modal con el detalle de tarjetas, eventos y productos.
      Lee los atributos data-titulo y data-texto del elemento. */
function modalDetalle() {
  const modal = document.getElementById('modalDetalle');
  if (!modal) return;
  const titulo = document.getElementById('modalTitulo');
  const texto = document.getElementById('modalTexto');
  let ultimoFoco = null;

  const abrir = (elemento) => {
    ultimoFoco = document.activeElement;
    titulo.textContent = elemento.dataset.titulo || '';
    texto.textContent = elemento.dataset.texto || '';
    modal.classList.add('modal--abierto');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modal.querySelector('.modal__cerrar').focus();
  };

  const cerrar = () => {
    modal.classList.remove('modal--abierto');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (ultimoFoco) ultimoFoco.focus();
  };

  // Tarjetas y productos: clic en toda la tarjeta. Eventos: botón "Ver detalles".
  document.querySelectorAll('.tarjeta--interactiva[data-titulo]').forEach(el => {
    el.setAttribute('tabindex', '0');
    el.addEventListener('click', () => abrir(el));
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(el); }
    });
  });
  document.querySelectorAll('.evento__btn').forEach(btn =>
    btn.addEventListener('click', () => abrir(btn.closest('.evento')))
  );

  modal.querySelectorAll('.modal__cerrar, .modal__cerrar-btn').forEach(b => b.addEventListener('click', cerrar));
  modal.addEventListener('click', e => { if (e.target === modal) cerrar(); });   // clic fuera
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('modal--abierto')) cerrar();
  });
}

/* 8. Buscador de la página de eventos */
function buscadorEventos() {
  const input = document.getElementById('buscarEvento');
  const lista = document.getElementById('listaEventos');
  const aviso = document.getElementById('sinResultados');
  if (!input || !lista) return;

  const normalizar = t => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  input.addEventListener('input', () => {
    const busqueda = normalizar(input.value.trim());
    let visibles = 0;
    lista.querySelectorAll('.evento').forEach(evento => {
      const coincide = normalizar(evento.textContent).includes(busqueda);
      evento.hidden = !coincide;
      if (coincide) visibles++;
    });
    if (aviso) aviso.hidden = visibles > 0;
  });
}

/* 9. Año actual en el pie de página */
function anioActual() {
  const anio = new Date().getFullYear();
  document.querySelectorAll('.anio-actual').forEach(el => (el.textContent = anio));
}
