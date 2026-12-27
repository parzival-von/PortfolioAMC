/* Portada: «Hola maker !», «Hola portal !» y «Hola world !» se escriben y se borran
   como si alguien estuviera tecleando en ese momento.

   - Letra a letra y a ritmo humano: cada pulsación tarda algo distinto, tras un espacio
     y antes de un signo se tarda un poco más, y de vez en cuando hay un titubeo.
   - Se borra con la tecla de retroceso: más rápido y más regular que al escribir.
   - El cursor va justo detrás de la última letra. Fijo mientras se escribe o se borra;
     parpadea (encendido y apagado, como un cursor de texto) mientras espera.
   - Las palabras salen de la lista traducida (data-i18n), que sigue en la página para
     los lectores de pantalla; lo que se teclea es aria-hidden. Se leen al empezar cada
     palabra, así que un cambio de idioma entra en la siguiente.
   - El hueco se reserva con el ancho de la palabra más larga: el bloque no cambia de
     tamaño al escribir, y js/hero-fade.js usa esa caja para saber dónde habrá texto.
   - prefers-reduced-motion: la primera palabra entera y quieta, con el cursor fijo.
   - Sin JavaScript se ve la primera palabra, quieta (css/components/inicio.css). */
(function () {
  'use strict';
  var visible = document.querySelector('.projects .hero .content .visible');
  var lista = visible && visible.querySelector('ul');
  if (!lista) return;

  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)');

  var maquina = document.createElement('span');
  maquina.className = 'typewriter';
  maquina.setAttribute('aria-hidden', 'true');
  var texto = document.createElement('span');
  texto.className = 'typewriter-texto';
  var cursor = document.createElement('span');
  cursor.className = 'typewriter-cursor';
  maquina.appendChild(texto);
  maquina.appendChild(cursor);
  lista.parentNode.insertBefore(maquina, lista.nextSibling);
  visible.classList.add('typewriter-activo');

  var temporizador = null;
  var indice = 0;

  function azar(min, max) {
    return min + Math.random() * (max - min);
  }

  function palabras() {
    return Array.prototype.map.call(lista.querySelectorAll('li'), function (li) {
      return li.textContent.trim();
    }).filter(Boolean);
  }

  // Reserva el ancho de la palabra más larga (medido en la propia lista, con la misma fuente)
  function reservarHueco() {
    var rango = document.createRange();
    var max = 0;
    lista.querySelectorAll('li').forEach(function (li) {
      rango.selectNodeContents(li);
      max = Math.max(max, rango.getBoundingClientRect().width);
    });
    maquina.style.minWidth = Math.ceil(max + cursor.getBoundingClientRect().width + 2) + 'px';
  }

  // Milisegundos hasta pulsar `siguiente` después de `anterior`
  function retardoTecla(anterior, siguiente) {
    var t = 55 + (Math.random() + Math.random()) * 55;     // 55–165 ms, casi siempre ~110
    if (anterior === ' ') t += azar(40, 120);             // tras el espacio
    if (/[!¡?¿.,;:]/.test(siguiente)) t += azar(60, 140); // los signos llevan Mayús
    if (Math.random() < 0.08) t += azar(120, 260);        // titubeo
    return t;
  }

  function esperar(ms, siguiente) {
    clearTimeout(temporizador);
    temporizador = setTimeout(siguiente, ms);
  }

  function tecleando(si) {
    maquina.classList.toggle('escribiendo', si);
  }

  function escribir(palabra, n) {
    texto.textContent = palabra.slice(0, n);
    if (n < palabra.length) {
      tecleando(true);
      esperar(retardoTecla(palabra.charAt(n - 1), palabra.charAt(n)), function () {
        escribir(palabra, n + 1);
      });
    } else {
      tecleando(false); // palabra entera: el cursor parpadea mientras se lee
      esperar(azar(1700, 2300), function () { borrar(); });
    }
  }

  function borrar() {
    var actual = texto.textContent;
    if (actual.length) {
      tecleando(true);
      texto.textContent = actual.slice(0, -1);
      esperar(azar(45, 80), borrar);
    } else {
      tecleando(false); // vacío: un momento antes de la siguiente palabra
      indice++;
      esperar(azar(350, 600), siguientePalabra);
    }
  }

  function siguientePalabra() {
    var todas = palabras();
    if (!todas.length) return;
    reservarHueco();
    indice %= todas.length;
    escribir(todas[indice], 1);
  }

  function arrancar() {
    clearTimeout(temporizador);
    indice = 0;
    texto.textContent = '';
    reservarHueco();
    if (reducido.matches) {
      tecleando(false);
      texto.textContent = palabras()[0] || '';
      return;
    }
    esperar(600, siguientePalabra);
  }

  if (reducido.addEventListener) reducido.addEventListener('change', arrancar);
  // Con la fuente ya cargada, el ancho reservado es el bueno
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reservarHueco);
  // Tras traducir (index.html traduce 100 ms después del cambio de idioma)
  if (window.i18next) i18next.on('languageChanged', function () {
    setTimeout(function () {
      reservarHueco();
      if (reducido.matches) texto.textContent = palabras()[0] || '';
    }, 150);
  });
  arrancar();
})();
