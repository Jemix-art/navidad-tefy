(() => {
  const $ = s => document.querySelector(s), raiz = document.documentElement;
  // Azar con semilla: las nubes salen siempre iguales.
  const dado = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  const noche = $('#inicio'), prender = $('#prender'), tirador = $('#tirador');

  /* ---- sobre ---- */
  const sobre = $('#sobre'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const luego = (f, ms) => setTimeout(f, quieto ? 0 : ms);
  scrollTo(0, 0); if (history.scrollRestoration) history.scrollRestoration = 'manual';
  sobre.onclick = () => {
    if (raiz.classList.contains('rompe')) return;
    raiz.classList.add('rompe'); const r = sobre.getBoundingClientRect(); soltar(r.left + r.width / 2, r.top + r.height * .55, 16);
    luego(() => raiz.classList.add('abre'), 480);
    luego(() => raiz.classList.add('sube'), 1250);
    luego(() => { raiz.classList.remove('sellado'); sobre.disabled = true; tirador.focus({ preventScroll: true }); }, 2900);
  };

  /* ---- chispas y faroles que suben ---- */
  const cz = $('#chispas'), g = cz.getContext('2d'); let W, H, brasas = [], corre = false;
  const azar = (a, b) => a + Math.random() * (b - a);
  const medir = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cz.width = W * d; cz.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  medir(); addEventListener('resize', medir);
  const brillo = document.createElement('canvas'); brillo.width = brillo.height = 64;
  { const b = brillo.getContext('2d'), d = b.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, '#fff7da'); d.addColorStop(.16, '#ffc65c'); d.addColorStop(.4, '#ff9a4055'); d.addColorStop(1, '#ff8a3c00'); b.fillStyle = d; b.fillRect(0, 0, 64, 64); }
  function soltar(x, y, n, o = {}) {
    if (quieto) return;
    // Faroles: máximo 10 vivos, siempre al lado que tenga menos.
    const lados = [0, 0]; if (o.farol) { for (const b of brasas) if (b.farol) lados[b.lado]++; n = Math.min(n, 10 - lados[0] - lados[1]); }
    const alLado = () => { const l = lados[0] <= lados[1] ? 0 : 1; lados[l]++; return l; };
    for (let i = 0; i < n; i++) brasas.push(o.farol ? { farol: 1, lado: alLado(), y: y(), vy: azar(-60, -42), t: W < 700 ? azar(10, 16) : azar(14, 24), f: azar(0, 6), v: 0, vida: azar(11, 16), espera: (i >> 1) * 1.3 + azar(0, .7) }
      : { x, y, vx: azar(-90, 90) * (o.k || 1), vy: azar(-210, -40) * (o.k || 1), t: azar(7, 20), f: azar(0, 6), v: 0, vida: azar(1.2, 3.2), espera: azar(0, o.e || .1) });
    if (!corre) { corre = true; antes = performance.now(); requestAnimationFrame(mover); }
  }
  let antes = 0;
  function mover(t) {
    const dt = Math.min(.05, (t - antes) / 1000); antes = t; g.clearRect(0, 0, W, H);
    brasas = brasas.filter(b => {
      if ((b.espera -= dt) > 0) return true;
      b.v += dt / b.vida; if (b.v >= 1) return false;
      const a = Math.min(1, b.v * 8) * Math.min(1, (1 - b.v) * 2.5), x = b.farol ? (b.lado ? .97 : .03) * W + Math.sin(t / 1400 + b.f) * (W < 700 ? 1.5 : 4) : (b.x += (b.vx + Math.sin(t / 700 + b.f) * 16) * dt); b.y += b.vy * dt;
      if (!b.farol) { b.vx *= 1 - dt * .9; b.vy += (-28 - b.vy) * dt * 1.4; g.globalAlpha = a; g.drawImage(brillo, x - b.t / 2, b.y - b.t / 2, b.t, b.t); return true; }
      const s = b.t; g.globalAlpha = a * .4; g.drawImage(brillo, x - s * 1.1, b.y - s * 1.1, s * 2.2, s * 2.2); g.globalAlpha = a * .76;
      g.save(); g.translate(x, b.y); g.rotate(Math.sin(t / 1400 + b.f) * .05); g.fillStyle = '#ffb653'; g.beginPath(); g.moveTo(-s * .38, s * .5); g.lineTo(-s * .5, -s * .35); g.quadraticCurveTo(0, -s * .85, s * .5, -s * .35); g.lineTo(s * .38, s * .5); g.fill();
      g.fillStyle = '#fff0b8'; g.beginPath(); g.ellipse(0, s * .22, s * .2, s * .28, 0, 0, 7); g.fill(); g.restore(); return true;
    });
    g.globalAlpha = 1; if (brasas.length) requestAnimationFrame(mover); else { corre = false; g.clearRect(0, 0, W, H); }
  }
  const alCentro = (e, n, o) => { const r = e.getBoundingClientRect(); soltar(r.left + r.width / 2, r.top + r.height * .58, n, o); };
  const faroles = n => soltar(0, () => H + azar(10, 60), n, { farol: 1 });

  /* ---- noche viva: estrellas, viento, hojitas y luciérnagas ---- */
  const vz = $('#viento'), v = vz.getContext('2d'), chico = innerWidth < 700;
  const varios = (n, f) => Array.from({ length: n }, f);
  let VW = 0, VH = 0, tv = 0, viento = 0, av = 0, rafV = 0, claridad = .55, fugaz = null, proxima = 4;
  const estrellas = varios(chico ? 50 : 85, (_, i) => ({ x: azar(0, 1), y: azar(0, .37), o: azar(.4, 1), r: i < 14 ? azar(4, 8.5) : 0, p: azar(.5, 1.3), v: azar(.7, 2.2), f: azar(0, 6.3) }));
  const bichos = varios(chico ? 13 : 24, () => ({ x: azar(.05, .95), y: azar(.62, .87), rx: azar(.035, .085), ry: azar(.014, .035), a: azar(.3, .62), p: azar(1.1, 2), t: azar(17, 30), f: azar(0, 6.3) }));
  const hojas = varios(chico ? 15 : 30, (_, i) => ({ x: azar(0, 1), y: azar(.1, .92), v: azar(16, 42), t: azar(3, 5.5), f: azar(0, 6.3), hoja: i % 3 === 0, c: ['#e2a14f', '#c9774d', '#a9a765'][i % 9 / 3 | 0] }));
  const vuelo = (b, t) => [
    (b.x + Math.sin(t * b.a + b.f) * b.rx + Math.sin(t * b.a * .43 + b.f * 2) * b.rx * .7) * VW,
    (b.y + Math.sin(t * b.a * 1.7 + b.f * 1.3) * b.ry + Math.cos(t * b.a * .6 + b.f) * b.ry) * VH];
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // Aurora: tiras verticales suaves en un lienzo muy pequeño que el navegador agranda.
  const az = $('#aurora'), au = az.getContext('2d'), titulo = $('.noche h1');
  let AW = 0, AH = 120, fuerza = .7, pulso = 0, sombra = .2, turno = 0;
  const tira = (alto, medio, bajo) => {
    const c = lienzo(4, 128), b = c.getContext('2d'), d = b.createLinearGradient(0, 0, 0, 128);
    d.addColorStop(0, alto + '00'); d.addColorStop(.3, alto + '40'); d.addColorStop(.62, medio + '88'); d.addColorStop(.85, bajo + 'e0'); d.addColorStop(.93, bajo + '88'); d.addColorStop(1, bajo + '00');
    b.fillStyle = d; b.fillRect(0, 0, 4, 128); return c;
  };
  const cintas = [
    { y: .5, h: .5, o: .24, f: 4.1, v: .8, c: tira('#9f86dc', '#8f92e6', '#8cc4ee') },
    { y: .66, h: .62, o: .33, f: .6, v: 1, c: tira('#a98be6', '#6fb2ea', '#86e8cf') },
    { y: .79, h: .46, o: .26, f: 2.5, v: 1.25, c: tira('#8a8fe6', '#74c6dc', '#9debc9') }];
  function pintarAurora() {
    if (!AW) return;
    au.globalCompositeOperation = 'source-over'; au.globalAlpha = 1; au.clearRect(0, 0, AW, AH); au.globalCompositeOperation = 'lighter';
    const N = Math.round(AW * .9), luz = fuerza + pulso * .35;
    for (const c of cintas) {
      const t = tv * c.v;
      for (let i = 0; i <= N; i++) {
        const u = i / N, x = (u * 1.2 - .1 + Math.sin(u * 9 + t * .3 + c.f) * .035) * AW;
        const y = (c.y + Math.sin(u * 4.2 + t * .24 + c.f) * .1 + Math.sin(u * 9.5 - t * .34 + c.f * 2) * .04) * AH;
        const rayo = .5 + .5 * Math.sin(u * 38 + Math.sin(u * 11 + t * .4) * 2.5 + t * .5 + c.f), tramo = .5 + .5 * Math.sin(u * 5.5 - t * .28 + c.f * 3);
        const h = AH * c.h * (.72 + .2 * rayo + .22 * tramo);
        au.globalAlpha = Math.min(1, c.o * luz * (.5 + .5 * rayo) * (.35 + .65 * tramo)); au.drawImage(c.c, x - 1.6, y - h, 3.2, h);
      }
    }
    // Penumbra detrás del título.
    const e = VH * .54, cx = (titulo.offsetLeft + titulo.offsetWidth / 2) / VW * AW, cy = (titulo.offsetTop + titulo.offsetHeight / 2) / e * AH;
    au.globalCompositeOperation = 'destination-out'; au.globalAlpha = sombra; au.save(); au.translate(cx, cy);
    au.scale(Math.max(1, titulo.offsetWidth / VW * AW * .72), Math.max(1, titulo.offsetHeight / e * AH * 1.25));
    const d = au.createRadialGradient(0, 0, 0, 0, 0, 1); d.addColorStop(0, '#000'); d.addColorStop(.5, '#000c'); d.addColorStop(1, '#0000');
    au.fillStyle = d; au.fillRect(-1, -1, 2, 2); au.restore();
  }

  // Farolitos de papel que suben por los márgenes.
  const papel = lienzo(96, 120);
  {
    const b = papel.getContext('2d'), d = b.createLinearGradient(0, 8, 0, 106);
    d.addColorStop(0, '#d9823f'); d.addColorStop(.5, '#ffbd66'); d.addColorStop(1, '#fff0b4');
    b.fillStyle = d; b.beginPath(); b.moveTo(30, 104); b.bezierCurveTo(8, 70, 4, 12, 48, 9); b.bezierCurveTo(92, 12, 88, 70, 66, 104); b.closePath(); b.fill();
    b.strokeStyle = '#a4532466'; b.lineWidth = 2; b.beginPath(); b.moveTo(48, 9); b.quadraticCurveTo(22, 48, 41, 105); b.moveTo(48, 9); b.quadraticCurveTo(74, 48, 55, 105); b.moveTo(16, 44); b.quadraticCurveTo(48, 56, 80, 44); b.stroke();
    b.fillStyle = '#8a4a22'; b.beginPath(); b.ellipse(48, 105, 19, 4.5, 0, 0, 7); b.fill();
    b.fillStyle = '#fffdf0'; b.beginPath(); b.moveTo(48, 72); b.quadraticCurveTo(62, 94, 48, 102); b.quadraticCurveTo(34, 94, 48, 72); b.fill();
  }
  let orilla = 0;
  const globo = q => {
    const x = chico ? azar(.03, .1) : azar(.03, .2);
    return { q, x: orilla++ % 2 ? 1 - x : x, v: azar(.018, .032), t: chico ? azar(17, 29) : azar(22, 46), f: azar(0, 6.3) };
  };
  const globos = varios(chico ? 6 : 10, (_, i) => globo((i + .5) / (chico ? 6 : 10)));
  const destellos = varios(chico ? 12 : 22, () => ({ x: azar(.02, .98), y: azar(.5, .58), t: azar(7, 15), v: azar(.6, 1.8), f: azar(0, 6.3) }));
  function pintarLuces() {
    // En vertical el valle ocupa los dos tercios de abajo.
    const valle = y => (VW <= VH ? .33 + .67 * y : y) * VH;
    for (const s of destellos) {
      const p = .5 + .5 * Math.sin(tv * s.v + s.f), t = s.t * (.8 + .3 * p);
      v.globalAlpha = (.3 + .6 * p) * (.5 + .5 * claridad); v.drawImage(brillo, s.x * VW - t / 2, valle(s.y) - t / 2, t, t);
    }
    const suelo = valle(.6);
    for (const b of globos) {
      const s = b.t * (1 - .42 * b.q), a = Math.min(1, b.q * 9, (1 - b.q) * 4), x = b.x * VW + Math.sin(tv * .5 + b.f) * (chico ? 5 : 13), y = suelo - b.q * (suelo + 50);
      const p = .8 + .2 * Math.sin(tv * 5 + b.f) * Math.sin(tv * 3.1 + b.f * 2);
      v.globalAlpha = Math.max(0, a * .5 * p); v.drawImage(brillo, x - s * 1.7, y - s * 1.6, s * 3.4, s * 3.4);
      v.save(); v.translate(x, y); v.rotate(Math.sin(tv * .7 + b.f) * .11); v.globalAlpha = Math.max(0, a * .95); v.drawImage(papel, -s / 2, -s * .625, s, s * 1.25);
      v.globalAlpha = Math.max(0, a * p * .8); v.drawImage(brillo, -s * .4, -s * .08, s * .8, s * .8); v.restore();
    }
  }

  function pintarNoche() {
    v.clearRect(0, 0, VW, VH); v.fillStyle = '#fff6df';
    for (const s of estrellas) {
      const p = .5 + .5 * Math.sin(tv * s.v + s.f), x = s.x * VW, y = s.y * VH; v.globalAlpha = s.o * (.25 + .75 * p);
      v.beginPath();
      if (s.r) { const r = s.r * (.75 + .35 * p); v.moveTo(x, y - r); v.quadraticCurveTo(x, y, x + r, y); v.quadraticCurveTo(x, y, x, y + r); v.quadraticCurveTo(x, y, x - r, y); v.quadraticCurveTo(x, y, x, y - r); }
      else v.arc(x, y, s.p, 0, 7);
      v.fill();
    }
    if (fugaz) {
      const q = fugaz.q, x = fugaz.x * VW - q * 300, y = fugaz.y * VH + q * 125, d = v.createLinearGradient(x, y, x + 110, y - 46);
      d.addColorStop(0, '#fffbe8'); d.addColorStop(1, '#fffbe800');
      v.globalAlpha = Math.sin(q * Math.PI); v.strokeStyle = d; v.lineWidth = 2; v.lineCap = 'round'; v.beginPath(); v.moveTo(x, y); v.lineTo(x + 110, y - 46); v.stroke();
    }
    pintarLuces();
    for (const h of hojas) {
      const x = (h.x * VW + viento * h.v) % (VW + 40) - 20, y = h.y * VH + Math.sin(tv * .8 + h.f) * 16 + Math.sin(tv * .31 + h.f * 2) * 12;
      if (!h.hoja) { v.globalAlpha = .4; v.drawImage(brillo, x - h.t, y - h.t, h.t * 2, h.t * 2); continue; }
      v.save(); v.translate(x, y); v.rotate(tv * .7 + h.f + Math.sin(tv * 1.3 + h.f)); v.scale(1, .35 + .65 * Math.abs(Math.sin(tv * 1.1 + h.f)));
      v.globalAlpha = .4 + .4 * claridad; v.fillStyle = h.c; v.beginPath(); v.moveTo(-h.t, 0); v.quadraticCurveTo(0, -h.t * .9, h.t, 0); v.quadraticCurveTo(0, h.t * .9, -h.t, 0); v.fill(); v.restore();
    }
    for (const b of bichos) {
      const p = (.5 + .5 * Math.sin(tv * b.p + b.f)) ** 1.6;
      for (let k = 3; k >= 0; k--) {
        const [x, y] = vuelo(b, tv - k * .13), t = b.t * (.75 + .4 * p) * (1 - k * .19);
        v.globalAlpha = (.18 + .82 * p) * claridad * (k ? .26 - k * .05 : 1); v.drawImage(brillo, x - t / 2, y - t / 2, t, t);
      }
    }
    v.globalAlpha = 1;
  }
  function soplar(t) {
    rafV = requestAnimationFrame(soplar); if (t - av < 30) return;
    const dt = Math.min(.06, (t - av) / 1000); av = t; tv += dt;
    viento += dt * (1 + .55 * Math.sin(tv * .23) + .3 * Math.sin(tv * .61));
    if (fugaz) { if ((fugaz.q += dt / .95) >= 1) { fugaz = null; proxima = tv + azar(6, 13); } }
    else if (tv > proxima) fugaz = { x: azar(.4, 1), y: azar(.03, .17), q: 0 };
    for (const b of globos) if ((b.q += dt * b.v) >= 1) Object.assign(b, globo(0));
    fuerza += (claridad * 1.1 + .15 - fuerza) * dt * 1.2; pulso *= Math.exp(-dt * 1.1);
    sombra += ((raiz.classList.contains('sellado') ? .2 : .8) - sombra) * dt * 1.5;
    pintarNoche(); if (turno ^= 1) pintarAurora();
  }
  // Con movimiento reducido se pinta un solo cuadro fijo.
  const nocheFija = () => { fuerza = claridad * 1.1 + .15; sombra = .8; pintarNoche(); pintarAurora(); };
  const medirNoche = new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio || 1, 1.5); VW = noche.clientWidth; VH = noche.clientHeight; if (!VW || !VH) return;
    vz.width = VW * d; vz.height = VH * d; v.setTransform(d, 0, 0, d, 0, 0);
    AW = az.width = Math.round(Math.max(110, Math.min(320, VW / 4.5))); az.height = AH;
    if (quieto) nocheFija(); else { pintarNoche(); pintarAurora(); }
  });
  medirNoche.observe(noche); medirNoche.observe(titulo);
  new IntersectionObserver(es => {
    const si = es[es.length - 1].isIntersecting; noche.classList.toggle('fuera', !si);
    cancelAnimationFrame(rafV); if (si && !quieto) rafV = requestAnimationFrame(soplar);
  }).observe(noche);

  /* ---- farol: se tira de la anilla y prende al tercer tirón ---- */
  const cuerpo = $('.cuerpo'), cuerda = $('.cuerda'), anilla = $('.anilla'), rueda = $('.rueda'), clara = $('.clara'), aviso = $('#aviso');
  const UMBRAL = 36;
  let n = 0, vueltas = 0, apaga = 0, tecla = 0;
  let pos = 0, vel = 0, destino = 0, lado = 0, largo = 50, tope = 58, y0 = 0, x0 = 0, dedo = null, porTecla = false, hecho = false, rafT = 0, at = 0;

  function colocar() {
    const baja = Math.max(0, pos) * .14, e = pos - baja;
    cuerpo.style.transform = `translateY(${baja}px)`;
    cuerda.style.transform = `scaleY(${1 + e / largo})`;
    anilla.style.transform = `translateY(${e}px)`;
    tirador.style.transform = `rotate(${lado * pos / UMBRAL}deg)`;
    rueda.style.transform = `rotate(${pos * 4}deg)`;
  }
  function fisica(t) {
    const dt = Math.max(0, Math.min(.032, (t - at) / 1000)), sujeto = dedo !== null || porTecla; at = t; rafT = 0;
    if (quieto) { pos = destino; vel = 0; }
    else if (sujeto) { pos += (destino - pos) * Math.min(1, dt * 36); vel = 0; }
    else { vel += (-260 * pos - 13 * vel) * dt; pos = Math.max(-10, pos + vel * dt); if (Math.abs(pos) < .2 && Math.abs(vel) < 4) pos = vel = 0; }
    colocar();
    if (sujeto || pos || vel) rafT = requestAnimationFrame(fisica);
  }
  const despertar = () => { if (!rafT) { at = performance.now(); rafT = requestAnimationFrame(fisica); } };
  const alumbrar = (o, ms) => { clara.style.transitionDuration = ms + 'ms'; clara.style.opacity = o; };
  const alFuego = (c, o) => {
    const r = cuerpo.getBoundingClientRect();
    soltar(r.left + r.width * .487, r.top + r.height * .5, c, o); soltar(r.left + r.width / 2, r.top + r.height * .95, 4, { k: .4 });
  };
  function tirar() {
    $('#pista').classList.add('ida'); rueda.style.rotate = ++vueltas * 240 + 'deg';
    if (n > 2) return alFuego(12, { k: .8 });
    const k = n++; clearTimeout(apaga); prender.classList.add('chispa');
    globos.push(globo(.12)); pulso = 1; if (quieto) setTimeout(nocheFija, 0);
    if (k < 2) {
      alFuego([9, 15][k], { k: .7 }); claridad = [.7, .85][k];
      if (!quieto) alumbrar([.5, .75][k], 220);
      apaga = setTimeout(() => {
        prender.classList.remove('chispa'); alumbrar([.18, .36][k], 1700);
        aviso.textContent = ['La llama se encendió un momento y se apagó.', 'La llama duró un poco más y se apagó.'][k];
      }, [520, 900][k]);
      return;
    }
    claridad = 1; prender.classList.add('listo'); alumbrar(1, 2200);
    alFuego(46, { k: 1.7, e: .5 }); luego(() => alFuego(22, { e: 2.5 }), 700);
    raiz.classList.remove('apagado'); aviso.textContent = 'El farol está encendido.';
    tirador.setAttribute('aria-label', 'Tirar de la anilla del farol');
  }
  function jalar(e) {
    if (e.pointerId !== dedo) return;
    const dy = Math.max(0, e.clientY - y0), extra = tope - UMBRAL;
    destino = dy <= UMBRAL ? dy : UMBRAL + extra * (1 - Math.exp((UMBRAL - dy) / extra));
    lado = Math.max(-10, Math.min(10, (x0 - e.clientX) * .2));
    if (!hecho && dy >= UMBRAL) { hecho = true; tirar(); }
  }
  function dejar(e) {
    if (e.pointerId !== dedo) return;
    if (e.type === 'pointerup') jalar(e);
    dedo = null; destino = 0; prender.classList.remove('tensa'); despertar();
  }
  tirador.addEventListener('pointerdown', e => {
    if (dedo !== null || e.button || !e.isPrimary) return;
    clearTimeout(tecla); porTecla = false; hecho = false; destino = 0; lado = 0;
    dedo = e.pointerId; x0 = e.clientX; y0 = e.clientY; largo = cuerda.offsetHeight;
    // El tope se adapta para que la anilla nunca salga de la pantalla.
    tope = Math.max(40, Math.min(62, innerHeight - anilla.getBoundingClientRect().bottom + Math.max(0, pos) - 6));
    tirador.setPointerCapture(dedo); prender.classList.add('tensa'); despertar();
  });
  tirador.addEventListener('pointermove', jalar);
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) tirador.addEventListener(t, dejar);
  tirador.addEventListener('keydown', e => { if (e.repeat && e.key === 'Enter') e.preventDefault(); });
  // detail 0 = Enter, Espacio o lector de pantalla. Un toque simple no cuenta.
  tirador.addEventListener('click', e => {
    if (e.detail || dedo !== null) return;
    largo = cuerda.offsetHeight; lado = 0; porTecla = true; destino = 40; despertar(); tirar();
    clearTimeout(tecla); tecla = setTimeout(() => { porTecla = false; destino = 0; despertar(); }, 200);
  });

  /* ---- pueblo ---- */
  const dichos = [
    'Por cómo se te nota que adoras a tu sobrinita.', 'Por todas las ganas que le pones a lo que haces.', 'Por las veces que nos has hecho reír.',
    'Por esa forma tan tuya de cuidar a los demás.', 'Por todo lo que has aprendido.', 'Por las cosas que todavía sueñas hacer.', 'Y porque sí.'];
  // Ventana -> mensaje, en el orden en que se abren: el último siempre cierra.
  const vistas = new Map(); let todas = false;
  const caja = $('#pueblo');
  window.montarBarrio(caja, (i, b) => {
    if (!vistas.has(i)) vistas.set(i, vistas.size); b.classList.add('si'); alCentro(b, 8, { k: .5 });
    const v = $('#ventana'); v.classList.remove('dice'); void v.offsetWidth; v.classList.add('dice');
    const ult = vistas.size === dichos.length && !todas;
    v.textContent = dichos[vistas.get(i)];
    if (ult) { todas = true; setTimeout(() => { caja.classList.add('todas'); faroles(16); }, 900); }
  }, vistas);

  /* ---- guirnaldas y constelaciones ---- */
  function guirnalda(sec) {
    const W = sec.clientWidth, sag = Math.min(58, 22 + W * .03), foco = ['', '', '', '']; let hilos = '';
    sec.querySelector('.guirnalda')?.remove();
    [[6, 20, sag], [36, 2, sag * .6]].forEach(([a, b, s], k) => {
      const c = (a + b) / 2 + 2 * s, n = Math.max(6, Math.round(W / (W < 700 ? 40 : 58))) + k;
      hilos += `<path d="M0 ${a}Q${W / 2} ${c} ${W} ${b}"/>`;
      for (let i = 0; i < n; i++) {
        const u = (i + .5) / n, x = (u * W).toFixed(1), y = (1 - u) ** 2 * a + 2 * u * (1 - u) * c + u * u * b;
        foco[(i + k * 2) % 4] += `<circle cx="${x}" cy="${(y + 7).toFixed(1)}" r="13" fill="url(#aura)"/><ellipse cx="${x}" cy="${(y + 6).toFixed(1)}" rx="3" ry="4.2" fill="#ffe3a0"/>`;
      }
    });
    sec.insertAdjacentHTML('afterbegin', `<svg class="guirnalda" width="${W}" height="110" viewBox="0 0 ${W} 110" aria-hidden="true">${hilos}${foco.map((f, i) => `<g style="--i:${i}">${f}</g>`).join('')}</svg>`);
  }
  const figuras = [[[8, 78], [38, 52], [66, 62], [94, 30], [128, 38], [150, 12]], [[12, 20], [44, 34], [58, 70], [96, 84], [122, 56], [150, 66]]];
  [['.sentido', 0, 'izq'], ['.sentido', 1, 'der'], ['.barrio', 1, 'izq'], ['.barrio', 0, 'der']].forEach(([s, k, l], i) => $(s).insertAdjacentHTML('afterbegin',
    `<svg class="constelacion ${l}" style="--i:${i}" viewBox="0 0 160 100" aria-hidden="true"><path pathLength="1" d="M${figuras[k].map(p => p.join(' ')).join('L')}"/>${figuras[k].map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="${j % 2 ? 2 : 2.9}" style="animation-delay:${-j * .7}s"/>`).join('')}</svg>`));

  const pintar = () => { guirnalda($('.articulo')); guirnalda($('.metas')); };
  pintar(); let ancho = innerWidth, reloj;
  addEventListener('resize', () => { if (innerWidth === ancho) return; ancho = innerWidth; clearTimeout(reloj); reloj = setTimeout(pintar, 150); });

  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { e[0].target.classList.add('vive'); o.disconnect(); } }, { threshold: .25 }).observe($('#pueblo'));
  const duerme = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('dormida', !e.isIntersecting)));
  document.querySelectorAll('main>section').forEach(s => duerme.observe(s));

  /* ---- el cielo que acompaña la lectura: un solo lienzo del tamaño de la pantalla ---- */
  const cl = $('#cielo'), c = cl.getContext('2d'), cuerpoMain = $('main');
  let CW = 0, CH = 0, tc = 0, ac = 0, rafC = 0, desp = 0, zonas = [], textos = [];
  const vuelta = (x, m) => ((x % m) + m) % m;
  function nube(semilla, base, luz) {
    const l = lienzo(280, 150), b = l.getContext('2d'), r = dado(semilla);
    const copo = (x, y, R, color, a) => { const d = b.createRadialGradient(x, y, 0, x, y, R); d.addColorStop(0, color + a); d.addColorStop(.55, color + '50'); d.addColorStop(1, color + '00'); b.fillStyle = d; b.fillRect(x - R, y - R, R * 2, R * 2); };
    const copos = varios(16, (_, i) => { const u = (i + .5) / 16, h = Math.sin(u * Math.PI); return [36 + u * 208, 94 - h * 30 * r(), 16 + h * 26 * (.6 + .7 * r())]; });
    for (const [x, y, R] of copos) copo(x, y, R, base, '90');
    for (const [x, y, R] of copos) copo(x - 4, y - R * .4, R * .55, luz, '58');
    return l;
  }
  // Noche lila, madrugada ciruela, alba crema.
  const nubes = [['#7d78bd', '#c3bdf0'], ['#5c2250', '#ff9f86'], ['#fff0cf', '#ffffff']].map(([a, b]) => [nube(77, a, b), nube(4021, a, b), nube(90210, a, b)]);
  const nimbos = varios(chico ? 8 : 13, (_, i) => { const k = i % 3; return { k, x: azar(0, 1), y: (i + azar(.1, .9)) / (chico ? 8 : 13), w: (chico ? [130, 190, 260] : [220, 340, 480])[k] * azar(.85, 1.2), v: [4, 8, 13][k], par: [.05, .12, .22][k], a: [.34, .42, .46][k] }; });
  const puntos = varios(chico ? 46 : 95, (_, i) => ({ x: azar(0, 1), y: azar(0, 1), r: i % 9 ? azar(.5, 1.25) : azar(3, 5.5), cruz: !(i % 9), v: azar(.6, 2), f: azar(0, 6.3) }));
  const motas = varios(chico ? 16 : 34, () => ({ x: azar(0, 1), y: azar(0, 1), t: azar(4, 9), v: azar(4, 12), f: azar(0, 6.3) }));
  const cocuyos = varios(chico ? 9 : 18, (_, i) => { const x = azar(.01, chico ? .08 : .13); return { x: i % 2 ? 1 - x : x, y: azar(0, 1), t: azar(17, 30), a: azar(.3, .6), p: azar(.9, 1.8), f: azar(0, 6.3) }; });

  function medirCielo() {
    const base = cuerpoMain.getBoundingClientRect().top, en = (s, u) => { const r = $(s).getBoundingClientRect(); return r.top - base + r.height * u; };
    // altura, estrellas, tono de nube, nubes, luces
    zonas = [[0, 1, 0, 1, .8], [en('.sobrina', 0), .9, 0, 1, .9], [en('.articulo', 0), .55, .5, .95, 1], [en('.articulo', .35), .38, 1, 1, 1], [en('.metas', .4), .12, 1, .9, 1],
      [en('.metas', .75), 0, 2, .8, 1], [en('.horizonte', 0), 0, 2, 1, .9], [en('.horizonte', .6), 0, 2, .45, 1]];
    textos = [...document.querySelectorAll('.frase,main h2,#ventana,.sobrina p,article,.mesa>div>*,.metas>p,form,.carta p')].map(e => {
      const g = document.createRange(); g.selectNodeContents(e); let r = g.getBoundingClientRect(); if (!r.width || e.matches('article,form,.enlace')) r = e.getBoundingClientRect();
      return [r.left, r.top - base, r.right, r.bottom - base];
    });
  }
  function zona(y) {
    let i = 1; while (i < zonas.length - 1 && zonas[i][0] < y) i++;
    const a = zonas[i - 1], b = zonas[i], k = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0] || 1)));
    return a.map((p, j) => p + (b[j] - p) * k);
  }
  // Los puntos de luz se apagan al acercarse a cualquier texto.
  function libre(x, y) {
    let m = 1;
    for (const r of textos) { const d = Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - y, 0, y - r[3])); if (d < 34) m = Math.min(m, d / 34); }
    return m;
  }
  function pintarCielo() {
    if (!CW || !zonas.length) return;
    desp = cl.getBoundingClientRect().top - cuerpoMain.getBoundingClientRect().top; const sube = quieto ? 0 : desp;
    c.globalAlpha = 1; c.clearRect(0, 0, CW, CH); c.fillStyle = '#fff6df';
    for (const s of puntos) {
      const x = s.x * CW, y = vuelta(s.y * (CH + 20) - sube * .04, CH + 20) - 10, e = zona(y + desp)[1]; if (e < .02) continue;
      const p = .5 + .5 * Math.sin(tc * s.v + s.f), a = e * (.25 + .7 * p) * libre(x, y + desp); if (a < .02) continue;
      c.globalAlpha = a; c.beginPath();
      if (s.cruz) { const r = s.r * (.75 + .35 * p); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); }
      else c.arc(x, y, s.r, 0, 7);
      c.fill();
    }
    for (const n of nimbos) {
      const h = n.w * .5, x = vuelta(n.x * (CW + n.w) + tc * n.v, CW + n.w) - n.w, y = vuelta(n.y * (CH + h) - sube * n.par, CH + h) - h + Math.sin(tc * .16 + n.x * 9) * 7;
      const z = zona(y + h / 2 + desp), i = z[2] < 1 ? 0 : 1, m = z[2] - i, a = n.a * z[3] * (.62 + .38 * Math.min(1, Math.abs(x + n.w / 2 - CW / 2) / (CW / 2)));
      if (m < .99) { c.globalAlpha = a * (1 - m); c.drawImage(nubes[i][n.k], x, y, n.w, h); }
      if (m > .01) { c.globalAlpha = a * m; c.drawImage(nubes[i + 1][n.k], x, y, n.w, h); }
    }
    for (const s of motas) {
      const x = s.x * CW + Math.sin(tc * .4 + s.f) * 18, y = vuelta(s.y * (CH + 20) - tc * s.v - sube * .1, CH + 20) - 10;
      c.globalAlpha = zona(y + desp)[4] * (.3 + .4 * Math.sin(tc * .9 + s.f) ** 2) * libre(x, y + desp); c.drawImage(brillo, x - s.t / 2, y - s.t / 2, s.t, s.t);
    }
    for (const s of cocuyos) {
      const x = (s.x + Math.sin(tc * s.a + s.f) * .018) * CW, y = vuelta(s.y * (CH + 40) - sube * .16 + Math.sin(tc * s.a * 1.6 + s.f) * 26, CH + 40) - 20;
      const p = (.5 + .5 * Math.sin(tc * s.p + s.f)) ** 1.5, t = s.t * (.75 + .4 * p);
      c.globalAlpha = zona(y + desp)[4] * (.15 + .8 * p) * libre(x, y + desp); c.drawImage(brillo, x - t / 2, y - t / 2, t, t);
    }
    c.globalAlpha = 1;
  }
  function respirar(t) {
    rafC = requestAnimationFrame(respirar); if (t - ac < 30) return;
    tc += Math.min(.06, (t - ac) / 1000); ac = t; pintarCielo();
  }
  const medirAire = new ResizeObserver(() => {
    const w = cl.clientWidth, h = cl.clientHeight; if (!w || !h) return;
    if (w !== CW || h !== CH) {
      const d = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2.2e6 / (w * h))); CW = w; CH = h;
      cl.width = w * d; cl.height = h * d; c.setTransform(d, 0, 0, d, 0, 0);
    }
    medirCielo(); pintarCielo();
  });
  medirAire.observe(cl); medirAire.observe(cuerpoMain);
  if (quieto) addEventListener('scroll', () => { cancelAnimationFrame(rafC); rafC = requestAnimationFrame(pintarCielo); }, { passive: true });
  else new IntersectionObserver(es => { cancelAnimationFrame(rafC); if (es[es.length - 1].isIntersecting) rafC = requestAnimationFrame(respirar); }).observe(cuerpoMain);

  /* ---- metas ---- */
  const metas = $('#metas'), CLAVE = 'metas-tefy-2027';
  const luces = () => metas.querySelectorAll('input').forEach(i => i.parentNode.querySelector('.farol').classList.toggle('encendido', !!i.value.trim()));
  metas.addEventListener('change', e => { if (e.target.value.trim()) { alCentro(e.target.parentNode.querySelector('.farol'), 18); faroles(3); } });
  try { const g = JSON.parse(localStorage.getItem(CLAVE) || '{}'); for (const i of metas.querySelectorAll('input')) i.value = g[i.name] || ''; } catch { }
  luces(); metas.onsubmit = e => e.preventDefault();
  metas.addEventListener('input', () => {
    luces(); const v = Object.fromEntries(new FormData(metas));
    let ok = true; try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch { ok = false; }
    $('#guardado').textContent = !ok ? 'Este navegador no deja guardarlas. Tómales una captura.' : Object.values(v).every(x => x.trim()) ? 'Guardadas. Vuelve a verlas cuando quieras.' : 'Se guardan en este navegador.';
  });

  /* ---- sol ---- */
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { e[0].target.classList.add('sale'); o.disconnect(); } }, { threshold: .35 }).observe($('.horizonte'));

  /* ---- cada parte se va encendiendo ---- */
  const enc = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ya'); enc.unobserve(e.target); } }), { threshold: .3, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('main h2,.frase,.sobrina p,.mesa>*,mark,label,.faroles').forEach(e => enc.observe(e));
  for (const h of document.querySelectorAll('main h2')) h.innerHTML = h.textContent.split(' ').map((p, i) => `<span style="--i:${i}">${p}</span>`).join(' ');
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { faroles(12); o.disconnect(); } }, { threshold: .6 }).observe($('.firma'));
})();
