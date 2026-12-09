/* ───────────────────────────────────────────────────────────────
   «Nuestras condiciones»: Premium frente a Excelente.
   Los datos salen de CONFIG.condiciones (config.js) y los precios
   de los productos que ya trae productos.js.
   ─────────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var C = window.CONFIG || {};
  var D = C.condiciones;
  if (!D || !Array.isArray(D.categorias)) return;

  var TIENDA = 'https://' + (C.tienda || 'tekeno.com');
  var URL_COLECCION = TIENDA + '/collections/' + (C.coleccion || 'shappi');
  var RUTA = 'assets/img/condiciones/';
  var NOMBRES = { premium: 'Premium', excelente: 'Excelente' };

  /* ── Iconos lineales ─────────────────────────────────────── */
  var ICONOS = {
    pantalla: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M10 18.5h4"/>',
    cuerpo: '<rect x="6" y="3" width="12" height="18" rx="3"/><circle cx="9.5" cy="7" r="1.5"/>',
    laptop: '<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 18.5h18"/>',
    reloj: '<rect x="7" y="7" width="10" height="10" rx="2.5"/><path d="M9 7l1-4h4l1 4M9 17l1 4h4l1-4"/>',
    velocimetro: '<path d="M4 16a8 8 0 1 1 16 0"/><path d="m12 16 4-5"/><circle cx="12" cy="16" r="1"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    escudo: '<path d="M12 2.5 4.5 5.5V11c0 4.6 3.2 8.8 7.5 10.5 4.3-1.7 7.5-5.9 7.5-10.5V5.5z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    ojo: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  };
  function icono(n) {
    return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (ICONOS[n] || '') + '</svg>';
  }
  var ICONO_CUERPO = { phones: 'cuerpo', tablets: 'cuerpo', watches: 'reloj', laptops: 'laptop' };

  /* ── Utilidades ──────────────────────────────────────────── */
  function escapar(t) {
    return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function dinero(n, moneda) {
    try { return new Intl.NumberFormat('es-EC', { style: 'currency', currency: moneda || 'USD' }).format(n); }
    catch (e) { return '$' + Number(n).toFixed(2); }
  }
  function srcset(clave) {
    return [600, 900, 1200].map(function (w) { return RUTA + clave + '-' + w + '.webp ' + w + 'w'; }).join(', ');
  }
  /* Pasa un punto en % de la foto a % del escenario cuadrado (object-fit: contain). */
  function aEscenario(cat, x, y) {
    var w = cat.ancho || 1, h = cat.alto || 1;
    if (w < h) return [(1 - w / h) * 50 + x * w / h, y];
    return [x, (1 - h / w) * 50 + y * h / w];
  }
  /* Las url() en variables CSS se resuelven desde la hoja de estilos: van absolutas. */
  function absoluta(r) { try { return new URL(r, document.baseURI).href; } catch (e) { return r; } }
  function tags(p) { return (p.tags || []).map(function (t) { return String(t).toLowerCase(); }); }

  /* ── Precios por categoría y condición ───────────────────── */
  function precios(productos, cat) {
    var etq = String(cat.etiqueta).toLowerCase();
    var res = { premium: null, excelente: null, ahorro: 0, moneda: 'USD' };
    var porTitulo = {};
    (productos || []).forEach(function (p) {
      var t = tags(p);
      if (t.indexOf(etq) === -1 || p.availableForSale === false) return;
      var cond = t.indexOf('premium') !== -1 ? 'premium' : (t.indexOf('excelente') !== -1 ? 'excelente' : '');
      if (!cond) return;
      var pr = p.priceRange && p.priceRange.minVariantPrice;
      if (!pr) return;
      var n = Number(pr.amount);
      res.moneda = pr.currencyCode || res.moneda;
      if (res[cond] === null || n < res[cond]) res[cond] = n;
      var clave = String(p.title).trim().toLowerCase();
      porTitulo[clave] = porTitulo[clave] || {};
      var prev = porTitulo[clave][cond];
      if (prev == null || n < prev) porTitulo[clave][cond] = n;
    });
    /* «Ahorras hasta»: el mismo modelo en las dos condiciones, el mayor ahorro. */
    Object.keys(porTitulo).forEach(function (k) {
      var m = porTitulo[k];
      if (m.premium && m.excelente && m.excelente < m.premium) {
        var a = Math.floor((1 - m.excelente / m.premium) * 100);
        if (a > res.ahorro) res.ahorro = a;
      }
    });
    return res;
  }

  /* ── Una instancia de la sección ─────────────────────────── */
  function iniciar(raiz) {
    var cats = D.categorias;
    var params = new URLSearchParams(location.search);
    var estado = {
      cat: Math.max(0, cats.findIndex(function (c) { return c.clave === params.get('cat'); })),
      cond: params.get('cond') === 'excelente' ? 'excelente' : 'premium',
      div: 50,
    };

    /* Pestañas de categoría */
    var tabsCat = raiz.querySelector('[data-tabs-cat]');
    tabsCat.innerHTML = cats.map(function (c, i) {
      return '<button type="button" role="tab" class="cond__tab" id="' + raiz.id + '-tab-' + c.clave + '" ' +
        'aria-controls="' + raiz.id + '-panel" data-i="' + i + '">' +
        '<img src="' + RUTA + c.clave + '-mini.webp" alt="" width="48" height="48" loading="lazy">' +
        '<span>' + escapar(c.nombre) + '</span></button>';
    }).join('');

    /* Selector de condición */
    var tabsCond = raiz.querySelector('[data-tabs-cond]');
    tabsCond.innerHTML =
      '<span class="cond__pastilla" aria-hidden="true"></span>' +
      '<button type="button" role="tab" class="cond__seg" data-cond="premium">★ Premium</button>' +
      '<button type="button" role="tab" class="cond__seg" data-cond="excelente">✓ Excelente</button>';

    /* Escenario */
    var lienzo = raiz.querySelector('[data-lienzo]');
    var mundo = function (clase) {
      return '<div class="esc__mundo">' +
        '<img class="esc__foto" alt="" draggable="false" sizes="(max-width: 749px) 92vw, 560px">' +
        '<div class="esc__marcas ' + clase + '"></div></div>';
    };
    lienzo.innerHTML =
      mundo('esc__marcas--divisor') +
      '<span class="esc__rotulo esc__rotulo--izq">★ Premium</span>' +
      '<span class="esc__rotulo esc__rotulo--der">✓ Excelente</span>' +
      '<svg class="esc__lineas" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' +
        '<line data-linea="0"/><line data-linea="1"/></svg>' +
      '<span class="esc__punto" data-punto="0"></span><span class="esc__punto" data-punto="1"></span>' +
      '<div class="lupa" data-lupa="0" aria-hidden="true">' + mundo('esc__marcas--cond') + '</div>' +
      '<div class="lupa" data-lupa="1" aria-hidden="true">' + mundo('esc__marcas--cond') + '</div>' +
      '<div class="lupa lupa--libre" data-lupa-libre aria-hidden="true">' + mundo('esc__marcas--divisor') + '</div>' +
      '<div class="esc__divisor" role="slider" tabindex="0" aria-label="Comparar Premium y Excelente" ' +
        'aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="50% Premium">' +
        '<span class="esc__asa"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6-5 6 5 6M15 6l5 6-5 6"/></svg></span>' +
      '</div>';

    var escenario = raiz.querySelector('.cond__escenario');
    var fotos = lienzo.querySelectorAll('.esc__foto');
    var divisor = lienzo.querySelector('.esc__divisor');
    var lupaLibre = lienzo.querySelector('[data-lupa-libre]');
    var info = raiz.querySelector('[data-info]');
    var distancia = raiz.querySelector('[data-distancia]');

    lienzo.style.setProperty('--int', (Math.max(0, Math.min(100, D.intensidad == null ? 70 : D.intensidad)) / 100));
    lienzo.style.setProperty('--textura', 'url("' + absoluta(D.textura) + '")');

    /* ── Pintar ───────────────────────────────────────────── */
    function pintarEscenario(cat) {
      lienzo.style.setProperty('--mascara', 'url("' + absoluta(RUTA + cat.clave + '-mascara.webp') + '")');
      lienzo.style.setProperty('--z', cat.zoom || 3.5);
      lienzo.style.setProperty('--lw', cat.diametro || 34);
      fotos.forEach(function (img) {
        img.srcset = srcset(cat.clave);
        img.src = RUTA + cat.clave + '-900.webp';
      });
      (cat.lupas || []).slice(0, 2).forEach(function (l, i) {
        var a = aEscenario(cat, l.at[0], l.at[1]);
        var lupa = lienzo.querySelector('[data-lupa="' + i + '"]');
        lupa.style.setProperty('--ax', a[0]);
        lupa.style.setProperty('--ay', a[1]);
        lupa.style.setProperty('--px', l.pos[0]);
        lupa.style.setProperty('--py', l.pos[1]);
        if (l.zoom) lupa.style.setProperty('--z', l.zoom);
        if (l.diametro) lupa.style.setProperty('--lw', l.diametro);
        var punto = lienzo.querySelector('[data-punto="' + i + '"]');
        punto.style.left = a[0] + '%';
        punto.style.top = a[1] + '%';
        var linea = lienzo.querySelector('[data-linea="' + i + '"]');
        linea.setAttribute('x1', a[0]); linea.setAttribute('y1', a[1]);
        linea.setAttribute('x2', l.pos[0]); linea.setAttribute('y2', l.pos[1]);
      });
    }

    function pintarInfo() {
      var cat = cats[estado.cat];
      var c = estado.cond;
      var textos = D[c] || {};
      var pantalla = cat.pantallaSiemprePremium ? D.premium.pantalla : textos.pantalla;
      var pr = precios(window.SHAPPI_PRODUCTOS, cat);
      var desde = pr[c];
      var url = URL_COLECCION + '/' + cat.etiqueta + '+' + c;

      var precioHtml = '';
      if (window.SHAPPI_PRODUCTOS && desde !== null) {
        precioHtml = '<p class="info__precio">Desde <strong>' + dinero(desde, pr.moneda) + '</strong></p>';
        if (c === 'excelente' && pr.ahorro > 0) {
          precioHtml += '<p class="info__ahorro">Ahorras hasta ' + pr.ahorro + '% vs Premium</p>';
        }
      } else if (!window.SHAPPI_PRODUCTOS) {
        precioHtml = '<p class="info__precio info__precio--cargando" aria-hidden="true"></p>';
      }

      info.innerHTML =
        '<h3 class="info__titulo">' + (c === 'premium' ? '★ ' : '✓ ') + NOMBRES[c] + '</h3>' +
        '<dl class="info__filas">' +
          '<div class="info__fila"><dt>' + icono('pantalla') + 'Pantalla</dt><dd>' + escapar(pantalla) + '</dd></div>' +
          '<div class="info__fila"><dt>' + icono(ICONO_CUERPO[cat.clave] || 'cuerpo') + escapar(cat.cuerpo || 'Cuerpo') + '</dt><dd>' + escapar(textos.cuerpo) + '</dd></div>' +
          '<div class="info__fila info__fila--ok"><dt>' + icono('velocimetro') + 'Funcionamiento</dt><dd>Funciona al 100%.</dd></div>' +
        '</dl>' +
        '<p class="info__nota">' + icono('check') + escapar(D.nota) + '</p>' +
        '<p class="info__chip">' + icono('escudo') + escapar(D.chipGarantia) + '</p>' +
        precioHtml +
        '<a class="boton boton--principal info__boton" href="' + url + '" target="_blank" rel="noopener">Ver ' +
          escapar(cat.nombre.toLowerCase()) + ' ' + NOMBRES[c] + '</a>';

      distancia.innerHTML = icono('ojo') + '<span class="dist__regla" aria-hidden="true"></span><span>' + escapar(textos.distancia) + '</span>';
    }

    function marcarControles() {
      tabsCat.querySelectorAll('[role="tab"]').forEach(function (b, i) {
        var on = i === estado.cat;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
      });
      tabsCond.querySelectorAll('[role="tab"]').forEach(function (b) {
        var on = b.getAttribute('data-cond') === estado.cond;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
      });
      tabsCond.classList.toggle('es-excelente', estado.cond === 'excelente');
      raiz.querySelector('[role="tabpanel"]').setAttribute('aria-labelledby', raiz.id + '-tab-' + cats[estado.cat].clave);
      lienzo.classList.toggle('cond-excelente', estado.cond === 'excelente');
    }

    function ponerDivisor(v, animar) {
      estado.div = Math.max(0, Math.min(100, v));
      lienzo.classList.toggle('animando', !!animar);
      lienzo.style.setProperty('--div', estado.div);
      divisor.setAttribute('aria-valuenow', Math.round(estado.div));
      divisor.setAttribute('aria-valuetext', Math.round(estado.div) + '% Premium');
    }

    function guardarUrl() {
      try {
        var u = new URL(location.href);
        u.searchParams.set('cat', cats[estado.cat].clave);
        u.searchParams.set('cond', estado.cond);
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (e) { /* sin URL API: da igual */ }
    }

    /* Crossfade de 250 ms entre categorías */
    var cargando = 0;
    function cambiarCategoria(i, primera) {
      estado.cat = i;
      var cat = cats[i];
      var turno = ++cargando;
      escenario.classList.add('cambiando');
      setTimeout(function () {
        if (turno !== cargando) return;
        escenario.classList.add('cargando');
        pintarEscenario(cat);
        var img = fotos[0];
        var listo = function () {
          if (turno !== cargando) return;
          escenario.classList.remove('cargando', 'cambiando');
        };
        if (img.complete && img.naturalWidth) listo();
        else { img.addEventListener('load', listo, { once: true }); img.addEventListener('error', listo, { once: true }); }
      }, primera ? 0 : 250);
      marcarControles();
      pintarInfo();
      if (!primera) guardarUrl();
    }

    function cambiarCondicion(c) {
      estado.cond = c;
      ponerDivisor(c === 'premium' ? 100 : 0, true);
      marcarControles();
      info.classList.add('cambiando');
      setTimeout(function () { pintarInfo(); info.classList.remove('cambiando'); }, 150);
      guardarUrl();
    }

    /* ── Eventos de las pestañas ─────────────────────────── */
    function teclasTabs(cont, alElegir) {
      cont.addEventListener('keydown', function (e) {
        var bs = Array.prototype.slice.call(cont.querySelectorAll('[role="tab"]'));
        var i = bs.indexOf(document.activeElement);
        if (i === -1) return;
        var n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % bs.length;
        if (e.key === 'ArrowLeft') n = (i - 1 + bs.length) % bs.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = bs.length - 1;
        if (n === null) return;
        e.preventDefault();
        bs[n].focus();
        alElegir(bs[n]);
      });
    }
    tabsCat.addEventListener('click', function (e) {
      var b = e.target.closest('[role="tab"]');
      if (b && Number(b.getAttribute('data-i')) !== estado.cat) cambiarCategoria(Number(b.getAttribute('data-i')));
    });
    teclasTabs(tabsCat, function (b) { cambiarCategoria(Number(b.getAttribute('data-i'))); });
    tabsCond.addEventListener('click', function (e) {
      var b = e.target.closest('[role="tab"]');
      if (b) cambiarCondicion(b.getAttribute('data-cond'));
    });
    teclasTabs(tabsCond, function (b) { cambiarCondicion(b.getAttribute('data-cond')); });

    /* ── Divisor arrastrable ─────────────────────────────── */
    function porcentaje(e) {
      var r = lienzo.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100];
    }
    var arrastrando = false;
    divisor.addEventListener('pointerdown', function (e) {
      arrastrando = true;
      divisor.setPointerCapture(e.pointerId);
      ocultarLibre();
      e.preventDefault();
    });
    divisor.addEventListener('pointermove', function (e) {
      if (arrastrando) ponerDivisor(porcentaje(e)[0], false);
    });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      divisor.addEventListener(t, function () { arrastrando = false; });
    });
    divisor.addEventListener('keydown', function (e) {
      var paso = e.shiftKey ? 10 : 2, v = null;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = estado.div - paso;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = estado.div + paso;
      if (e.key === 'Home') v = 0;
      if (e.key === 'End') v = 100;
      if (v === null) return;
      e.preventDefault();
      ponerDivisor(v, false);
    });

    /* ── Lupa libre: cursor en escritorio, mantener pulsado en móvil ── */
    function moverLibre(e) {
      var p = porcentaje(e);
      lupaLibre.style.setProperty('--ax', p[0]);
      lupaLibre.style.setProperty('--ay', p[1]);
      lupaLibre.style.setProperty('--px', p[0]);
      lupaLibre.style.setProperty('--py', p[1]);
    }
    function ocultarLibre() { lienzo.classList.remove('libre-activa'); }
    var finoConHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    lienzo.addEventListener('pointermove', function (e) {
      if (arrastrando || e.target.closest('.esc__divisor')) { ocultarLibre(); return; }
      if (e.pointerType === 'mouse' && finoConHover.matches) {
        moverLibre(e);
        lienzo.classList.add('libre-activa');
      } else if (lienzo.classList.contains('libre-activa')) {
        moverLibre(e);
      }
    });
    lienzo.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') ocultarLibre(); });

    var temporizador = null;
    lienzo.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' || e.target.closest('.esc__divisor')) return;
      clearTimeout(temporizador);
      temporizador = setTimeout(function () { moverLibre(e); lienzo.classList.add('libre-activa'); }, 350);
    });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      lienzo.addEventListener(t, function (e) {
        if (e.pointerType === 'mouse') return;
        clearTimeout(temporizador);
        ocultarLibre();
      });
    });
    lienzo.addEventListener('touchmove', function (e) {
      if (lienzo.classList.contains('libre-activa')) {
        e.preventDefault();
        var t = e.touches[0];
        moverLibre({ clientX: t.clientX, clientY: t.clientY });
      } else { clearTimeout(temporizador); }
    }, { passive: false });
    lienzo.addEventListener('contextmenu', function (e) { if (lienzo.classList.contains('libre-activa')) e.preventDefault(); });

    /* ── Precarga de las cuatro fotos al acercarse ───────── */
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (ents) {
        if (!ents.some(function (en) { return en.isIntersecting; })) return;
        io.disconnect();
        cats.forEach(function (c) {
          var im = new Image();
          im.sizes = '(max-width: 749px) 92vw, 560px';
          im.srcset = srcset(c.clave);
          var m = new Image(); m.src = RUTA + c.clave + '-mascara.webp';
        });
        var t = new Image(); t.src = D.textura;
      }, { rootMargin: '400px 0px' });
      io.observe(raiz);
    }

    /* Precios cuando llegan los productos */
    document.addEventListener('shappi:productos', pintarInfo);

    ponerDivisor(50, false);
    cambiarCategoria(estado.cat, true);
  }

  document.querySelectorAll('[data-condiciones]').forEach(iniciar);
})();
