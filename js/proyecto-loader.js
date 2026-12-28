/* Página de proyectos (ar.html): un proyecto cada vez, con los datos de js/proyectos.js.

   - Arriba, las categorías; a la izquierda, los proyectos de la categoría; en el centro, la
     ficha; a la derecha, el objeto: modelo 3D, fotos o vídeo.
   - ar.html?tema=web (los botones del busto de la portada) abre esa categoría y
     ar.html#ajedrez-dune ese proyecto. La dirección cambia al navegar, para poder copiarla.
   - El modelo 3D no tiene zoom con la rueda, para no quedarse con el scroll de la página; en
     táctil, el gesto vertical también la baja.
   - Al cambiar de idioma se vuelve a pintar el mismo proyecto. */
(function () {
  'use strict';

  var escena = document.getElementById('escena');
  var selector = document.getElementById('selector');
  var ficha = document.getElementById('ficha');
  var objeto = document.getElementById('objeto');
  var tira = document.getElementById('medios');
  var categorias = document.getElementById('categorias');
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  var estrecho = window.matchMedia('(max-width: 1099px)');

  var tema = 'interactivos';
  var posicion = 0; // proyecto dentro de la categoría
  var medio = 0;    // foto, vídeo o modelo dentro del proyecto

  var FLECHAS = {
    cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
    anterior: '<path d="M15 5l-7 7 7 7"/>',
    siguiente: '<path d="M9 5l7 7-7 7"/>'
  };

  function t(clave) {
    return i18next.t(clave);
  }

  // Crea un elemento: el('a', { href: '…', class: '…' }, 'texto' | [hijos])
  function el(etiqueta, atributos, hijos) {
    var nodo = document.createElement(etiqueta);
    Object.keys(atributos || {}).forEach(function (k) {
      if (atributos[k] !== null && atributos[k] !== undefined) nodo.setAttribute(k, atributos[k]);
    });
    [].concat(hijos === undefined ? [] : hijos).forEach(function (h) {
      if (h) nodo.append(h);
    });
    return nodo;
  }

  function icono(programa) {
    var i = window.ICONOS_PROGRAMAS[programa];
    if (!i) return null;
    var caja = document.createElement('template');
    caja.innerHTML = '<svg viewBox="' + i.caja + '" aria-hidden="true">' + i.dibujo + '</svg>';
    return caja.content.firstChild;
  }

  function mediosDe(p) {
    var m = p.media || {};
    var modelos = window.modelos3D.filter(function (x) { return x.proyecto === p.id; }).map(function (x) {
      return { tipo: 'modelo', src: x.src, mini: x.miniatura, camara: x.camara, alt: x.nombre + '. ' + x.descripcion };
    });
    var fotos = (m.imagenes || []).map(function (src, i) {
      return { tipo: 'imagen', src: src, mini: src, alt: p.titulo + ' · ' + t('ar.image') + ' ' + (i + 1) };
    });
    var videos = [];
    var alt = p.titulo + ' · ' + t('ar.video');
    if (m.vimeo) videos.push({ tipo: 'vimeo', src: m.vimeo, mini: fotos[0] && fotos[0].src, alt: alt });
    if (m.video) videos.push({ tipo: 'video', src: m.video, mini: m.poster || (fotos[0] && fotos[0].src), alt: alt });
    if (p.instagramFeed) return [{ tipo: 'instagram' }];
    return modelos.concat(m.vimeo ? videos.concat(fotos) : fotos.concat(videos));
  }

  /* ---------- Imagen ampliada ---------- */
  var visor = el('dialog', { class: 'visor' });
  var visorImg = el('img', { alt: '' });
  var visorFotos = [];
  var visorPos = 0;

  function botonVisor(nombre, accion) {
    var b = el('button', { type: 'button', class: 'visor-' + nombre });
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + FLECHAS[nombre] + '</svg>';
    b.addEventListener('click', accion);
    return b;
  }
  function moverVisor(paso) {
    visorPos = (visorPos + paso + visorFotos.length) % visorFotos.length;
    visorImg.src = visorFotos[visorPos].src;
    visorImg.alt = visorFotos[visorPos].alt;
  }
  var bCerrar = botonVisor('cerrar', function () { visor.close(); });
  var bAnterior = botonVisor('anterior', function () { moverVisor(-1); });
  var bSiguiente = botonVisor('siguiente', function () { moverVisor(1); });
  visor.append(visorImg, bAnterior, bSiguiente, bCerrar);
  visor.addEventListener('click', function (e) {
    if (e.target === visor || e.target === visorImg) visor.close();
  });
  visor.addEventListener('keydown', function (e) {
    if (visorFotos.length < 2) return;
    if (e.key === 'ArrowLeft') moverVisor(-1);
    if (e.key === 'ArrowRight') moverVisor(1);
  });
  // Con el visor abierto, la página de detrás no se mueve
  visor.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
  document.body.append(visor);

  function abrirVisor(fotos, pos) {
    visorFotos = fotos;
    visorPos = pos;
    moverVisor(0);
    bCerrar.setAttribute('aria-label', t('ar.close'));
    bAnterior.setAttribute('aria-label', t('ar.prev'));
    bSiguiente.setAttribute('aria-label', t('ar.next'));
    bAnterior.hidden = bSiguiente.hidden = fotos.length < 2;
    document.documentElement.style.overflow = 'hidden';
    visor.showModal();
  }

  /* ---------- Objeto: modelo, foto o vídeo ---------- */
  function crearModelo(m) {
    var v = el('model-viewer', {
      src: m.src, alt: m.alt,
      // En pantallas estrechas, distancia automática: el modelo cabe entero a lo ancho
      'camera-orbit': estrecho.matches ? m.camara.replace(/\S+$/, 'auto') : m.camara,
      'camera-controls': '', 'disable-zoom': '', 'disable-pan': '', 'touch-action': 'pan-y',
      'interaction-prompt': 'none', 'auto-rotate': reducido.matches ? null : '',
      'auto-rotate-delay': 1000, 'rotation-per-second': '14deg',
      'shadow-intensity': 1, 'shadow-softness': 0.8, exposure: 1.05, 'tone-mapping': 'aces',
      ar: '', 'ar-modes': 'webxr scene-viewer quick-look'
    }, el('button', { slot: 'ar-button', type: 'button', class: 'Hotspot boton-ar' }, t('ar.viewAr')));
    return [v, el('p', { class: 'pista' }, t('ar.dragHint'))];
  }

  function mostrarMedio(medios, i) {
    medio = i;
    var m = medios[i];
    var nodos;
    if (m.tipo === 'modelo') {
      nodos = crearModelo(m);
    } else if (m.tipo === 'vimeo') {
      nodos = [el('iframe', {
        src: 'https://player.vimeo.com/video/' + m.src + '?dnt=1&title=0&byline=0&portrait=0',
        title: m.alt, allow: 'fullscreen; picture-in-picture', referrerpolicy: 'strict-origin-when-cross-origin'
      })];
    } else if (m.tipo === 'video') {
      nodos = [el('video', { src: m.src, poster: m.mini, controls: '', playsinline: '', preload: 'none', 'aria-label': m.alt })];
    } else if (m.tipo === 'instagram') {
      nodos = [el('iframe', { class: 'instagram', src: 'https://www.instagram.com/ottermarc/embed', title: 'Instagram · @ottermarc', scrolling: 'no' })];
    } else {
      var boton = el('button', { type: 'button', class: 'ampliar', 'aria-label': t('ar.enlarge') + ': ' + m.alt },
        el('img', { src: m.src, alt: m.alt }));
      boton.addEventListener('click', function () {
        var fotos = medios.filter(function (x) { return x.tipo === 'imagen'; });
        abrirVisor(fotos, fotos.indexOf(m));
      });
      nodos = [boton];
    }
    objeto.replaceChildren.apply(objeto, nodos);
    tira.querySelectorAll('button').forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
  }

  /* ---------- Pintar ---------- */
  function pintarSelector(proyectos) {
    selector.replaceChildren.apply(selector, proyectos.map(function (p, i) {
      var primero = mediosDe(p)[0];
      var imagen = primero.mini
        ? el('img', { src: primero.mini, alt: '', class: primero.tipo === 'modelo' ? 'es-modelo' : null })
        : icono(p.programas[0]);
      var b = el('button', { type: 'button', 'aria-current': i === posicion ? 'true' : null }, [imagen, p.titulo]);
      b.addEventListener('click', function () { ir(tema, i); });
      return el('li', {}, b);
    }));
  }

  function pintarFicha(p) {
    var acciones = el('div', { class: 'acciones' });
    if (p.enlace) {
      acciones.append(el('a', { class: 'btn btn-primary', href: p.enlace, target: '_blank', rel: 'noopener' }, p.enlaceTexto || t('ar.seeProject')));
    }
    (p.enlacesSecundarios || []).forEach(function (l) {
      acciones.append(el('a', { class: 'enlace', href: l.url, target: '_blank', rel: 'noopener' }, l.texto));
    });
    ficha.replaceChildren(
      el('h2', {}, p.titulo),
      el('p', {}, p.descripcion),
      el('h3', {}, t('ar.programsTitle') + ':'),
      el('ul', { class: 'programas' }, p.programas.map(function (x) { return el('li', {}, [icono(x), x]); })),
      acciones
    );
  }

  function pintar() {
    var proyectos = window.proyectosPorTema[tema];
    var p = proyectos[posicion];
    var medios = mediosDe(p);
    categorias.setAttribute('aria-label', t('ar.sections'));
    categorias.querySelectorAll('.Hotspot').forEach(function (b) {
      var activa = b.dataset.tema === tema;
      b.classList.toggle('active', activa);
      b.setAttribute('aria-pressed', String(activa));
    });
    pintarSelector(proyectos);
    pintarFicha(p);
    tira.replaceChildren.apply(tira, medios.length < 2 ? [] : medios.map(function (m, i) {
      var clase = m.tipo === 'modelo' ? 'es-modelo' : m.tipo === 'imagen' ? null : 'es-video';
      var b = el('button', { type: 'button', class: clase, 'aria-label': m.alt }, el('img', { src: m.mini, alt: '' }));
      b.addEventListener('click', function () { mostrarMedio(medios, i); });
      return el('li', {}, b);
    }));
    mostrarMedio(medios, medio);
  }

  function ir(nuevoTema, nuevaPosicion) {
    var conFoco = selector.contains(document.activeElement);
    tema = nuevoTema;
    posicion = nuevaPosicion;
    medio = 0;
    pintar();
    history.replaceState(null, '', location.pathname + '#' + window.proyectosPorTema[tema][posicion].id);
    // Al repintar el selector se pierde el foco del teclado: vuelve al proyecto elegido
    if (conFoco) selector.querySelector('[aria-current]').focus();
    escena.classList.remove('cambia');
    void escena.offsetWidth; // reinicia la animación de entrada
    escena.classList.add('cambia');
  }

  // Proyecto o categoría que pide la dirección
  function leerDireccion() {
    var pedido = new URLSearchParams(location.search).get('tema');
    if (window.proyectosPorTema[pedido]) tema = pedido;
    Object.keys(window.proyectosPorTema).forEach(function (k) {
      window.proyectosPorTema[k].forEach(function (p, i) {
        if (p.id === location.hash.slice(1)) { tema = k; posicion = i; }
      });
    });
  }

  categorias.addEventListener('click', function (e) {
    var b = e.target.closest('.Hotspot');
    if (b) ir(b.dataset.tema, 0);
  });
  addEventListener('hashchange', function () { medio = 0; leerDireccion(); pintar(); });

  leerDireccion();
  pintar();
  escena.classList.add('cambia');

  // proyectos.js registra antes su listener, así que aquí los textos ya están actualizados
  i18next.on('languageChanged', pintar);
})();
