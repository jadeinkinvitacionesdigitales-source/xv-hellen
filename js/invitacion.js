(function () {
  'use strict';
  var C = window.XV || {};
  var q = function (s) { return document.querySelector(s); };
  var body = document.body;

  /* ---------- aviso ---------- */
  var tAviso;
  function aviso(txt) {
    var a = q('#aviso'); a.textContent = txt; a.classList.add('visible');
    clearTimeout(tAviso); tAviso = setTimeout(function () { a.classList.remove('visible'); }, 3200);
  }

  /* ---------- fotos ---------- */
  function ponerFoto(el, valor) {
    if (!el || !valor) return;
    var p = valor.split('|');
    el.style.backgroundImage = 'url("' + p[0].trim() + '")';
    if (p[1]) el.style.backgroundPosition = p[1].trim();
    el.classList.add('con-foto');
  }
  var F = C.fotos || {};
  document.querySelectorAll('[data-foto]').forEach(function (el) { ponerFoto(el, F[el.dataset.foto]); });
  var album = q('#album');
  (F.album && F.album.length ? F.album : ['', '', '']).forEach(function (f, i) {
    var d = document.createElement('div');
    d.className = 'foto';
    d.innerHTML = '<span class="foto-vacia">Foto ' + (i + 1) + '</span>';
    ponerFoto(d, f);
    album.appendChild(d);
  });

  /* álbum: las fotos cambian solas */
  (function albumAuto() {
    var fila = q('#album'), fotos = fila.children, i = 0;
    if (fotos.length < 2 || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    setInterval(function () {
      i = (i + 1) % fotos.length;
      var f = fotos[i];
      fila.scrollTo({ left: f.offsetLeft - fila.offsetLeft - (fila.clientWidth - f.offsetWidth) / 2, behavior: i === 0 ? 'auto' : 'smooth' });
    }, 3500);
  })();

  /* ---------- enlaces ---------- */
  if (C.mapa) q('#btn-mapa').href = C.mapa;
  var btnDrive = q('#btnDrive');
  if (C.drive) { btnDrive.href = C.drive; }
  else { btnDrive.addEventListener('click', function (e) { e.preventDefault(); aviso('La carpeta para subir fotos aún no está lista'); }); }
  (function calendario() {
    var f = function (iso) { return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    var url = 'https://calendar.google.com/calendar/render?action=TEMPLATE' +
      '&text=' + encodeURIComponent('Mis XV · ' + C.nombre) +
      '&dates=' + f(C.fecha) + '/' + f(C.fin) +
      '&location=' + encodeURIComponent(C.lugar + ', ' + C.direccion) +
      '&details=' + encodeURIComponent('Una noche en el País de las Maravillas');
    q('#btn-calendario').href = url;
  })();

  /* ---------- música ---------- */
  var audio = q('#cancion');
  var rep = q('#reproductor');
  q('#rep-titulo').textContent = C.cancionTitulo || '';
  var fmt = function (s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); };
  var cargada = false;
  function cargar() {
    if (cargada || !C.cancion) return;
    audio.src = C.cancion; cargada = true;
    audio.addEventListener('loadedmetadata', function () {
      if (C.cancionInicio && audio.currentTime < 1) audio.currentTime = C.cancionInicio;
      q('#rep-total').textContent = fmt(audio.duration);
    }, { once: true });
  }
  function tocar() {
    cargar(); if (!C.cancion) return;
    var p = audio.play(); if (p && p.catch) p.catch(function () {});
  }
  function alternar() { if (audio.paused) tocar(); else audio.pause(); }
  audio.addEventListener('play', function () { body.classList.add('sonando'); });
  audio.addEventListener('pause', function () { body.classList.remove('sonando'); });
  audio.addEventListener('timeupdate', function () {
    if (!audio.duration) return;
    q('#rep-progreso').style.width = (audio.currentTime / audio.duration * 100) + '%';
    q('#rep-actual').textContent = fmt(audio.currentTime);
  });
  q('#rep-play').addEventListener('click', alternar);
  q('#musica-flotante').addEventListener('click', alternar);
  q('#rep-atras').addEventListener('click', function () { audio.currentTime = Math.max(0, audio.currentTime - 10); });
  q('#rep-adelante').addEventListener('click', function () { if (audio.duration) audio.currentTime = Math.min(audio.duration - 1, audio.currentTime + 10); });
  q('.rep-barra').addEventListener('click', function (e) {
    if (!audio.duration) return;
    var r = this.getBoundingClientRect();
    audio.currentTime = (e.clientX - r.left) / r.width * audio.duration;
  });
  if (!C.cancion) rep.style.display = 'none';

  /* ---------- portada de video: botón "Ver invitación" ---------- */
  var portada = q('#apertura'), vid = q('#apertura-video'), abierta = false;
  var fundiendo = false;
  // Si el teléfono pausa el video sin que lo pida nadie, vuelve a seguir hasta que se abra la invitación.
  vid.addEventListener('pause', function () {
    if (!abierta && !fundiendo && !vid.ended && document.visibilityState === 'visible') vid.play().catch(function () {});
  });
  function verInvitacion() {
    if (abierta) return; abierta = true;
    // El audio del video baja poco a poco y se detiene; entra la música de fondo.
    fundiendo = true;
    var baja = setInterval(function () {
      vid.volume = Math.max(0, vid.volume - 0.1);
      if (vid.volume <= 0.01) { clearInterval(baja); vid.pause(); }
    }, 100);
    tocar();                       // el toque permite que empiece la música
    portada.classList.add('fuera');
    body.classList.remove('cerrado'); body.classList.add('abierto');
    window.scrollTo(0, 0);
    setTimeout(function () { portada.remove(); }, 1100);
    if (!reduce) setTimeout(function () { document.querySelectorAll('.revela').forEach(function (el) { el.classList.add('visto'); }); }, 0);
  }
  q('#apertura-boton').addEventListener('click', verInvitacion);
  // Al terminar el video pasa sola a la invitación.
  vid.addEventListener('ended', verInvitacion);
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Intro en bucle sin sonido. Si el navegador no la deja arrancar sola, se queda el poster.
  // Con sonido. Si el navegador lo bloquea, arranca en silencio y se activa al primer toque.
  vid.muted = false; vid.volume = 1;
  var p0 = vid.play();
  if (p0 && p0.catch) p0.catch(function () {
    // El navegador no deja sonar sin un toque: se avisa y el primer toque en cualquier parte activa el sonido.
    vid.muted = true; vid.play().catch(function () {});
    var aviso = document.createElement('div');
    aviso.className = 'apertura-sonido';
    aviso.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.6 3 2.9-2.9-1.4-1.4-2.9 2.9-2.9-2.9-1.4 1.4 2.9 2.9-2.9 2.9 1.4 1.4 2.9-2.9 2.9 2.9 1.4-1.4z"/></svg><span>Toca para sonido</span>';
    portada.appendChild(aviso);
    var activar = function () {
      if (abierta) return;
      vid.muted = false; vid.volume = 1;
      if (vid.paused) vid.play().catch(function () {});
      aviso.remove();
      ['pointerdown', 'touchstart', 'keydown'].forEach(function (t) { document.removeEventListener(t, activar, true); });
    };
    ['pointerdown', 'touchstart', 'keydown'].forEach(function (t) { document.addEventListener(t, activar, true); });
  });
  // ?abierta en la dirección salta la portada (para revisar la invitación)
  if (/[?&]abierta/.test(location.search)) { portada.remove(); body.classList.remove('cerrado'); body.classList.add('abierto'); abierta = true; }

  /* ---------- cartas que caen al hacer scroll ---------- */
  var PALOS = ['corazon', 'diamante', 'pica', 'trebol'];
  var cartasEl = q('#cartas');
  var cartas = [];
  function crearCartas() {
    var W = cartasEl.clientWidth || 480;
    for (var i = 0; i < 16; i++) {
      var el = document.createElement('div');
      var palo = PALOS[i % 4];
      var roja = palo === 'corazon' || palo === 'diamante';
      el.className = 'carta ' + (roja ? 'roja' : 'negra');
      el.innerHTML = '<svg viewBox="0 0 32 32"><use href="#' + palo + '"/></svg>';
      cartasEl.appendChild(el);
      cartas.push({
        el: el,
        x: Math.random() * (W - 40),
        y0: Math.random() * (window.innerHeight + 200),     // posición inicial en la pantalla
        v: 0.05 + Math.random() * 0.07,                      // px por milisegundo (caen solas)
        r0: (Math.random() - 0.5) * 60,
        spin: (Math.random() - 0.5) * 0.4,
        s: 0.75 + Math.random() * 0.5
      });
    }
  }
  var ticking = false;
  function pintarCartas(t) {
    var H = window.innerHeight + 120;
    for (var i = 0; i < cartas.length; i++) {
      var c = cartas[i];
      var y = ((c.y0 + t * c.v) % H + H) % H - 60;     // cae sola y vuelve a entrar por arriba
      c.el.style.transform = 'translate3d(' + c.x + 'px,' + y + 'px,0) rotate(' + (c.r0 + t * c.spin) + 'deg) scale(' + c.s + ')';
    }
  }
  if (!reduce) {
    crearCartas();
    (function animar(t) { pintarCartas(t); requestAnimationFrame(animar); })(0);
  }

  /* ---------- cuenta regresiva ---------- */
  var meta = new Date(C.fecha).getTime();
  function cuenta() {
    var r = Math.max(0, meta - Date.now());
    var dd = Math.floor(r / 864e5), hh = Math.floor(r / 36e5) % 24, mm = Math.floor(r / 6e4) % 60, ss = Math.floor(r / 1e3) % 60;
    q('#c-dias').textContent = ('00' + dd).slice(-3);
    q('#c-horas').textContent = ('0' + hh).slice(-2);
    q('#c-min').textContent = ('0' + mm).slice(-2);
    q('#c-seg').textContent = ('0' + ss).slice(-2);
  }
  cuenta(); setInterval(cuenta, 1000);

  /* ---------- aparecer al bajar ---------- */
  var obs = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); obs.unobserve(e.target); } });
  }, { threshold: 0.15 }) : null;
  document.querySelectorAll('.revela').forEach(function (el) { obs ? obs.observe(el) : el.classList.add('visto'); });

  /* ---------- WhatsApp ---------- */
  function whatsapp(texto) {
    if (!C.whatsapp) { aviso('Falta el número de WhatsApp'); return; }
    window.open('https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
  }
  q('#form-cancion').addEventListener('submit', function (e) {
    e.preventDefault();
    var c = q('#cancion-nombre').value.trim(); if (!c) return;
    whatsapp('🎵 Canción para los XV de ' + C.nombre + ': ' + c);
    this.reset(); aviso('¡Gracias por tu canción!');
  });
  q('#form-mensaje').addEventListener('submit', function (e) {
    e.preventDefault();
    var n = q('#mensaje-nombre').value.trim(), t = q('#mensaje-texto').value.trim(); if (!n || !t) return;
    whatsapp('💌 Mensaje para ' + C.nombre + ' de parte de ' + n + ':\n\n' + t);
    this.reset(); aviso('¡Tu mensaje va en camino!');
  });
  var rsvp = q('#form-rsvp');
  rsvp.addEventListener('change', function () {
    var si = rsvp.querySelector('input[name=asiste]:checked').value === 'si';
    q('#rsvp-personas-caja').style.display = si ? '' : 'none';
  });
  rsvp.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = q('#rsvp-nombre').value.trim(); if (!n) return;
    var si = rsvp.querySelector('input[name=asiste]:checked').value === 'si';
    var txt = si
      ? '✅ Confirmo mi asistencia a los XV de ' + C.nombre + '.\nNombre: ' + n + '\nPersonas: ' + q('#rsvp-personas').value
      : '❌ Lo siento, no podré asistir a los XV de ' + C.nombre + '.\nNombre: ' + n;
    whatsapp(txt);
  });
})();
