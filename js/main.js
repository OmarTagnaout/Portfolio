/* ==========================================================================
   main.js · Comportamiento general de la página
   --------------------------------------------------------------------------
   1. Menú móvil (abrir/cerrar, accesible con teclado)
   2. Enlace activo del menú según la sección visible
   3. Botón "Copiar" del email
   4. Año actual en el pie

   Todo va dentro de una función que se ejecuta sola (IIFE) para no dejar
   variables sueltas en el ámbito global, y en modo estricto para que
   los errores típicos salten en vez de pasar desapercibidos.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. MENÚ MÓVIL
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.getElementById('menu-principal');
    if (!toggle || !nav) return;

    function setOpen(isOpen) {
      nav.classList.toggle('is-open', isOpen);
      // aria-expanded le dice al lector de pantalla si el menú está desplegado
      toggle.setAttribute('aria-expanded', String(isOpen));
    }

    toggle.addEventListener('click', function () {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    // Al elegir una sección, el menú se cierra solo
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });

    // Esc cierra el menú y devuelve el foco al botón, para no "perder" al usuario de teclado
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Si se agranda la ventana a escritorio con el menú abierto, lo reseteamos
    window.matchMedia('(min-width: 721px)').addEventListener('change', function (mq) {
      if (mq.matches) setOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     2. ENLACE ACTIVO SEGÚN EL SCROLL
     IntersectionObserver avisa cuando una sección entra en pantalla.
     Es mucho más eficiente que escuchar el evento scroll y medir a mano.
     ------------------------------------------------------------------------ */
  function initActiveLink() {
    const links = document.querySelectorAll('.site-nav a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;

    // Relaciona cada sección con su enlace: { proyectos: <a>, tecnologias: <a>, ... }
    const linkById = {};
    links.forEach(function (link) {
      linkById[link.getAttribute('href').slice(1)] = link;
    });

    function setActive(id) {
      links.forEach(function (link) { link.removeAttribute('aria-current'); });
      if (linkById[id]) linkById[id].setAttribute('aria-current', 'true');
    }

    // rootMargin estrecha la "zona de detección" a una franja en el centro
    // de la pantalla: la sección activa es la que cruza esa franja.
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    document.querySelectorAll('main section[id]').forEach(function (section) {
      observer.observe(section);
    });
  }

  /* ------------------------------------------------------------------------
     3. COPIAR EL EMAIL
     ------------------------------------------------------------------------ */
  function initCopyButtons() {
    // La API del portapapeles solo existe en contextos seguros (https o localhost).
    // Si no está, el botón sigue oculto y queda el enlace mailto normal.
    if (!navigator.clipboard) return;

    document.querySelectorAll('[data-copy]').forEach(function (button) {
      const feedback = button.parentElement.querySelector('.copy-feedback');
      let timer;

      button.hidden = false;

      button.addEventListener('click', async function () {
        try {
          await navigator.clipboard.writeText(button.dataset.copy);
          showFeedback('Email copiado al portapapeles.');
        } catch (error) {
          showFeedback('No se pudo copiar. Selecciona el email a mano.');
        }
      });

      function showFeedback(message) {
        if (!feedback) return;
        feedback.textContent = message;
        // Borra el mensaje a los 3 s (y reinicia la cuenta si se pulsa varias veces)
        clearTimeout(timer);
        timer = setTimeout(function () { feedback.textContent = ''; }, 3000);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. AÑO DEL PIE
     ------------------------------------------------------------------------ */
  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ------------------------------------------------------------------------
     ARRANQUE
     Con "defer" en el <script>, el HTML ya está listo cuando llega aquí.
     ------------------------------------------------------------------------ */
  initMobileMenu();
  initActiveLink();
  initCopyButtons();
  initYear();
})();
