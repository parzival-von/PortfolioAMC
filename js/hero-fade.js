/* Portada: el bloque del nombre (.hero) se desvanece al hacer scroll y es invisible
   antes de que un botón del busto (hotspot) quede detrás de él. Al volver arriba,
   reaparece.

   Por qué no basta con un fundido por distancia de scroll:
   - Los botones se mueven con la cámara del busto (su camera-orbit depende del scroll)
     y su recorrido cambia con el tamaño de la ventana: a 768x1024 un botón llega al
     texto tras ~40px de scroll y a 375x667 tras ~230px.
   - La cámara no salta: se interpola hacia su posición, así que con un scroll rápido
     los botones llegan con retraso, también al subir.
   Por eso, en cada fotograma se mide dónde están de verdad los botones visibles.

   Reglas:
   - Arriba del todo y con la cámara quieta: opacidad 1 (el diseño original).
   - En cualquier otro caso: la menor entre
       · el fundido por scroll (de 1 a 0 en media ventana, o antes si la página tiene
         menos scroll), y
       · la cercanía del botón visible más próximo: 0 a HUECO px del texto o menos,
         y sube hasta 1 a la distancia que tiene arriba del todo (como mucho HUECO+BANDA).
   - Bajando, o parado después de bajar, la opacidad nunca sube: no reaparece a media
     página. Subiendo, sí.
   - Un botón que arriba del todo cae detrás del texto (en móvil y portátil, Fotografía)
     se oculta mientras se vea el texto. En ese caso el texto se desvanece antes, en la
     primera décima parte del scroll, para que el botón se pueda pulsar enseguida.
   - prefers-reduced-motion: sin fundido gradual; el bloque se oculta o aparece de golpe.
   Solo cambia la opacidad: el h1 sigue en el árbol de accesibilidad. */
