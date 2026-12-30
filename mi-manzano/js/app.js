/* Mi Manzano v4 · la fiesta vista desde arriba. Sin librerías. */
(() => {
  "use strict";
  const d = document, raiz = d.documentElement;
  raiz.classList.add("js");
  const menos = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (s, r = d) => r.querySelector(s);
  const $$ = (s, r = d) => [...r.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mezcla = (a, b, f) => a + (b - a) * f;
  const suave = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const wa = (txt) => `https://wa.me/5491157425339?text=${encodeURIComponent(txt)}`;

  /* ---------- Colores ---------- */
  const COLORES = ["rosa", "azul", "dorado", "celeste", "fucsia"];
  const MONO = { rosa: "#ea6f93", azul: "#5b86ff", dorado: "#e59a17", celeste: "#5fadde", fucsia: "#ff5aa6" };
  const CAMPO = { rosa: "#f2a7bb", azul: "#1f3dbd", dorado: "#e3a436", celeste: "#9fcde8", fucsia: "#c01c62" };
  let color = "rosa", eligioColor = false;
  const alCambiar = [];
  function pintar(c, porPersona) {
    color = c;
    raiz.dataset.color = c;
    $('meta[name="theme-color"]').content = CAMPO[c];
    $$('.monos input').forEach((i) => { i.checked = i.value === c; });
    $("#nombre-color").textContent = c;
    $$("#f-color [data-c]").forEach((i) => { if (i.dataset.c === c) i.loading = "eager"; i.classList.toggle("on", i.dataset.c === c); });
    $$("#pies [data-c]").forEach((i) => i.classList.toggle("on", i.dataset.c === c));
    if (porPersona) { eligioColor = true; $("#f-color-sel").value = c; armar(); }
    alCambiar.forEach((f) => f(c));
  }
  $$(".monos input").forEach((i) => i.addEventListener("change", () => pintar(i.value, true)));
  $("#cambia").addEventListener("click", () => pintar(COLORES[(COLORES.indexOf(color) + 1) % COLORES.length], true));

  /* ---------- Invitados: un solo número para toda la página ---------- */
  const lugares = $$(".lugar").map((el) => ({ el, nombre: el.dataset.nombre, min: +el.dataset.min || null, max: +el.dataset.max || null }));
  const entran = (n) => lugares.filter((p) => p.min && n >= p.min && n <= p.max);
  const lista = (xs) => (xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " y " + xs[xs.length - 1]);
  const fraseSalon = (n) => {
    if (n > 100) return "Para más de 100 consultá con el salón, que te dice si se puede.";
    if (n > 50) return "Les queda el Manzano I, en planta baja.";
    if (n === 50) return "Con 50 entran en cualquiera de los dos.";
    if (n >= 30) return "Les queda el Manzano II, en el primer piso.";
    return "El pack más chico es para 30. Consultá si se puede con menos.";
  };
  const rango = $("#rango"), num = $("#num"), res = $("#res"), verPacks = $("#ver-packs"), otroPiso = $("#otro-piso");
  const somos = $("#somos-n"), somosTxt = $("#somos-txt");
  let elegido = null, n = 70, piso = "pb";
  const alContar = [];

  function pintarCasa() {
    rango.value = n;
    rango.setAttribute("aria-valuetext", `${n} invitados. ${fraseSalon(n)}`);
    num.textContent = n;
    res.textContent = fraseSalon(n);
    const c = entran(n).length;
    verPacks.textContent = c > 1 ? `Ver los ${c} packs para ${n}` : c === 1 ? `Ver el pack para ${n}` : "Ver todos los packs";
    otroPiso.hidden = n !== 50;
    otroPiso.textContent = piso === "pb" ? "Ver el primer piso" : "Ver la planta baja";
    alContar.forEach((f) => f());
  }
  function pintarPacks() {
    const si = elegido ? entran(elegido) : [];
    lugares.forEach((p) => p.el.classList.toggle("fuera", !!elegido && !!p.min && !si.includes(p)));
    if (!elegido) somosTxt.textContent = "Escribí cuántos son y se levantan los platos que no van.";
    else if (!si.length) somosTxt.textContent = `Para ${elegido} no hay un pack publicado. Consultalo por WhatsApp.`;
    else somosTxt.textContent = `Les ${si.length > 1 ? "van" : "va"} ${lista(si.map((p) => p.nombre))}`.replace(/\.?$/, ".") + " Las despedidas se consultan aparte.";
    if (si.length && !si.some((p) => p.el.getAttribute("aria-pressed") === "true")) servir(si[0].el);
  }
  function elegir(v, origen) {
    elegido = v > 0 ? Math.min(300, Math.round(v)) : null;
    if (elegido) { n = elegido; piso = n < 50 ? "1" : n > 50 ? "pb" : piso; pintarCasa(); }
    if (origen !== somos) somos.value = elegido || "";
    if (origen !== fInv) fInv.value = elegido || "";
    pintarPacks();
    armar();
  }
  rango.addEventListener("input", () => elegir(+rango.value, rango));
  verPacks.addEventListener("click", () => elegir(n));
  somos.addEventListener("input", () => elegir(parseInt(somos.value, 10), somos));
  $$("[data-suma]").forEach((b) => b.addEventListener("click", () => elegir(clamp(n + +b.dataset.suma, 10, 300))));
  otroPiso.addEventListener("click", () => { piso = piso === "pb" ? "1" : "pb"; pintarCasa(); });

  /* ---------- Packs: tocar un plato muestra su menú ---------- */
  function servir(boton) {
    lugares.forEach((p) => p.el.setAttribute("aria-pressed", String(p.el === boton)));
    $$(".hoja").forEach((h) => h.toggleAttribute("data-oculta", h.dataset.pack !== boton.dataset.pack));
  }
  lugares.forEach((p) => p.el.addEventListener("click", () => {
    servir(p.el);
    const c = $("#carta").getBoundingClientRect();
    if (c.top > innerHeight * 0.72) scrollBy({ top: c.top - innerHeight * 0.35, behavior: menos.matches ? "auto" : "smooth" });
  }));

  /* ---------- La escena ---------- */
  (function escena() {
    const zona = $("#salones"), fijo = $("#fijo"), lienzo = $("#salon"), suelo = $("#suelo");
    const x = lienzo.getContext("2d");
    if (!x) return;
    const h1 = $("#pintado"), pintura = d.createElement("div");
    pintura.className = "pintura"; h1.before(pintura); pintura.append(h1);
    const rotulos = Object.fromEntries($$(".rotulo").map((r) => [r.dataset.piso, r]));
    const chico = Math.min(innerWidth, innerHeight) < 600;

    // medidas en metros; las piezas se renderizaron con estos encuadres
    const MESA = { w: 2.56, ox: 0.17, oy: 0.2 }, SILLA = { w: 1.3, ox: 0.1, oy: 0.12 }, LEJOS = 1.15;
    const GIRO = Math.PI / 10;
    const ANG = [90, 126, 162, 198, 234, 270, 306, 342, 18, 54];
    const cargar = (src) => new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = no; i.src = src; });
    const hoja = (w) => { const c = d.createElement("canvas"); c.width = c.height = w; return c; };
    // copias cada vez más chicas, para que de lejos se vea nítido y sea liviano
    const escalar = (img, w0) => { const out = []; for (let w = w0; w >= 60; w = Math.round(w / 2)) { const c = hoja(w); const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(out.length ? out[out.length - 1] : img, 0, 0, w, w); out.push(c); } return out; };
    const cual = (niveles, px) => { let r = niveles[0]; for (const c of niveles) if (c.width >= px * 0.95) r = c; return r; };

    let mesaN = null, sillas = null, mascaras = null, tono = null, tonoAntes = null, tMezcla = 1;
    function tenir(c) {
      const w = chico ? 520 : 760;
      return sillas.map((img, i) => {
        const base = hoja(w), g = base.getContext("2d"), m = hoja(w), h = m.getContext("2d");
        g.imageSmoothingQuality = h.imageSmoothingQuality = "high";
        g.drawImage(img, 0, 0, w, w);
        h.drawImage(mascaras[i], 0, 0, w, w); h.globalCompositeOperation = "source-in"; h.fillStyle = MONO[c]; h.fillRect(0, 0, w, w);
        g.globalCompositeOperation = "multiply"; g.drawImage(m, 0, 0);
        return escalar(base, w);
      });
    }

    /* los dos salones: planta baja con 10 mesas, primer piso con 5 */
    let W = 0, H = 0, D = 1, salas = {}, protagonista = null, vertical = false, camHero = null;
    const estado = new Map(); // lo que ya está apoyado en el piso, de 0 a 1
    function armarSalas() {
      const P = 3.3;
      const pb = vertical ? [[0, 0], [1, 0], [2, 0], [0.5, 0.92], [1.5, 0.92], [0, 1.84], [1, 1.84], [2, 1.84], [0.5, 2.76], [1.5, 2.76]] : [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0, 1], [1, 1], [2, 1], [3, 1], [4, 1]];
      const uno = vertical ? [[0, 0], [1, 0], [0.5, 0.92], [0, 1.84], [1, 1.84]] : [[0, 0], [1.25, 0], [2.5, 0], [0.625, 1], [1.875, 1]];
      const orden = vertical ? [2, 4, 6, 1, 3, 5, 7, 8, 0, 9] : [8, 7, 3, 2, 6, 1, 9, 4, 5, 0];
      const sala = (cols, id, lugaresOrden) => {
        const mx = Math.max(...cols.map((c) => c[0])), my = Math.max(...cols.map((c) => c[1]));
        const w = mx * P + 4.3, h = my * P + 4.3;
        return { id, w, h, x: 0, y: 0, mesas: lugaresOrden.map((k) => ({ x: 2.05 + cols[k][0] * P, y: 2.05 + cols[k][1] * P })) };
      };
      const a = sala(pb, "pb", orden), b = sala(uno, "1", vertical ? [2, 0, 4, 1, 3] : [1, 4, 3, 0, 2]);
      b.x = (a.w - b.w) / 2; b.y = -(b.h + 3.4);
      [a, b].forEach((s) => s.mesas.forEach((m, i) => { m.x += s.x; m.y += s.y; m.id = s.id + i; }));
      salas = { pb: a, 1: b };
      protagonista = a.mesas[0];
    }
    function medir() {
      W = fijo.clientWidth; H = fijo.clientHeight; D = Math.min(devicePixelRatio || 1, 2);
      const v = innerWidth <= 820 || innerWidth <= innerHeight;
      if (v !== vertical || !protagonista) { vertical = v; armarSalas(); }
      lienzo.width = Math.round(W * D); lienzo.height = Math.round(H * D);
      // al arrancar la cámara está girada 18°, para que las sillas caigan entre las palabras del título
      const libre = h1.offsetTop - 68; // en celular la mesa ocupa lo que queda arriba del título
      const s = vertical ? Math.min(W * 0.33, libre / 2.08) : Math.min(H * 0.47, W * 0.3);
      const sx = vertical ? W * 0.62 : W * (H < 560 ? 0.9 : 0.825), sy = vertical ? 68 + s * 0.5 : H * 0.64;
      const ux = (sx - W / 2) / s, uy = (sy - H / 2) / s, c = Math.cos(GIRO), e = Math.sin(GIRO);
      camHero = { s, x: protagonista.x - (ux * c + uy * e), y: protagonista.y - (uy * c - ux * e) };
    }
    function camPlano() {
      const r = salas[piso], alto = $("#armar").offsetHeight, aviso = $(".aviso"), bajo = H < 560;
      const visible = aviso.offsetHeight ? aviso.getBoundingClientRect().bottom - fijo.getBoundingClientRect().top : H - 8;
      const arriba = 68 + (vertical ? 46 : 58), abajo = visible - alto - (vertical ? 52 : bajo ? 26 : 84), m = parseFloat(getComputedStyle(h1).left) || 20;
      const s = Math.max(6, Math.min((W - 2 * m) / r.w, (abajo - arriba) / r.h));
      return { s, x: r.x + r.w / 2, y: r.y + r.h / 2 - ((arriba + abajo) / 2 - H / 2) / s };
    }
    const entre = (a, b, f) => {
      const s = Math.exp(mezcla(Math.log(a.s), Math.log(b.s), f));
      const w = Math.abs(a.s - b.s) < 1e-6 ? f : (1 / s - 1 / a.s) / (1 / b.s - 1 / a.s);
      return { s, x: mezcla(a.x, b.x, w), y: mezcla(a.y, b.y, w) };
    };

    let avance = 0, objetivo = 0, plano = null, pedido = 0, antes = 0, t0 = 0;
    function leer() {
      const r = zona.getBoundingClientRect(), largo = r.height - H;
      objetivo = largo > 0 ? clamp(-r.top / largo / 0.66) : 0;
      if (menos.matches) objetivo = objetivo > 0.5 ? 1 : 0;
    }
    // qué sillas hay en cada mesa para n invitados, repartidas parejo
    function reparto(id) {
      const cant = clamp(n, 0, id === "pb" ? 100 : 50), mesas = Math.ceil(cant / 10), out = [];
      const activa = id === piso;
      salas[id].mesas.forEach((m, i) => {
        const c = activa && i < mesas ? Math.floor(cant / mesas) + (i < cant % mesas ? 1 : 0) : 0;
        const puestas = new Set(); for (let k = 0; k < c; k++) puestas.add(Math.round((k * 10) / c) % 10);
        out.push({ m, puesta: c > 0, puestas });
      });
      return out;
    }
    const llega = (k, meta, dt, demora) => {
      let e = estado.get(k); if (!e) { e = { v: 0, d: -1 }; estado.set(k, e); }
      if (!meta && !e.v) { e.d = -1; return 0; }
      if (meta > e.v && e.d < 0) e.d = menos.matches ? 0 : demora;
      if (meta && e.d > 0) { e.d = Math.max(0, e.d - dt); vivo = true; return e.v; }
      if (e.v !== meta) { e.v = menos.matches ? meta : meta > e.v ? Math.min(1, e.v + dt / 420) : Math.max(0, e.v - dt / 240); vivo = true; }
      return e.v;
    };
    let vivo = false;
    const rebote = (v) => 1 + 0.34 * Math.pow(1 - v, 2);

    let tx = 0, ty = 0;
    function sprite(img, px, cx, cy, w, k) { const l = w * px * k; x.drawImage(img, cx * px + tx - l / 2, cy * px + ty - l / 2, l, l); }
    function dibujar(dt) {
      vivo = false;
      const meta = camPlano();
      if (!plano || menos.matches) plano = meta;
      else { const f = 1 - Math.exp(-dt / 190); const q = entre(plano, meta, f); if (Math.abs(meta.x - plano.x) + Math.abs(meta.y - plano.y) + Math.abs(meta.s - plano.s) > 0.02) { plano = q; vivo = true; } else plano = meta; }
      const f = suave(avance), cam = entre(camHero, plano, f), px = cam.s * D;
      const giro = GIRO * (1 - suave(clamp(avance / 0.62))), co = Math.cos(giro), se = Math.sin(giro);
      tx = -cam.x * px; ty = -cam.y * px; // el origen del lienzo es el centro de la pantalla
      const enPantalla = (mx, my) => { const a = (mx - cam.x) * cam.s, b = (my - cam.y) * cam.s; return [a * co - b * se + W / 2, a * se + b * co + H / 2]; };

      // letras pintadas en el piso: se mueven con la cámara
      const k = cam.s / camHero.s;
      const [hx, hy] = enPantalla(camHero.x, camHero.y);
      pintura.style.transform = `translate(${hx}px,${hy}px) rotate(${giro - GIRO}rad) scale(${k}) translate(${-W / 2}px,${-H / 2}px)`;
      pintura.style.opacity = clamp(1 - (avance - 0.22) / 0.25);
      const muros = clamp((avance - 0.45) / 0.4);
      for (const id in salas) {
        const s = salas[id], r = rotulos[id];
        r.style.opacity = id === piso ? muros : 0;
        let [rx, ry] = enPantalla(s.x, s.y);
        if (vertical) rx = Math.min(rx, W * 0.05 + 6);
        r.style.transform = `translate(${rx}px,${ry}px) rotate(${giro}rad) translateY(calc(-100% - ${vertical ? 12 : 16}px))`;
      }

      x.setTransform(1, 0, 0, 1, 0, 0);
      x.clearRect(0, 0, lienzo.width, lienzo.height);
      if (!mesaN) return;
      x.setTransform(co, se, -se, co, lienzo.width / 2, lienzo.height / 2);
      if (muros > 0) for (const id in salas) { const v = llega("sala" + id, id === piso ? 1 : 0, dt, 0); if (v) sala(salas[id], px, muros * v); }
      if (tMezcla < 1) { tMezcla = Math.min(1, tMezcla + dt / 600); vivo = true; }

      const pMesa = MESA.w * px, pSilla = SILLA.w * px, mesaImg = cual(mesaN, pMesa);
      for (const id in salas) for (const [i, { m, puesta, puestas }] of reparto(id).entries()) {
        const heroe = m === protagonista;
        const seVe = heroe || avance > 0.16 + 0.03 * i;
        const vm = llega(m.id, puesta && seVe ? 1 : 0, dt, heroe ? 1 : 1 + 45 * i);
        const [cx, cy] = enPantalla(m.x, m.y), lejos = 2.4 * cam.s;
        const fueraDeCuadro = cx < -lejos || cy < -lejos || cx > W + lejos || cy > H + lejos;
        const ord = [];
        for (let q = 0; q < 10; q++) {
          const va = llega(m.id + "s" + q, (heroe && avance < 0.16 ? true : puestas.has(q)) && puesta && seVe ? 1 : 0, dt, 60 + 55 * q);
          if (va > 0) { const a = (q * Math.PI) / 5, l = LEJOS + 0.5 * (1 - va) * (1 - va); ord.push({ q, va, x: m.x + l * Math.cos(a), y: m.y - l * Math.sin(a) }); }
        }
        if (fueraDeCuadro) continue;
        ord.sort((a, b) => a.x + a.y - b.x - b.y);
        for (const o of ord) {
          const kk = rebote(o.va);
          x.globalAlpha = o.va;
          if (tMezcla < 1 && tonoAntes) sprite(cual(tonoAntes[o.q], pSilla), px, o.x + SILLA.ox, o.y + SILLA.oy, SILLA.w, kk);
          x.globalAlpha = o.va * tMezcla;
          sprite(cual(tono[o.q], pSilla), px, o.x + SILLA.ox, o.y + SILLA.oy, SILLA.w, kk);
        }
        if (vm > 0) { x.globalAlpha = vm; sprite(mesaImg, px, m.x + MESA.ox, m.y + MESA.oy, MESA.w, rebote(vm)); }
        x.globalAlpha = 1;
      }
    }
    // paredes vistas desde arriba, con su sombra hacia adentro
    function sala(s, px, a) {
      const X = s.x * px + tx, Y = s.y * px + ty, w = s.w * px, h = s.h * px, g = 0.2 * px, sx = 0.34 * px, sy = 0.4 * px;
      x.save(); x.globalAlpha = a;
      x.fillStyle = "rgb(48 8 26 / .07)"; x.fillRect(X, Y, w, h);
      x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip();
      x.fillStyle = "rgb(48 8 26 / .3)"; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + w, Y); x.lineTo(X + w, Y + sy); x.lineTo(X + sx, Y + sy); x.lineTo(X + sx, Y + h); x.lineTo(X, Y + h); x.closePath(); x.fill(); x.restore();
      x.fillStyle = "rgb(48 8 26 / .3)"; x.beginPath(); x.moveTo(X + w + g, Y - g); x.lineTo(X + w + g + sx, Y - g + sy); x.lineTo(X + w + g + sx, Y + h + g + sy); x.lineTo(X - g + sx, Y + h + g + sy); x.lineTo(X - g, Y + h + g); x.lineTo(X + w + g, Y + h + g); x.closePath(); x.fill();
      x.strokeStyle = "#f7f4f1"; x.lineWidth = g; x.strokeRect(X - g / 2, Y - g / 2, w + g, h + g);
      x.restore();
    }

    function cuadro(t) {
      pedido = 0;
      const dt = Math.min(50, antes ? t - antes : 16); antes = t;
      avance = menos.matches || Math.abs(objetivo - avance) > 0.98 ? objetivo : avance + (objetivo - avance) * (1 - Math.exp(-dt / 120));
      if (Math.abs(objetivo - avance) < 0.0008) avance = objetivo;
      fijo.classList.toggle("saliendo", avance > 0.05);
      fijo.classList.toggle("en-plano", avance > 0.82);
      $("#intro").inert = avance > 0.05; $("#armar").inert = avance <= 0.82;
      dibujar(dt);
      if (avance !== objetivo || vivo) pedir(); else antes = 0;
    }
    function pedir() { if (!pedido) pedido = requestAnimationFrame(cuadro); }

    medir(); leer(); avance = objetivo; pedir();
    addEventListener("scroll", () => { const r = zona.getBoundingClientRect(); if (r.bottom > -200) { leer(); pedir(); } }, { passive: true });
    let aw = innerWidth, ah = H;
    addEventListener("resize", () => { if (innerWidth === aw && fijo.clientHeight === ah) return; aw = innerWidth; ah = fijo.clientHeight; medir(); leer(); plano = null; pedir(); });
    d.fonts?.ready.then(() => { medir(); pedir(); });
    alContar.push(pedir);
    alCambiar.push((c) => { if (!sillas) return; tonoAntes = tono; tono = tenir(c); tMezcla = menos.matches ? 1 : 0; pedir(); });

    const R = "img/3d/";
    Promise.all([cargar(R + "mesa.webp"), ...ANG.map((a) => cargar(`${R}silla-${a}.webp`)), ...ANG.map((a) => cargar(`${R}masc-${a}.webp`))]).then((im) => {
      sillas = im.slice(1, 11); mascaras = im.slice(11);
      tono = tenir(color);
      mesaN = escalar(im[0], chico ? Math.min(1500, im[0].width) : im[0].width);
      raiz.classList.add("puesta");
      pedir();
    }).catch(() => { /* sin las imágenes quedan el título, los datos y los controles */ });
  })();

  /* ---------- Consulta ---------- */
  const campo = (id) => ($("#" + id)?.value || "").trim();
  const hoy = new Date();
  const iso = (f) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, "0")}-${String(f.getDate()).padStart(2, "0")}`;
  $("#f-fecha").min = iso(hoy);
  const leerFecha = (v) => {
    const [a, m, dd] = v.split("-").map(Number);
    return a ? new Date(a, m - 1, dd).toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", "") : "";
  };
  const fInv = $("#f-invitados");
  let texto = "";
  function armar() {
    const nombre = campo("f-nombre"), ev = campo("f-evento"), f = campo("f-fecha"), inv = parseInt(campo("f-invitados"), 10);
    const pack = campo("f-pack"), mo = campo("f-color-sel"), extra = campo("f-extra");
    let t = `Hola${nombre ? `, soy ${nombre}` : ""}. Quiero consultar una fecha en Mi Manzano`;
    if (ev) t += ` para ${ev}`;
    if (f) t += ` el ${leerFecha(f)}`;
    if (inv > 0) t += `, con ${inv} invitados`;
    t += ".";
    if (pack) t += ` Me interesa el pack ${pack}`.replace(/\.?$/, ".");
    if (mo) t += ` Moños: ${mo}.`;
    if (extra) t += `\n${extra}`;
    texto = t;
    $("#wa-form").href = wa(texto);
    $("#f-aviso").textContent = inv > 0 ? fraseSalon(inv) : "";
  }
  const form = $("#form");
  form.addEventListener("input", (e) => {
    if (e.target === fInv) elegir(parseInt(fInv.value, 10), fInv);
    else if (e.target.id === "f-color-sel" && COLORES.includes(e.target.value)) pintar(e.target.value, true);
    else armar();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  $$("[data-elegir-pack]").forEach((a) => a.addEventListener("click", () => { $("#f-pack").value = a.dataset.elegirPack; armar(); }));
  $("#copiar").addEventListener("click", async (e) => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(texto); b.textContent = "Copiado"; }
    catch { b.textContent = "No se pudo copiar"; }
    setTimeout(() => { b.textContent = "Copiar el texto"; }, 2000);
  });
  armar();
  pintarCasa();

  /* ---------- Visita: martes a viernes, sin feriados fijos ---------- */
  const FERIADOS = ["01-01", "03-24", "04-02", "05-01", "05-25", "06-20", "07-09", "12-08", "12-24", "12-25", "12-31"];
  let dia = null, franja = null;
  const visita = () => { $("#wa-visita").href = wa(`Hola, quiero agendar una visita a los salones de Mi Manzano${dia ? ` el ${dia}` : ""}${franja ? `, ${franja}` : ""}. ¿Me confirman el horario?`); };
  const unoSolo = (bs, alElegir) => bs.forEach((b) => b.addEventListener("click", () => {
    const ya = b.getAttribute("aria-pressed") === "true";
    bs.forEach((o) => o.setAttribute("aria-pressed", String(o === b && !ya)));
    alElegir(ya ? null : b);
    visita();
  }));
  const dias = [], f = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);
  while (dias.length < 8) {
    if (f.getDay() >= 2 && f.getDay() <= 5 && !FERIADOS.includes(iso(f).slice(5))) {
      const b = d.createElement("button"), s = d.createElement("small"), num_ = d.createElement("b");
      b.type = "button"; b.className = "dia"; b.setAttribute("aria-pressed", "false");
      b.dataset.dia = f.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
      b.setAttribute("aria-label", b.dataset.dia);
      s.textContent = f.toLocaleDateString("es-AR", { weekday: "short" }).replace(".", "");
      num_.textContent = `${f.getDate()}/${f.getMonth() + 1}`;
      b.append(s, num_); dias.push(b);
    }
    f.setDate(f.getDate() + 1);
  }
  $("#dias").append(...dias);
  unoSolo(dias, (b) => { dia = b ? b.dataset.dia : null; });
  unoSolo($$(".franja"), (b) => { franja = b ? b.dataset.franja : null; });
})();
