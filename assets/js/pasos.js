/* ───────────────────────────────────────────────────────────────
   «Así compras Shappi en Tekeno»: los pasos aparecen al llegar a la
   sección y se van resaltando uno a uno. Al tocar o pasar el ratón
   por un paso, se queda ese y la rotación se detiene un rato.
   ─────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var lista = document.querySelector('[data-pasos]');
  if (!lista) return;
  var pasos = Array.prototype.slice.call(lista.children);
  var pista = lista.parentNode.querySelector('.pasos__pista');
  var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var activo = 0, reloj = null, pausaHasta = 0, visible = false;

  pasos.forEach(function (li, i) {
    li.tabIndex = 0;
    li.addEventListener('mouseenter', function () { elegir(i, true); });
    li.addEventListener('click', function () { elegir(i, true); });
    li.addEventListener('focus', function () { elegir(i, true); });
  });

  function elegir(i, aMano) {
    activo = i;
    pasos.forEach(function (li, j) {
      li.classList.toggle('es-activo', j === i);
      if (j === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    if (pista) pista.style.setProperty('--activo', i);
    if (aMano) pausaHasta = Date.now() + 8000;
  }

  function avanzar() {
    if (!visible || Date.now() < pausaHasta) return;
    elegir((activo + 1) % pasos.length, false);
  }

  elegir(0, false);
  if (!('IntersectionObserver' in window)) return;
  if (!quieto) lista.classList.add('por-ver');
  new IntersectionObserver(function (ents) {
    visible = ents[0].isIntersecting;
    if (visible) {
      lista.classList.add('visto');
      lista.classList.remove('por-ver');
      setTimeout(function () { lista.classList.remove('visto'); }, 1000);
      if (!quieto && !reloj) reloj = setInterval(avanzar, 3000);
    }
  }, { threshold: 0.35 }).observe(lista);
})();