(function () {
  'use strict';
  var hero = document.querySelector('.projects .hero');
  var mv = document.querySelector('.projects model-viewer');
  if (!hero || !mv) return;

  var HUECO = 32;   // px entre botón y texto a partir de los cuales el texto ya es invisible
  var BANDA = 64;   // px (como mucho) en los que se va desvaneciendo antes del HUECO
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)');

  var pendiente = false;
  var ultimaY = 0;
  var ultimaOpacidad = 1;
  var subiendo = false;
  var orbitaAnterior = null;
  var distanciaArriba = null; // distancia del botón más cercano arriba del todo, en reposo
  var tapados = [];           // botones que arriba del todo quedan detrás del texto
  var anchoCh = {};

  // Ancho de 1ch con la fuente de las palabras de "Hola maker"
  function ch(el) {
    var fuente = getComputedStyle(el).font;
    if (!(fuente in anchoCh)) {
      var ctx = document.createElement('canvas').getContext('2d');
      ctx.font = fuente;
      anchoCh[fuente] = ctx.measureText('0').width;
    }
    return anchoCh[fuente];
  }

  // Cajas ajustadas al texto: cada línea del nombre, el cargo y "Hola maker"
  function cajasTexto() {
    var cajas = [];
    var rango = document.createRange();
    hero.querySelectorAll('h1, .hero-role, .visible p').forEach(function (el) {
      rango.selectNodeContents(el);
      Array.prototype.push.apply(cajas, rango.getClientRects());
    });
    // Las palabras se escriben y se borran: js/typewriter.js reserva el ancho de la más
    // larga, así que su caja cubre todo lo que llegará a escribirse
    var maquina = hero.querySelector('.visible .typewriter');
    if (maquina) {
      cajas.push(maquina.getBoundingClientRect());
    } else {
      // Sin ese script: la primera palabra, quieta (se reservan 10ch y el cursor)
      hero.querySelectorAll('.visible li').forEach(function (li) {
        var r = li.getBoundingClientRect();
        cajas.push({ left: r.left, top: r.top, right: r.left + ch(li) * 10 + 2, bottom: r.bottom });
      });
    }
    return cajas.filter(function (c) { return c.right > c.left && c.bottom > c.top; });
  }

  // Distancia en px de un botón al texto (Infinity si no está en pantalla)
  function distancia(boton, cajas) {
    var b = boton.getBoundingClientRect();
    if (!b.width || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) return Infinity;
    return cajas.reduce(function (min, c) {
      var dx = Math.max(c.left - b.right, b.left - c.right, 0);
      var dy = Math.max(c.top - b.bottom, b.top - c.bottom, 0);
      return Math.min(min, Math.sqrt(dx * dx + dy * dy));
    }, Infinity);
  }

  // ¿Se ha movido la cámara desde el fotograma anterior? (sigue interpolándose)
  function camaraEnMovimiento() {
    if (typeof mv.getCameraOrbit !== 'function') return false; // model-viewer aún sin cargar
    var o = mv.getCameraOrbit();
    var actual = o.theta.toFixed(4) + ' ' + o.phi.toFixed(4) + ' ' + o.radius.toFixed(4);
    var cambia = orbitaAnterior !== null && actual !== orbitaAnterior;
    orbitaAnterior = actual;
    return cambia;
  }

  function actualizar() {
    pendiente = false;
    var y = Math.max(window.scrollY, 0);
    if (y < ultimaY) subiendo = true;
    else if (y > ultimaY) subiendo = false;

    var enMovimiento = camaraEnMovimiento();
    if (enMovimiento) programar(); // seguir midiendo hasta que la cámara se pare

    var cajas = cajasTexto();
    var botones = Array.prototype.slice.call(mv.querySelectorAll('.Hotspot[data-visible]'));
    var arriba = y === 0 && !enMovimiento;
    if (arriba) tapados = botones.filter(function (h) { return distancia(h, cajas) < HUECO; });
    var d = botones.reduce(function (min, h) {
      return tapados.indexOf(h) < 0 ? Math.min(min, distancia(h, cajas)) : min;
    }, Infinity);
    var opacidad;
    if (arriba) {
      opacidad = 1;
      if (d !== Infinity) distanciaArriba = d;
    } else {
      var scrollMax = document.documentElement.scrollHeight - innerHeight;
      var recorrido = Math.max(Math.min(innerHeight * 0.5, scrollMax * (tapados.length ? 0.1 : 0.8)), 1);
      var base = 1 - y / recorrido;
      var banda = distanciaArriba !== null && distanciaArriba > HUECO ? Math.min(BANDA, distanciaArriba - HUECO) : BANDA;
      var cercania = (d - HUECO) / banda;
      opacidad = Math.max(0, Math.min(1, base, cercania));
      if (!subiendo) opacidad = Math.min(opacidad, ultimaOpacidad);
    }
    ultimaY = y;
    ultimaOpacidad = opacidad;

    if (reducido.matches) opacidad = opacidad > 0.5 ? 1 : 0;
    hero.style.opacity = opacidad;
    hero.classList.toggle('hero-oculto', opacidad === 0);
    mv.querySelectorAll('.Hotspot').forEach(function (h) {
      h.classList.toggle('tras-nombre', opacidad > 0 && tapados.indexOf(h) >= 0);
    });
  }

  function programar() {
    if (!pendiente) {
      pendiente = true;
      requestAnimationFrame(actualizar);
    }
  }
  // Si cambia la geometría (ventana, idioma), se vuelve a calcular sin memoria
  function reiniciar() {
    ultimaOpacidad = 1;
    distanciaArriba = null;
    tapados = [];
    programar();
  }
  // En el móvil la barra de direcciones cambia la altura al hacer scroll: eso no reinicia
  var ventana = { w: innerWidth, h: innerHeight };
  function alRedimensionar() {
    var cambio = innerWidth !== ventana.w || Math.abs(innerHeight - ventana.h) > 150;
    ventana = { w: innerWidth, h: innerHeight };
    if (cambio) reiniciar(); else programar();
  }

  window.addEventListener('scroll', programar, { passive: true });
  window.addEventListener('resize', alRedimensionar);
  mv.addEventListener('camera-change', programar);
  mv.addEventListener('load', programar);
  if (reducido.addEventListener) reducido.addEventListener('change', programar);
  if (window.i18next) i18next.on('languageChanged', function () { requestAnimationFrame(reiniciar); });
  programar();
})();
