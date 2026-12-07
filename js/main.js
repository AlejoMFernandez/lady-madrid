(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const H = document.documentElement;
  const fmt = n => '$' + n.toLocaleString('es-AR');

  /* ---------- estado abierto/cerrado (hora de Buenos Aires) ---------- */
  const HOR = { 0: [12, 26], 1: [18, 25], 2: [18, 25], 3: [18, 25], 4: [18, 25], 5: [12, 26], 6: [12, 26] };
  const ba = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
  const hh = ba.getHours() + ba.getMinutes() / 60, dia = ba.getDay();
  const fin = h => (h % 24 < 10 ? '0' : '') + (h % 24) + ':00 hs';
  let abierto = false, txt;
  const [a, c] = HOR[dia], ayer = HOR[(dia + 6) % 7];
  if (hh >= a && hh < c) { abierto = true; txt = `Abierto ahora · cierra ${fin(c)}`; }
  else if (hh < ayer[1] - 24) { abierto = true; txt = `Abierto ahora · cierra ${fin(ayer[1])}`; }
  else txt = hh < a ? `Hoy abrimos a las ${a}:00 hs` : `Mañana abrimos a las ${HOR[(dia + 1) % 7][0]}:00 hs`;
  $$('[data-estado]').forEach(e => { e.textContent = txt; e.parentElement.classList.toggle('cerrado', !abierto); });

  /* ---------- intro: espera fuentes + primera foto (máx 2,4 s) ---------- */
  if (H.classList.contains('con-intro')) {
    const celu = innerWidth < 768, minimo = celu ? 950 : 1400;
    const t0 = performance.now();
    const listo = Promise.race([Promise.all([document.fonts.ready, primera()]), new Promise(r => setTimeout(r, 2300))]);
    listo.then(() => setTimeout(abrir, Math.max(0, minimo - (performance.now() - t0))));
  }
  function abrir() { H.classList.add('abre'); setTimeout(() => { H.classList.remove('con-intro'); }, 1400); }
  function primera() { return Promise.resolve(); }

  /* ---------- menú del palillo ---------- */
  const menu = $('#menu');
  const nav = $('[data-menu]');
  nav.addEventListener('click', e => { e.preventDefault(); menu.hidden = false; nav.setAttribute('aria-expanded', 'true'); bloquear(true); $('.menu__x').focus(); });
  const cerrarMenu = () => { if (menu.hidden) return; menu.hidden = true; nav.setAttribute('aria-expanded', 'false'); bloquear(false); };
  $$('[data-cerrar]', menu).forEach(b => b.addEventListener('click', cerrarMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape') { cerrarMenu(); cerrarFicha(); cerrarPop(); cerrarVisor(); } });

  /* ---------- HERO B: manos que brindan ---------- */
  $$('.mano-b').forEach(b => {
    const g = $(`.mano[data-m="${b.dataset.m}"]`);
    const on = v => { b.classList.toggle('on', v); g.classList.toggle('arriba', v); };
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') on(true); });
    b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') on(false); });
    b.addEventListener('click', () => { const v = !b.classList.contains('on'); $$('.mano-b.on').forEach(x => x !== b && x.dispatchEvent(new Event('apagar'))); on(v); });
    b.addEventListener('apagar', () => on(false));
  });

  $$('.fila-b').forEach(b => b.addEventListener('click', () => { const v = !b.classList.contains('on'); $$('.fila-b.on').forEach(x => x.classList.remove('on')); b.classList.toggle('on', v); }));

  function encuadrar(b) { const g = b.querySelector('.globo'); if (!g) return; const r = b.getBoundingClientRect(), w = g.offsetWidth, cx = r.left + r.width / 2, m = 12; let dx = 0; if (cx - w / 2 < m) dx = m - (cx - w / 2); else if (cx + w / 2 > innerWidth - m) dx = innerWidth - m - (cx + w / 2); g.style.setProperty('--gx', Math.round(dx) + 'px'); }
  $$('.mano-b, .fila-b').forEach(b => { b.addEventListener('pointerenter', () => encuadrar(b)); b.addEventListener('click', () => encuadrar(b)); });

  /* ---------- WOW: la torre ---------- */
  const TORRES = [
    { id: 'pereza', n: 'Torre Pereza', f: 'PEREZA', p: 60000, it: [
      ['Buñuelos de zanahoria', 'Con limón y salsa griega para acompañar.', 'bunuelos'],
      ['Croquetas de espinaca', 'Crocantes por fuera, con salsa griega.', 'croq-espinaca'],
      ['Portobellos crunchy', 'Rebozados, con salsa de queso azul.', 'portobellos'],
      ['Ensaladilla rusa', 'Papa, zanahoria, arvejas, huevo y mayonesa.', null, 'cereza']] },
    { id: 'leiva', n: 'Torre Leiva', f: 'LEIVA', p: 68000, it: [
      ['Empanadas de carne braseada', 'Las de la casa, al horno y bien jugosas.', 'empanadas'],
      ['Pollo apanado', 'Crujiente, con salsa barbacoa casera.', 'pollo'],
      ['Gildas', 'Aceituna, jamón crudo y pimiento en conserva.', 'gildas'],
      ['Pintxos Madrileño', 'Jamón crudo, tomate rallado y aceite de oliva.', 'madrileno']] },
    { id: 'madrid', n: 'Torre Madrid', f: 'MADRID', p: 75000, it: [
      ['Pollo apanado', 'Crujiente, con salsa barbacoa casera.', 'pollo'],
      ['Croquetas de jamón crudo', 'Con salsa de tomates asados.', 'croq-jamon'],
      ['Pintxos Madrileño', 'Jamón crudo, tomate rallado y aceite de oliva.', 'madrileno'],
      ['Pintxos Estrella', 'Tortilla jugosa con alioli y salsa de pimientos.', 'tortilla']] },
    { id: 'pintxos', n: 'Torre de Pintxos', f: 'PINTXOS', p: 70000, it: [
      ['Canalla', 'Stracciatella, chorizo colorado, pimientos y miel picante.', 'canalla'],
      ['Porteño', 'Carne desmechada, queso fundido y barbacoa ahumada.', null, 'carne'],
      ['Chaka', 'Langostino crujiente sobre surimi cremoso.', null, 'gamba'],
      ['Delicado', 'Camembert, cebolla confitada y miel de orégano.', null, 'queso']] },
  ];
  // pisos de abajo (0) hacia arriba (3)
  const VH = 880, P = [{ y: 740, rx: 262 }, { y: 555, rx: 222 }, { y: 385, rx: 182 }, { y: 232, rx: 142 }].map(p => ({ ...p, ry: Math.round(p.rx * .38) }));
  const NS = 'http://www.w3.org/2000/svg', svg = $('.torre__svg'), gp = $('.pisos', svg), defs = $('defs', svg);
  const wrap = $('.torre__wrap'), hits = $('.torre__hits'), ficha = $('.ficha');
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p && p.append(e); return e; };
  const pisos = P.map((p, i) => {
    const cp = el('clipPath', { id: 'cp' + i }, defs); el('ellipse', { cx: 300, cy: p.y, rx: p.rx - 20, ry: p.ry - 8 }, cp);
    const g = el('g', { class: 'piso' }, null);
    el('ellipse', { cx: 300, cy: p.y + 16, rx: p.rx, ry: p.ry, class: 'ts' }, g);
    el('ellipse', { cx: 300, cy: p.y, rx: p.rx, ry: p.ry, class: 'tr' }, g);
    el('ellipse', { cx: 300, cy: p.y, rx: p.rx - 20, ry: p.ry - 8, class: 'fondo' }, g);
    const im = el('image', { x: 300 - (p.rx - 20), y: p.y - (p.rx - 20), width: 2 * (p.rx - 20), height: 2 * (p.rx - 20), 'clip-path': `url(#cp${i})`, preserveAspectRatio: 'xMidYMid slice' }, g);
    const il = el('text', { x: 300, y: p.y + p.ry * .3, 'text-anchor': 'middle', class: 'tnom', 'font-size': Math.round(p.ry * .8) }, g);
    return { g, im, il };
  });
  // los de arriba tapan a los de abajo: se insertan de abajo hacia arriba en orden inverso
  pisos.forEach(p => gp.append(p.g));
  pisos.forEach((p, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hit';
    const pp = P[i];
    Object.assign(b.style, { top: ((pp.y - pp.ry - 6) / VH * 100) + '%', width: (pp.rx * 2 / 600 * 100) + '%', height: ((pp.ry * 2 + 24) / VH * 100) + '%' });
    b.addEventListener('click', () => verPiso(i));
    hits.append(b); p.b = b;
  });
  const banderas = $('.banderas');
  TORRES.forEach((t, k) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'bandera'; b.setAttribute('role', 'tab');
    b.innerHTML = `<b>${t.f}</b><small>${fmt(t.p)}</small>`; b.addEventListener('click', () => elegir(k)); banderas.append(b);
  });
  let actual = -1, sel = -1, ocupado = false;
  const pintar = t => pisos.forEach((p, i) => {
    const [n, , foto, ilus] = t.it[i];
    if (foto) { p.im.setAttribute('href', `img/t-${foto}.webp`); p.im.style.display = ''; p.il.style.display = 'none'; }
    else { p.im.style.display = 'none'; p.il.textContent = n.replace('Pintxos ', ''); p.il.style.display = ''; }
    p.b.setAttribute('aria-label', `${n}: piso ${i + 1} de la ${t.n}`);
  });
  function elegir(k, primera) {
    if (k === actual || ocupado) return;
    const t = TORRES[k]; actual = k; cerrarFicha();
    $$('.bandera').forEach((b, j) => b.setAttribute('aria-selected', j === k));
    $('[data-tnom]').textContent = t.n; $('[data-tprecio]').textContent = fmt(t.p);
    const flag = $('.t-pal'), cambiar = () => {
      pintar(t); $('[data-flag]').textContent = t.f;
      pisos.forEach(p => { p.g.classList.remove('fuera'); p.g.classList.add('cae'); });
      void svg.getBBox();
      pisos.forEach((p, i) => setTimeout(() => p.g.classList.remove('cae'), 40 + i * 110));
      setTimeout(() => { flag.classList.remove('pincha'); ocupado = false; }, 40 + 4 * 110);
    };
    ocupado = true;
    if (primera) return cambiar();
    flag.classList.add('pincha');
    [...pisos].reverse().forEach((p, i) => setTimeout(() => p.g.classList.add('fuera'), i * 60));
    setTimeout(cambiar, 330);
  }
  function verPiso(i) {
    if (ocupado) return;
    const t = TORRES[actual], [n, d, foto, ilus] = t.it[i], pp = P[i];
    wrap.classList.add('usada'); sel = i;
    pisos.forEach((p, j) => p.g.classList.toggle('sel', j === i));
    $('.ficha__foto').innerHTML = foto ? `<img src="img/t-${foto}.webp" alt="" width="84" height="84">` : `<svg aria-hidden="true"><use href="#m-${ilus}"/></svg>`;
    $('.ficha__n').textContent = n; $('.ficha__d').textContent = d; $('.ficha__piso').textContent = `Piso ${i + 1} de 4`;
    ficha.style.top = Math.max(15, ((pp.y - pp.ry - 10) / VH * 100)) + '%';
    ficha.hidden = true; void ficha.offsetWidth; ficha.hidden = false;
  }
  function cerrarFicha() { if (!ficha) return; ficha.hidden = true; pisos.forEach(p => p.g.classList.remove('sel')); sel = -1; }
  $('.ficha__x').addEventListener('click', cerrarFicha);
  document.addEventListener('pointerdown', e => { if (!ficha.hidden && !e.target.closest('.ficha, .hit')) cerrarFicha(); });
  // deslizar sobre la torre cambia de torre
  let sx = null;
  wrap.addEventListener('pointerdown', e => { sx = e.clientX; });
  wrap.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 50) elegir((actual + (e.clientX < sx ? 1 : 3)) % 4); sx = null; });
  elegir(1, true);
  // CTA de la torre: abre la reserva del kit con la torre anotada
  $('[data-pedir-torre]').addEventListener('click', () => conKit(k => {
    const t = TORRES[actual];
    k.reservas.abrir({ personas: 3 });
    requestAnimationFrame(() => setTimeout(() => { const ta = document.querySelector('.kit-pop textarea[name="comentario"]'); if (ta) { ta.value = `Queremos la ${t.n} (${fmt(t.p)}).`; ta.dispatchEvent(new Event('input', { bubbles: true })); } }, 60));
  }));
  /* ---------- entradas al hacer scroll ---------- */
  const tg = ['.torre__txt > *', '.torre__obj'];
  tg.forEach(s => $$(s).forEach((e, i) => { e.classList.add('rv'); e.style.setProperty('--d', (i * .08) + 's'); }));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .18 });
  $$('.rv').forEach(e => io.observe(e));

  /* ---------- kit listo ---------- */
  function conKit(fn) { if (window.kit) fn(window.kit); else document.addEventListener('lm:kit', () => fn(window.kit), { once: true }); }

  /* ---------- bloqueo de scroll que funciona en iPhone ---------- */
  let sy = 0, bloqueos = 0;
  function bloquear(on) {
    bloqueos = Math.max(0, bloqueos + (on ? 1 : -1));
    H.classList.toggle('pop-abierto', bloqueos > 0);
    if (on && bloqueos === 1) { sy = scrollY; Object.assign(document.body.style, { position: 'fixed', top: -sy + 'px', left: 0, right: 0 }); }
    if (!on && bloqueos === 0) { Object.assign(document.body.style, { position: '', top: '', left: '', right: '' }); scrollTo({ top: sy, behavior: 'instant' }); }
  }

  /* ---------- carta: anterior / siguiente, foto al pasar el mouse, ver foto ---------- */
  const carta = $('.carta__lista'), marco = $('.carta__marco'), fimg = $('.carta__marco img'), fcap = $('.carta__foto figcaption');
  const pasos = $$('.paso');
  // hojas de alto fijo: una sección larga se parte en hojas y Anterior/Siguiente recorre hojas y secciones
  let hoja = 0;
  const maxHoja = () => innerWidth >= 1000 ? Math.max(4, Math.min(7, Math.floor((innerHeight - 250) / 78))) : Math.max(3, Math.min(6, Math.floor((innerHeight - 330) / 120)));
  const porHoja = panel => { const n = $$('.kit-item', panel).length, m = maxHoja(); return Math.ceil(n / Math.ceil(n / m)); };
  function activo() { return $$('.kit-carta__panel', carta).find(p => !p.hidden); }
  function hojas() { const p = activo(); if (!p) return 1; return Math.max(1, Math.ceil($$('.kit-item', p).length / porHoja(p))); }
  // todas las hojas miden lo mismo: se mide la más alta de toda la carta y se reserva ese alto
  function fijarAlto() {
    const panels = $$('.kit-carta__panel', carta); if (!panels.length) return;
    const vis = panels.map(p => p.hidden); let max = 0;
    panels.forEach(p => { p.style.minHeight = ''; p.classList.toggle('doble', innerWidth >= 1000 && ['vinos', 'cervezas'].includes(p.querySelector('.kit-item')?.dataset.cat)); });
    panels.forEach(p => { p.hidden = true; });
    panels.forEach(p => {
      p.hidden = false; if (!p.querySelector('.carta__hojas')) { const l = document.createElement('p'); l.className = 'carta__hojas'; p.prepend(l); } p.querySelector('.carta__hojas').textContent = 'Hoja 1 de 2'; const its = $$('.kit-item', p), n = porHoja(p);
      for (let h = 0; h * n < its.length; h++) { its.forEach((it, i) => it.classList.toggle('fuera', Math.floor(i / n) !== h)); max = Math.max(max, p.offsetHeight); }
      p.hidden = true;
    });
    panels.forEach((p, i) => { p.hidden = vis[i]; p.style.minHeight = max + 'px'; });
  }
  function pintarHoja() {
    const p = activo(); if (!p) return; const n = porHoja(p), tot = hojas(); hoja = Math.min(hoja, tot - 1);
    $$('.kit-item', p).forEach((it, i) => it.classList.toggle('fuera', Math.floor(i / n) !== hoja));
    let lab = p.querySelector('.carta__hojas'); if (!lab) { lab = document.createElement('p'); lab.className = 'carta__hojas'; p.prepend(lab); }
    lab.textContent = tot > 1 ? `Hoja ${hoja + 1} de ${tot}` : '';
  }
  function estadoPasos() { const tabs = $$('.kit-tab', carta), i = tabs.findIndex(t => t.classList.contains('is-on')); pasos[0].disabled = i <= 0 && hoja === 0; pasos[1].disabled = i < 0 || (i >= tabs.length - 1 && hoja >= hojas() - 1); }
  pasos.forEach(b => b.addEventListener('click', () => {
    const d = Number(b.dataset.paso), tabs = $$('.kit-tab', carta), i = tabs.findIndex(t => t.classList.contains('is-on'));
    if (hoja + d >= 0 && hoja + d < hojas()) { hoja += d; pintarHoja(); }
    else { const n = tabs[i + d]; if (!n) return; n.click(); n.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); if (d < 0) { hoja = hojas() - 1; pintarHoja(); } }
    estadoPasos();
    alinearCarta();
  }));
  function alinearCarta() { const tabs = $('.kit-tabs', carta); if (!tabs) return; const top = (innerWidth >= 1000 ? $('.carta__cuerpo') : tabs).getBoundingClientRect().top - (innerWidth >= 1000 ? 24 : 78); if (Math.abs(top) > 8) scrollBy({ top, behavior: 'smooth' }); }
  let anchoPrev = innerWidth; addEventListener('resize', () => { if (innerWidth !== anchoPrev) { anchoPrev = innerWidth; fijarAlto(); pintarHoja(); estadoPasos(); } });
  carta.addEventListener('click', e => { if (e.target.closest('.kit-tab')) { hoja = 0; setTimeout(() => { pintarHoja(); estadoPasos(); }, 0); fotoVacia(); } });
  document.addEventListener('kit:carta', () => { hoja = 0; document.fonts.ready.then(() => { fijarAlto(); pintarHoja(); estadoPasos(); }); fotoVacia(); });
  function fotoVacia() { if (!fimg) return; fimg.hidden = true; marco.classList.remove('con'); fcap.textContent = 'Pasá el mouse por un plato'; }
  let rafF = 0;
  carta.addEventListener('pointerover', e => {
    if (e.pointerType !== 'mouse') return;
    const it = e.target.closest('.kit-item'); if (!it) return;
    cancelAnimationFrame(rafF); rafF = requestAnimationFrame(() => {
      const n = it.querySelector('.it__n')?.textContent || '';
      if (it.dataset.photo) { if (fimg.getAttribute('src') !== it.dataset.photo) { fimg.hidden = true; fimg.onload = () => { fimg.hidden = false; marco.classList.add('con'); }; fimg.src = it.dataset.photo; } else { fimg.hidden = false; marco.classList.add('con'); } fcap.textContent = n; }
      else { fimg.hidden = true; marco.classList.remove('con'); fcap.textContent = n; }
    });
  });
  /* visor (foto completa, sin scroll) */
  const visor = $('#visor');
  function abrirVisor(src, n) { const im = $('img', visor); im.src = src; im.alt = n; $('figcaption', visor).textContent = n; visor.hidden = false; bloquear(true); $('.visor__x').focus(); }
  function cerrarVisor() { if (visor.hidden) return; visor.hidden = true; bloquear(false); }
  carta.addEventListener('click', e => { const b = e.target.closest('.ver-foto'); if (b) abrirVisor(b.dataset.foto, b.dataset.nombre); });
  visor.addEventListener('click', e => { if (e.target === visor || e.target.closest('[data-cerrar-visor]')) cerrarVisor(); });

  /* ---------- eventos: popup con formulario → WhatsApp ---------- */
  const pop = $('#pop-evento'), form = $('form', pop);
  $('[data-evento]').addEventListener('click', () => { pop.hidden = false; bloquear(true); setTimeout(() => form.nombre.focus(), 50); });
  function cerrarPop() { if (pop.hidden) return; pop.hidden = true; bloquear(false); }
  $$('[data-cerrar-pop]', pop).forEach(b => b.addEventListener('click', cerrarPop));
  form.fecha.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const err = $('.pop__error', pop), ok = form.nombre.value.trim() && form.fecha.value;
    err.hidden = !!ok; if (!ok) return;
    const f = new Date(form.fecha.value + 'T12:00').toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' });
    const msg = `Hola Lady Madrid! Soy ${form.nombre.value.trim()}. Quiero armar un ${form.motivo.value.toLowerCase()} el ${f} para ${form.personas.value} personas.` + (form.nota.value.trim() ? `\n${form.nota.value.trim()}` : '');
    window.open('https://wa.me/5491123423603?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    cerrarPop();
  });

  /* ---------- reservá fijo: aparece pasando el hero ---------- */
  const fijo = $('.reservar-fijo'), hero = $('.heroB');
  new IntersectionObserver(([e]) => { fijo.classList.toggle('ver', !e.isIntersecting); H.classList.toggle('en-hero', e.isIntersecting); }, { threshold: .1 }).observe(hero);
  new IntersectionObserver(([e]) => H.classList.toggle('en-torre', e.isIntersecting), { threshold: .2 }).observe($('.torre__pie'));
  new IntersectionObserver(([e]) => H.classList.toggle('en-pie', e.isIntersecting), { threshold: 0 }).observe($('.credito'));
  new IntersectionObserver(([e]) => H.classList.toggle('en-pasos', e.isIntersecting), { threshold: 0 }).observe($('.carta__pasos'));
  new IntersectionObserver(es => es.forEach(e => H.classList.toggle('en-rojo', e.isIntersecting)), { rootMargin: '-80% 0px 0px 0px' }).observe($('.eventos'));
  new IntersectionObserver(es => es.forEach(e => H.classList.toggle('en-rojo-arriba', e.isIntersecting)), { rootMargin: '0px 0px -88% 0px' }).observe($('.eventos'));
})();
