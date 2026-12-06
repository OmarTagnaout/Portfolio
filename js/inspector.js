/* ==========================================================================
   inspector.js · "Modo inspector"
   --------------------------------------------------------------------------
   Una vista de rayos X de la propia web, inspirada en las DevTools:
   - Se activa con el botón </> de la cabecera o con la tecla I.
   - Al pasar el ratón (o moverse con Tab) por un elemento, lo resalta y
     muestra su etiqueta, su tamaño, su fuente y su color.
   - El panel explica POR QUÉ esa parte está hecha así. Los textos están
     en el HTML, en el atributo data-note de cada bloque marcado con data-inspect.
   - Se cierra con Esc o con el botón del panel.

   Idea clave: no modifica la maquetación. Solo añade una clase al <html>
   (para los contornos) y mueve una caja con position: fixed por encima.
   ========================================================================== */
(function () {
  'use strict';

  /* --- Referencias al DOM --- */
  const root = document.documentElement;
  const toggle = document.querySelector('.inspector-toggle');
  const box = document.querySelector('.inspector-box');
  const boxTag = document.querySelector('.inspector-box__tag');
  const panel = document.querySelector('.inspector-panel');
  const hint = document.querySelector('.hero__hint');

  // Si falta alguna pieza del HTML, no hacemos nada (y no rompemos el resto de la página)
  if (!toggle || !box || !panel) return;

  const closeBtn = panel.querySelector('.inspector-panel__close');
  const selectorEl = panel.querySelector('.inspector-panel__selector');
  const noteEl = panel.querySelector('.inspector-panel__note');
  const props = {
    size: panel.querySelector('[data-prop="size"]'),
    font: panel.querySelector('[data-prop="font"]'),
    color: panel.querySelector('[data-prop="color"]'),
  };

  const DEFAULT_NOTE = noteEl.textContent.trim();

  /* --- Estado --- */
  let isActive = false;
  let current = null;      // elemento que se está inspeccionando ahora
  let frameRequested = false;

  /* ------------------------------------------------------------------------
     ACTIVAR / DESACTIVAR
     ------------------------------------------------------------------------ */
  function enable() {
    isActive = true;
    root.classList.add('is-inspecting');
    toggle.setAttribute('aria-pressed', 'true');
    panel.hidden = false;

    document.addEventListener('pointerover', onPointerOver);
    document.addEventListener('focusin', onFocusIn);
    // { passive: true } promete al navegador que no cancelaremos el scroll: así no lo frena
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
  }

  function disable() {
    isActive = false;
    current = null;
    root.classList.remove('is-inspecting');
    toggle.setAttribute('aria-pressed', 'false');
    panel.hidden = true;
    box.hidden = true;

    document.removeEventListener('pointerover', onPointerOver);
    document.removeEventListener('focusin', onFocusIn);
    window.removeEventListener('scroll', requestUpdate);
    window.removeEventListener('resize', requestUpdate);

    // Devuelve el panel a su estado inicial para la próxima vez
    selectorEl.textContent = 'Pasa el ratón o navega con Tab por la página.';
    noteEl.textContent = DEFAULT_NOTE;
    Object.values(props).forEach(function (el) { el.textContent = '—'; });
  }

  function toggleInspector() {
    if (isActive) disable();
    else enable();
  }

  /* ------------------------------------------------------------------------
     ELEGIR QUÉ INSPECCIONAR
     ------------------------------------------------------------------------ */
  function onPointerOver(event) {
    inspect(event.target);
  }

  function onFocusIn(event) {
    inspect(event.target);
  }

  function inspect(el) {
    // Ignora el propio panel y los contenedores generales de la página
    if (!(el instanceof Element)) return;
    if (panel.contains(el)) return;
    if (el === root || el === document.body || el.tagName === 'MAIN') return;
    if (el === current) return;

    current = el;
    updatePanel(el);
    updateBox();
  }

  /* ------------------------------------------------------------------------
     PINTAR LA CAJA
     getBoundingClientRect() da la posición del elemento respecto a la ventana,
     que es justo lo que necesita una caja con position: fixed.
     ------------------------------------------------------------------------ */
  function updateBox() {
    if (!current) return;
    const rect = current.getBoundingClientRect();

    box.hidden = false;
    box.style.top = rect.top + 'px';
    box.style.left = rect.left + 'px';
    box.style.width = rect.width + 'px';
    box.style.height = rect.height + 'px';
    // Si el elemento toca el borde superior, la etiqueta se pondría fuera de la pantalla
    box.classList.toggle('inspector-box--tag-inside', rect.top < 24);
    boxTag.textContent = describe(current) + '  ' + Math.round(rect.width) + '×' + Math.round(rect.height);
  }

  // Al hacer scroll la caja tiene que seguir al elemento. requestAnimationFrame
  // agrupa todas las actualizaciones en una por fotograma (como mucho 60 por segundo).
  function requestUpdate() {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(function () {
      frameRequested = false;
      updateBox();
    });
  }

  /* ------------------------------------------------------------------------
     RELLENAR EL PANEL
     ------------------------------------------------------------------------ */
  function updatePanel(el) {
    const styles = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const colorHex = rgbToHex(styles.color);

    selectorEl.textContent = describe(el);
    props.size.textContent = Math.round(rect.width) + ' × ' + Math.round(rect.height) + ' px';
    props.font.textContent = styles.fontSize + ' · ' + firstFont(styles.fontFamily) + ' · ' + styles.fontWeight;

    // Muestra de color + código hexadecimal
    props.color.textContent = '';
    const swatch = document.createElement('span');
    swatch.className = 'inspector-swatch';
    swatch.style.background = styles.color;
    props.color.append(swatch, colorHex);

    // La explicación viene del bloque marcado más cercano (el propio elemento o un antecesor).
    // Solo se cambia si es distinta: así el lector de pantalla no repite el mismo texto.
    const owner = el.closest('[data-inspect]');
    const note = owner ? owner.dataset.note : DEFAULT_NOTE;
    if (note && noteEl.textContent !== note) noteEl.textContent = note;
  }

  /* ------------------------------------------------------------------------
     UTILIDADES
     ------------------------------------------------------------------------ */

  // Devuelve algo como <a#id.btn.btn--primary> (máximo dos clases para que quepa)
  function describe(el) {
    let label = el.tagName.toLowerCase();
    if (el.id) label += '#' + el.id;
    const classes = Array.from(el.classList).slice(0, 2);
    if (classes.length) label += '.' + classes.join('.');
    return '<' + label + '>';
  }

  // "rgb(236, 232, 225)" → "#ece8e1"
  function rgbToHex(rgb) {
    const parts = rgb.match(/\d+/g);
    if (!parts) return rgb;
    return '#' + parts.slice(0, 3).map(function (n) {
      return Number(n).toString(16).padStart(2, '0');
    }).join('');
  }

  // '"Anton", Impact, sans-serif' → 'Anton'
  function firstFont(family) {
    return family.split(',')[0].replace(/["']/g, '').trim();
  }

  // No queremos que la tecla I active el inspector mientras alguien escribe
  function isTyping(target) {
    return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
  }

  /* ------------------------------------------------------------------------
     EVENTOS DE ARRANQUE
     ------------------------------------------------------------------------ */
  toggle.hidden = false;
  toggle.addEventListener('click', toggleInspector);
  closeBtn.addEventListener('click', function () {
    disable();
    toggle.focus(); // el foco vuelve a un sitio lógico en vez de perderse
  });

  document.addEventListener('keydown', function (event) {
    if (event.ctrlKey || event.metaKey || event.altKey || isTyping(event.target)) return;

    if (event.key === 'i' || event.key === 'I') {
      toggleInspector();
    } else if (event.key === 'Escape' && isActive) {
      // Si el foco estaba dentro del panel, al ocultarlo se perdería: lo llevamos al botón
      const focusWasInPanel = panel.contains(document.activeElement);
      disable();
      if (focusWasInPanel) toggle.focus();
    }
  });

  // La pista "Pulsa I" solo tiene sentido con teclado y ratón (no en móvil)
  if (hint && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hint.hidden = false;
  }
})();
