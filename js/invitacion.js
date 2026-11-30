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

  /* ---------- enlaces ---------- */
  if (C.mapa) q('#btn-mapa').href = C.mapa;
  if (C.drive) { var d = q('#btnDrive'); d.href = C.drive; d.style.display = 'inline-flex'; }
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

  /* ---------- apertura ---------- */
  var ap = q('#apertura'), vid = q('#apertura-video'), abierta = false;
  function entrar() {
    if (abierta) return; abierta = true;
    ap.classList.add('fuera');
    body.classList.remove('cerrado'); body.classList.add('abierto');
    window.scrollTo(0, 0);
    setTimeout(function () { ap.remove(); }, 1300);
  }
  // El video arranca solo (sin sonido). Al terminar aparece "Toca para entrar".
  // Si la persona toca durante el video, empieza la música y entra al terminar.
  var quiereEntrar = false, termino = false;
  function iniciarVideo() {
    ap.classList.add('reproduciendo');
    var p = vid.play();
    if (p && p.catch) p.catch(function () { ap.classList.remove('reproduciendo'); }); // sin autoplay: espera el toque
  }
  ap.addEventListener('click', function () {
    tocar();
    if (termino) { entrar(); return; }
    if (!ap.classList.contains('reproduciendo') || vid.paused) {
      quiereEntrar = true; ap.classList.add('reproduciendo');
      var p = vid.play(); if (p && p.catch) p.catch(entrar);
      return;
    }
    if (quiereEntrar) { entrar(); return; } // segundo toque = saltar
    quiereEntrar = true; ap.classList.add('tocado');
  });
  vid.addEventListener('ended', function () {
    termino = true;
    if (quiereEntrar) entrar();
    else { ap.classList.remove('reproduciendo'); ap.classList.add('final'); }
  });
  vid.addEventListener('error', function () { termino = true; ap.classList.remove('reproduciendo'); });
  if (!/[?&]abierta/.test(location.search)) iniciarVideo();
  if (/[?&]abierta/.test(location.search)) { entrar(); document.querySelectorAll('.revela, .revela-der').forEach(function (el) { el.classList.add('visto'); }); }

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
  document.querySelectorAll('.revela, .revela-der').forEach(function (el) { obs ? obs.observe(el) : el.classList.add('visto'); });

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
