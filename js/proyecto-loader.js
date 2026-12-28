/* Página de proyectos (ar.html): pinta la vitrina 3D, el menú de categorías y los proyectos
   a partir de js/proyectos.js, con los textos del idioma activo.

   - Todos los proyectos están en la página, uno debajo de otro: solo hay un scroll.
   - ar.html?tema=web (los botones del busto de la portada) baja hasta esa categoría y
     ar.html#ajedrez-dune hasta ese proyecto, para poder enlazarlo directamente.
   - En la vitrina hay un solo <model-viewer>, que cambia de modelo. No tiene zoom con la
     rueda, para que no se quede con el scroll de la página; en táctil, el gesto vertical
     también baja la página.
   - Al cambiar de idioma se vuelve a pintar todo y se conservan el modelo y las imágenes
     elegidas. */
(function () {
  'use strict';

  var TEMAS = [
    { id: 'interactivos', texto: 'ar.interactive' },
    { id: 'web', texto: 'ar.web' },
    { id: 'fabricacion', texto: 'ar.fabrication' },
    { id: 'fotografia', texto: 'ar.photography' }
  ];
  var ICONOS = {
    cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
    anterior: '<path d="M15 5l-7 7 7 7"/>',
    siguiente: '<path d="M9 5l7 7-7 7"/>'
  };

  var vitrina = document.getElementById('modelos-3d');
  var menu = document.getElementById('menu-categorias');
  var contenedor = document.getElementById('lista-categorias');
  var visor3D = vitrina.querySelector('model-viewer');
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  var estrecho = window.matchMedia('(max-width: 768px)');

  var modeloActual = 0;
  var medioActual = {}; // id de proyecto → posición del medio elegido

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

  /* ---------- Vitrina 3D ---------- */
  function mostrarModelo(i) {
    var m = window.modelos3D[i];
    modeloActual = i;
    if (visor3D.getAttribute('src') !== m.src) {
      // En pantallas estrechas, la distancia automática: el modelo cabe entero a lo ancho
      visor3D.setAttribute('camera-orbit', estrecho.matches ? m.camara.replace(/\S+$/, 'auto') : m.camara);
      visor3D.setAttribute('src', m.src);
      if (visor3D.jumpCameraToGoal) {
        visor3D.resetTurntableRotation(0);
        visor3D.jumpCameraToGoal();
      }
    }
    visor3D.setAttribute('alt', m.nombre + '. ' + m.descripcion);
    vitrina.querySelector('.vitrina-ficha h2').textContent = m.nombre;
    vitrina.querySelector('.vitrina-ficha p').textContent = m.descripcion;
    vitrina.querySelector('.vitrina-ficha a').href = '#' + m.proyecto;
    vitrina.querySelectorAll('.vitrina-lista button').forEach(function (b, j) {
      b.setAttribute('aria-pressed', String(i === j));
    });
  }

  function pintarVitrina() {
    var lista = vitrina.querySelector('.vitrina-lista');
    lista.replaceChildren.apply(lista, window.modelos3D.map(function (m, i) {
      var boton = el('button', { type: 'button', 'aria-label': m.nombre, title: m.nombre },
        el('img', { src: m.miniatura, alt: '', width: 320, height: 240 }));
      boton.addEventListener('click', function () { mostrarModelo(i); });
      return el('li', {}, boton);
    }));
    mostrarModelo(modeloActual);
  }

  function ajustarGiro() {
    visor3D.toggleAttribute('auto-rotate', !reducido.matches);
  }

  /* ---------- Imagen ampliada ---------- */
  var visor = el('dialog', { class: 'visor' });
  var visorImg = el('img', { alt: '' });
  var visorFotos = [];
  var visorPos = 0;

  function botonVisor(nombre, accion) {
    var b = el('button', { type: 'button', class: 'visor-' + nombre });
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONOS[nombre] + '</svg>';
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

  /* ---------- Proyectos ---------- */
  function mediosDe(p) {
    var m = p.media || {};
    var fotos = (m.imagenes || []).map(function (src, i) {
      return { tipo: 'imagen', src: src, mini: src, alt: p.titulo + ' · ' + t('ar.image') + ' ' + (i + 1) };
    });
    var videos = [];
    if (m.vimeo) videos.push({ tipo: 'vimeo', src: m.vimeo, mini: fotos[0] && fotos[0].src });
    if (m.video) videos.push({ tipo: 'video', src: m.video, mini: m.poster || (fotos[0] && fotos[0].src) });
    return m.vimeo ? videos.concat(fotos) : fotos.concat(videos);
  }

  function pintarMedio(escenario, p, medios, i) {
    var medio = medios[i];
    var nodo;
    if (medio.tipo === 'vimeo') {
      nodo = el('iframe', {
        src: 'https://player.vimeo.com/video/' + medio.src + '?dnt=1&title=0&byline=0&portrait=0',
        title: p.titulo + ' · Vimeo', loading: 'lazy', allow: 'fullscreen; picture-in-picture',
        referrerpolicy: 'strict-origin-when-cross-origin'
      });
    } else if (medio.tipo === 'video') {
      nodo = el('video', { src: medio.src, poster: medio.mini, controls: '', playsinline: '', preload: 'none', 'aria-label': p.titulo + ' · ' + t('ar.video') });
    } else {
      var img = el('img', { alt: medio.alt, loading: 'lazy', decoding: 'async' });
      img.addEventListener('load', function () {
        var proporcion = img.naturalWidth / img.naturalHeight;
        img.classList.toggle('llena', proporcion > 1.5 && proporcion < 1.9);
      });
      img.src = medio.src;
      nodo = el('button', { type: 'button', 'aria-label': t('ar.enlarge') + ': ' + medio.alt }, img);
      nodo.addEventListener('click', function () {
        var fotos = medios.filter(function (x) { return x.tipo === 'imagen'; });
        abrirVisor(fotos, fotos.indexOf(medio));
      });
    }
    escenario.replaceChildren(nodo);
  }

  function pintarMedios(p) {
    if (p.instagramFeed) {
      return el('div', { class: 'escenario escenario-instagram' }, el('iframe', {
        src: 'https://www.instagram.com/ottermarc/embed', title: 'Instagram · @ottermarc', loading: 'lazy', scrolling: 'no'
      }));
    }
    var medios = mediosDe(p);
    var escenario = el('div', { class: 'escenario' });
    var tira = medios.length > 1 ? el('ul', { class: 'tira' }) : null;

    function elegir(i) {
      medioActual[p.id] = i;
      pintarMedio(escenario, p, medios, i);
      if (tira) tira.querySelectorAll('button').forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
    }
    if (tira) {
      medios.forEach(function (m, i) {
        var esVideo = m.tipo !== 'imagen';
        var b = el('button', { type: 'button', class: esVideo ? 'es-video' : null, 'aria-label': esVideo ? p.titulo + ' · ' + t('ar.video') : m.alt },
          m.mini && el('img', { src: m.mini, alt: '', loading: 'lazy', decoding: 'async' }));
        b.addEventListener('click', function () { elegir(i); });
        tira.append(el('li', {}, b));
      });
    }
    elegir(medioActual[p.id] || 0);
    return el('div', {}, [escenario, tira]);
  }

  function pintarProyecto(p) {
    var acciones = el('div', { class: 'acciones' });
    if (p.enlace) acciones.append(el('a', { class: 'boton', href: p.enlace, target: '_blank', rel: 'noopener' }, p.enlaceTexto || t('ar.seeProject')));
    var modelo = window.modelos3D.findIndex(function (m) { return m.proyecto === p.id; });
    if (modelo > -1) {
      var ver3D = el('a', { class: 'boton boton-linea', href: '#modelos-3d' }, t('ar.viewModel'));
      ver3D.addEventListener('click', function () { mostrarModelo(modelo); });
      acciones.append(ver3D);
    }
    (p.enlacesSecundarios || []).forEach(function (l) {
      acciones.append(el('a', { class: 'enlace', href: l.url, target: '_blank', rel: 'noopener' }, l.texto));
    });
    return el('article', { class: 'ficha-proyecto', id: p.id }, [
      pintarMedios(p),
      el('div', { class: 'ficha-texto' }, [
        el('h3', {}, p.titulo),
        el('p', {}, p.descripcion),
        el('ul', { class: 'programas', 'aria-label': t('ar.programsTitle') }, p.programas.map(function (x) { return el('li', {}, x); })),
        acciones
      ])
    ]);
  }

  function pintarCategorias() {
    contenedor.replaceChildren.apply(contenedor, TEMAS.map(function (tema) {
      return el('section', { class: 'categoria', id: tema.id, 'aria-labelledby': 'titulo-' + tema.id },
        el('div', { class: 'contenido' }, [el('h2', { id: 'titulo-' + tema.id }, t(tema.texto))]
          .concat((window.proyectosPorTema[tema.id] || []).map(pintarProyecto))));
    }));
  }

  /* ---------- Menú: marca la categoría que se está viendo ---------- */
  var pendiente = false;
  function marcarCategoria() {
    pendiente = false;
    var linea = innerHeight * 0.45; // la categoría que ocupa la parte alta de la ventana
    var actual = 'modelos-3d';
    TEMAS.forEach(function (tema) {
      var s = document.getElementById(tema.id);
      if (s && s.getBoundingClientRect().top <= linea) actual = tema.id;
    });
    // Al final de la página manda la última, aunque sea corta
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) actual = TEMAS[TEMAS.length - 1].id;
    menu.querySelectorAll('a').forEach(function (a) {
      var activo = a.hash === '#' + actual;
      if (activo === (a.getAttribute('aria-current') === 'true')) return;
      a.toggleAttribute('aria-current', activo);
      if (!activo) return;
      a.setAttribute('aria-current', 'true');
      // En móvil, el menú se desplaza en horizontal hasta la categoría activa
      var fila = a.parentElement;
      fila.scrollTo({ left: a.offsetLeft - (fila.clientWidth - a.offsetWidth) / 2, behavior: reducido.matches ? 'auto' : 'smooth' });
    });
  }
  function programar() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(marcarCategoria);
  }

  function pintar() {
    menu.setAttribute('aria-label', t('ar.sections'));
    pintarVitrina();
    pintarCategorias();
    programar();
  }

  pintar();
  ajustarGiro();
  reducido.addEventListener('change', ajustarGiro);
  addEventListener('scroll', programar, { passive: true });
  addEventListener('resize', programar);

  // Destino inicial: ?tema=… o #proyecto (el navegador no lo encuentra solo: se pinta después)
  var tema = new URLSearchParams(location.search).get('tema');
  var destino = document.getElementById(location.hash.slice(1)) ||
    (TEMAS.some(function (x) { return x.id === tema; }) && document.getElementById(tema));
  if (destino) destino.scrollIntoView({ behavior: 'instant' });

  // proyectos.js registra antes su listener, así que aquí los textos ya están actualizados
  i18next.on('languageChanged', pintar);
})();
