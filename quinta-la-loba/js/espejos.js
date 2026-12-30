/* Quinta La Loba · motor de espejos. WebGL2 sin librerías.
   Unos 5000 espejitos que pasan de una forma a otra según la sección que se está mirando. */
(() => {
  "use strict";
  const d = document, raiz = d.documentElement;
  const lienzo = d.getElementById("espejos");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mezcla = (a, b, t) => a + (b - a) * t;
  const secciones = [...d.querySelectorAll("[data-forma]")];

  /* ---------- colores de la página: día, fuego, noche y amanecer ---------- */
  const LUZ = {
    dia: { fondo: [203, 231, 74], tinta: "#10301a", reflejo: [1, 0, 0], motas: [1, 1, 1, .55] },
    fuego: { fondo: [255, 122, 61], tinta: "#3b0716", reflejo: [0, 1, 0], motas: [1, .93, .6, .5] },
    noche: { fondo: [48, 18, 140], tinta: "#ffffff", reflejo: [0, 0, 1], motas: [.86, .72, 1, .55] },
    alba: { fondo: [255, 196, 206], tinta: "#3a0b3f", reflejo: [.45, .55, 0], motas: [1, 1, 1, .7] },
  };
  let luz = null;
  function pintar(a, b, t) {
    const A = LUZ[a], B = LUZ[b], f = A.fondo.map((v, i) => Math.round(mezcla(v, B.fondo[i], t)));
    luz = { fondo: f, reflejo: A.reflejo.map((v, i) => mezcla(v, B.reflejo[i], t)), motas: A.motas.map((v, i) => mezcla(v, B.motas[i], t)) };
    const css = `rgb(${f})`;
    if (raiz.style.getPropertyValue("--fondo") !== css) raiz.style.setProperty("--fondo", css);
    const c = t < .5 ? a : b;
    if (raiz.dataset.luz !== c) { raiz.dataset.luz = c; raiz.style.setProperty("--tinta", LUZ[c].tinta); d.querySelector('meta[name="theme-color"]').content = css; }
  }

  /* ---------- dónde estamos: entre qué dos formas y cuánto ---------- */
  function lugar() {
    const alto = innerHeight;
    let i = 0, t = 0;
    for (let k = 1; k < secciones.length; k++) {
      const y = secciones[k].getBoundingClientRect().top, p = clamp((alto * .92 - y) / (alto * .72));
      if (p > 0) { i = k - 1; t = p; }
    }
    if (t >= 1) { i++; t = 0; }
    return [i, t];
  }

  const gl = lienzo.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (!gl || !window.LOBA) {
    raiz.classList.add("sin-gl");
    const f = () => { const [i, t] = lugar(); pintar(secciones[i].dataset.luz, secciones[Math.min(i + 1, secciones.length - 1)].dataset.luz, t); };
    addEventListener("scroll", f, { passive: true }); f();
    window.espejos = { nombre() {} };
    return;
  }

  /* ---------- formas: 12 números por espejo ---------- */
  const crudo = Uint8Array.from(atob(window.LOBA), (c) => c.charCodeAt(0));
  const ent = new Int16Array(crudo.buffer), N = ent.length / 12, C = 12;
  const azar = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  const rnd = Float32Array.from({ length: N * 4 }, azar);
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const uni = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
  // ordena de izquierda a derecha con algo de azar, para que los espejos viajen sin cruzar toda la pantalla
  function cerrar(filas) {
    if (filas.length > N) { const q = filas.length / N; filas = Array.from({ length: N }, (_, i) => filas[Math.floor(i * q)]); }
    const n = filas.length;
    while (filas.length < N) { const f = filas[Math.floor(azar() * n)].slice(); f[9] = f[10] = 0; filas.push(f); }
    filas.forEach((f) => { f.k = f[0] + azar() * .7; }); filas.sort((a, b) => a.k - b.k);
    const o = new Float32Array(N * C); filas.forEach((f, i) => o.set(f, i * C)); return o;
  }
  const loba = () => {
    const o = new Float32Array(N * C);
    for (let i = 0; i < N; i++) for (let j = 0; j < C; j++) o[i * C + j] = ent[i * C + j] / (j < 3 ? 18000 : j < 9 ? 32000 : j < 11 ? 100000 : 1);
    return o;
  };
  const agua = () => {
    const f = [], nx = 104, nz = Math.floor(N / nx), dx = .1;
    for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) f.push([(x - nx / 2 + .5) * dx, 0, 2.6 - z * dx * 1.25, 0, 1, 0, 1, 0, 0, dx, dx * 1.25, 20]);
    return cerrar(f);
  };
  // esfera de espejos en filas, como las de verdad
  function bola(f, r, filas, tipo, cx = 0, cy = 0, cz = 0) {
    const h = Math.PI / filas;
    for (let i = 0; i < filas; i++) {
      const la = -Math.PI / 2 + (i + .5) * h, m = Math.max(3, Math.round((2 * Math.PI * Math.cos(la)) / h));
      for (let j = 0; j < m; j++) { const lo = (j / m) * 2 * Math.PI, n = [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)]; f.push([cx + n[0] * r, cy + n[1] * r, cz + n[2] * r, ...n, Math.cos(lo), 0, -Math.sin(lo), (2 * Math.PI * Math.cos(la) * r) / m, h * r, tipo]); }
    }
  }
  const esferas = () => { const f = []; for (let k = 0; k < 8; k++) { bola(f, 1, 20, 10 + k); f.push([0, 6.1, 0, 0, 0, 1, 1, 0, 0, .035, 10, 10 + k]); } return cerrar(f); };
  const guirnalda = (ancho) => {
    const f = [], hilos = ancho < 3 ? 4 : 6;
    for (let h = 0; h < hilos; h++) {
      const c = ancho < 3 ? 9 : 17, y0 = 1.72 - h * .13, comba = .34 + (h % 3) * .2, z = -.4 - h * .5;
      for (let k = 0; k <= c; k++) { const u = k / c * 2 - 1; bola(f, .045 + (k % 3) * .012, 6, 3, u * (ancho * .62 + h * .35), y0 - comba * (1 - u * u), z); }
    }
    return cerrar(f);
  };
  const copa = () => {
    const f = [], P = [[.02, 1.18], [.95, 1.2], [1, 1.18], [.09, .12], [.05, .05], [.05, -.95], [.12, -1.04], [.62, -1.12], [.64, -1.16], [.02, -1.17]], paso = .056;
    for (let s = 1; s < P.length; s++) {
      const [r0, y0] = P[s - 1], [r1, y1] = P[s], L = Math.hypot(r1 - r0, y1 - y0), m = Math.max(1, Math.round(L / paso)), nn = [-(y1 - y0) / L, (r1 - r0) / L].map((v) => v);
      for (let i = 0; i < m; i++) {
        const t = (i + .5) / m, r = mezcla(r0, r1, t), y = mezcla(y0, y1, t), q = Math.max(5, Math.round((2 * Math.PI * r) / paso));
        for (let j = 0; j < q; j++) { const a = (j / q) * 2 * Math.PI, sn = Math.sin(a), cs = Math.cos(a); f.push([r * sn, y, r * cs, nn[0] * sn * (s === 1 ? 1 : 1), s === 1 ? 1 : nn[1], nn[0] * cs, cs, 0, -sn, (2 * Math.PI * r) / q, L / m, s === 1 ? 4 : 0]); }
      }
    }
    return cerrar(f);
  };
  // cualquier palabra escrita con espejos
  function palabra(txt, ancho) {
    const c = d.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }), fuente = (px) => `900 ${px}px ${getComputedStyle(raiz).getPropertyValue("--tit")}`;
    let ren = [txt]; g.font = fuente(100);
    const partes = txt.split(/\s+/);
    if (partes.length > 1 && (ancho < 3 || txt.length > 13)) { let mejor = 1e9; for (let i = 1; i < partes.length; i++) { const a = partes.slice(0, i).join(" "), b = partes.slice(i).join(" "), w = Math.max(g.measureText(a).width, g.measureText(b).width); if (w < mejor) { mejor = w; ren = [a, b]; } } }
    const w = Math.max(...ren.map((r) => g.measureText(r).width)), esc = Math.min(ancho / w, 2.1 / (ren.length * 92)); // metros por píxel
    const W = Math.ceil(w) + 8, H = ren.length * 92 + 40;
    let q = 5, f;
    c.width = W; c.height = H; g.font = fuente(100); g.textAlign = "center"; g.textBaseline = "middle";
    ren.forEach((r, i) => g.fillText(r, W / 2, 20 + 46 + i * 92));
    const px = g.getImageData(0, 0, W, H).data, area = px.reduce((s, v, i) => s + (i % 4 === 3 && v > 127), 0);
    q = Math.max(1.6, Math.sqrt(area / (N * .93)));
    f = [];
    for (let y = q / 2; y < H; y += q) for (let x = q / 2; x < W; x += q) if (px[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 120) {
      const n = uni([(azar() - .5) * .5 + (x / W - .5) * .7, (azar() - .5) * .5 + (.5 - y / H) * .5, 1]), t = uni(cruz([0, 1, 0], n));
      f.push([(x - W / 2) * esc, (H / 2 - y) * esc, 0, ...n, ...t, q * esc, q * esc, 5]);
    }
    return f.length ? cerrar(f) : null;
  }

  /* ---------- sombreadores ---------- */
  const comun = `#version 300 es
  precision highp float;
  uniform mat4 P; uniform float t, hora, ancho; uniform vec3 pa, pb; uniform vec4 ga, gb; uniform vec4 bolas[8]; uniform vec3 L1, L2;
  layout(location=0) in vec3 p0; layout(location=1) in vec3 n0; layout(location=2) in vec3 t0; layout(location=3) in vec3 s0;
  layout(location=4) in vec3 p1; layout(location=5) in vec3 n1; layout(location=6) in vec3 t1; layout(location=7) in vec3 s1;
  layout(location=8) in vec4 az;
  mat3 giro(float y, float x){ float a=cos(y),b=sin(y),c=cos(x),e=sin(x); return mat3(a,0.,-b, 0.,1.,0., b,0.,a)*mat3(1.,0.,0., 0.,c,e, 0.,-e,c); }
  void forma(inout vec3 p, inout vec3 n, inout vec3 u, inout vec2 s, float tipo, vec3 lug, vec4 g){
    if(tipo>19.5){ // agua
      float a=p.x*1.7+hora*.9, b=p.z*2.1-hora*1.1, c=(p.x+p.z)*3.3+hora*1.6;
      p.y+=.07*sin(a)+.06*sin(b)+.028*sin(c);
      n=normalize(vec3(-(.119*cos(a)+.09*cos(c)),1.,-(.126*cos(b)+.09*cos(c)))); u=normalize(cross(vec3(0,0,1),n)*-1.);
      p+=lug; return;
    }
    if(tipo>9.5){ // una de las 8 esferas, girando sobre su eje
      vec4 b=bolas[int(tipo-9.5)]; bool hilo=abs(p.y)>1.5; mat3 G=giro(hilo?0.:hora*.35+b.x*2.,0.);
      p=G*p*b.w; n=G*n; u=G*u; s*=b.w; if(hilo){ s.x=.012; }
      p+=b.xyz+lug; return;
    }
    mat3 G=giro(g.x,g.y); p=G*p*g.z+lug; n=G*n; u=G*u; s*=g.z;
  }
  out vec3 vN, vP; out vec2 vQ; out float vT, vB; out vec4 vAz;
  void armar(out vec3 p, out vec3 n, out vec3 u, out vec2 s){
    vec3 a=p0,na=n0,ua=t0,b=p1,nb=n1,ub=t1; vec2 sa=s0.xy,sb=s1.xy;
    forma(a,na,ua,sa,s0.z,pa,ga); forma(b,nb,ub,sb,s1.z,pb,gb);
    float k=smoothstep(az.x*.45,az.x*.45+.55,t), v=sin(k*3.14159);
    p=mix(a,b,k)+v*vec3((az.y-.5)*1.6*ancho,(az.z-.5)*1.7+.25*sin(az.w*20.+hora),(az.w-.35)*2.2);
    n=mix(na,nb,k)+v*vec3(sin(az.y*30.+hora*2.+k*9.),cos(az.z*30.+k*11.),.6)*1.4; n=normalize(n);
    u=mix(ua,ub,k); u=normalize(u-n*dot(u,n)+vec3(1e-4,2e-4,0.)); s=mix(sa,sb,k)*(1.+v*.35);
    n=normalize(n+(az.yzw-.5)*.11); vT=k<.5?s0.z:s1.z; vB=v;
  }`;
  const VS = comun + `
  void main(){ vec3 p,n,u; vec2 s; armar(p,n,u,s); vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)-.5; vec3 w=cross(n,u);
    vec3 c=p+(u*q.x*s.x+w*q.y*s.y)*.955; vN=n; vP=c; vQ=q; vAz=az; gl_Position=P*vec4(c,1.); }`;
  const FS = `#version 300 es
  precision highp float;
  uniform sampler2D dia,fuego,noche; uniform vec3 mez, L1, L2, fondo; uniform float hora, ancho;
  in vec3 vN,vP; in vec2 vQ; in float vT,vB; in vec4 vAz; out vec4 o;
  vec3 cielo(vec3 r){ vec2 u=vec2(.5+atan(r.x,abs(r.z)+.35)*.42,.5-asin(clamp(r.y,-1.,1.))*.33);
    vec3 c=texture(dia,u).rgb*mez.x+texture(fuego,u).rgb*mez.y+texture(noche,u).rgb*mez.z; return c*c*1.45; }
  void main(){
    vec3 v=normalize(vP-vec3(0,0,6.)), n=normalize(vN); float atras=dot(v,n)>0.?1.:0.; if(atras>.5) n=-n;
    n=normalize(n+vec3(vQ*.10,0.)); vec3 r=reflect(v,n);
    vec3 c=cielo(r); float f=pow(1.-max(dot(-v,n),0.),3.);
    c=mix(c,fondo*fondo*1.1,.10+.28*f); c+=pow(max(dot(r,L1),0.),70.)*1.5+pow(max(dot(r,L2),0.),70.)*vec3(1.1,.95,1.3);
    c*=.86+.26*vAz.y; vec2 b=smoothstep(vec2(.5),vec2(.42),abs(vQ)); c*=mix(.55,1.,b.x*b.y);
    if(atras>.5) c*=.34;
    if(vT>.5&&vT<1.5) c=mix(vec3(1.,.55,.05),vec3(1.,.9,.45),vAz.z)*(1.15+.3*sin(hora*2.+vAz.w*6.));
    else if(vT>1.5&&vT<2.5) c=c*.13+pow(max(dot(r,L1),0.),20.)*.5;
    else if(vT>2.5&&vT<3.5) c=c*.5+vec3(1.,.72,.3)*(.55+.45*sin(hora*1.7+floor(vP.x*3.)*2.));
    else if(vT>3.5&&vT<4.5) c=c*.55+vec3(1.,.1,.5)*.5;
    o=vec4(sqrt(max(c,0.)),1.);
  }`;
  // destellos: una estrella sobre cada espejo que le devuelve la luz a la cámara
  const VD = comun + `
  uniform float dpr; out float f; void main(){ vec3 p,n,u; vec2 s; armar(p,n,u,s); vec3 v=normalize(p-vec3(0,0,6.)); float m=dot(v,n); vec3 r=reflect(v,n);
    f=m<0.?max(pow(max(dot(r,L1),0.),260.),pow(max(dot(r,L2),0.),260.)):0.; f*=step(.72,az.w)*step(.002,s.x); vN=n;vP=p;vQ=vec2(0);vAz=az;
    gl_Position=f>.12?P*vec4(p+n*.05,1.):vec4(9.,9.,9.,1.); gl_PointSize=f*(34.+60.*az.y)*dpr; }`;
  const FD = `#version 300 es
  precision highp float; in float f; in vec3 vN,vP; in vec2 vQ; in float vT,vB; in vec4 vAz; out vec4 o;
  void main(){ vec2 q=abs(gl_PointCoord-.5)*2.; float a=pow(max(1.-q.x,0.),4.)*pow(max(1.-q.y*9.,0.),2.)+pow(max(1.-q.y,0.),4.)*pow(max(1.-q.x*9.,0.),2.)+.8*pow(max(1.-length(q)*2.2,0.),2.); a*=f; o=vec4(vec3(1.),.0)*a+vec4(0.,0.,0.,a*.6); o=vec4(vec3(a),a); }`;
  // motas de luz que las esferas tiran sobre la pared
  const VM = `#version 300 es
  precision highp float; layout(location=8) in vec4 az; uniform float hora, asp, dpr; out float a; out float g;
  void main(){ float y=(az.y-.5)*2.3, x=fract(az.x+hora*.011*(.6+az.z))*2.6-1.3; float c=1.-.25*x*x; gl_Position=vec4(x,y*c,0.,1.); gl_PointSize=(7.+az.w*az.w*30.)*dpr; a=.25+.75*pow(.5+.5*sin(hora*(.5+az.z)+az.w*40.),2.); g=x*.6; }`;
  const FM = `#version 300 es
  precision highp float; in float a,g; uniform vec4 col; out vec4 o; void main(){ vec2 q=gl_PointCoord-.5; q=vec2(q.x*cos(g)-q.y*sin(g),q.x*sin(g)+q.y*cos(g)); vec2 b=smoothstep(vec2(.36,.27),vec2(.27,.18),abs(q)); float k=b.x*b.y*a*col.a; o=vec4(col.rgb*k,k); }`;
  function programa(v, f) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    gl.linkProgram(p); const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace("[0]", "")] = gl.getUniformLocation(p, n); }
    return { p, u };
  }
  const pE = programa(VS, FS), pD = programa(VD, FD), pM = programa(VM, FM);
  gl.bindVertexArray(gl.createVertexArray());
  const bufAz = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufAz); gl.bufferData(gl.ARRAY_BUFFER, rnd, gl.STATIC_DRAW); gl.enableVertexAttribArray(8); gl.vertexAttribPointer(8, 4, gl.FLOAT, false, 0, 0);
  const formas = {};
  function poner(nombre, datos) { const f = formas[nombre] || (formas[nombre] = { b: gl.createBuffer() }); gl.bindBuffer(gl.ARRAY_BUFFER, f.b); gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW); }
  function atar(nombre, base) { gl.bindBuffer(gl.ARRAY_BUFFER, formas[nombre].b); for (let k = 0; k < 4; k++) { gl.enableVertexAttribArray(base + k); gl.vertexAttribPointer(base + k, 3, gl.FLOAT, false, 48, k * 12); } }

  const texturas = ["dia", "fuego", "noche"].map((n, i) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([180, 190, 200, 255]));
    const im = new Image(); im.onload = () => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); } catch { return; /* abierto como archivo suelto: queda el reflejo plano */ } gl.generateMipmap(gl.TEXTURE_2D); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.MIRRORED_REPEAT); };
    im.src = d.getElementById("reflejo-" + n).src; return t;
  });

  /* ---------- encuadre de cada forma según la pantalla ---------- */
  let W = 0, H = 0, D = 1, asp = 1, vw = 1, celu = false; const VH = 2 * 6 * Math.tan(Math.PI * 17.5 / 180);
  let bolas = new Float32Array(32);
  const texto = { nombre: "Sofi & Juan", nota: "4,8" };
  // lugar [x, y, z], giro y tamaño
  const encuadre = {
    loba: () => celu ? (() => { const s = Math.min(vw * .45, .9, (H - 375) / H * VH / 2.6); return { p: [-.06, H < 760 ? (245 / H - .5) * VH + 1.45 * s : .06, 0], g: [.62, .04], s }; })() : { p: [vw * .05, -.03, 0], g: [.6, .03], s: 1.2 },
    agua: () => ({ p: [0, celu ? -1.35 : -1.18, 0], g: [0, 0], s: 1 }),
    guirnalda: () => ({ p: [0, 0, 0], g: [0, 0], s: 1 }),
    esferas: () => ({ p: [0, 0, 0], g: [0, 0], s: 1 }),
    copa: () => celu ? { p: [0, -.62, 0], g: [0, .16], s: Math.min(.7, vw * .4) } : { p: [vw * .23, -.13, 0], g: [0, .16], s: 1.08 },
    nombre: () => ({ p: [0, celu ? .72 : .5, 0], g: [0, 0], s: 1 }),
    nota: () => celu ? { p: [0, 1.02, 0], g: [0, 0], s: 1 } : { p: [-vw * .24, .1, 0], g: [0, 0], s: 1 },
    lobafin: () => celu ? { p: [0, .42, 0], g: [-.3, .05], s: Math.min(vw * .44, .85) } : { p: [-vw * .27, -.02, 0], g: [.55, .03], s: 1.14 },
  };
  function medir() {
    W = lienzo.clientWidth; H = lienzo.clientHeight; D = Math.min(devicePixelRatio || 1, W < 700 ? 2 : 1.75); lienzo.width = Math.round(W * D); lienzo.height = Math.round(H * D);
    asp = W / H; vw = VH * asp; celu = asp < .95;
    const q = celu ? [[-.3, 1.05, .2], [.32, .82, .19], [-.02, .42, .23], [-.36, .1, .15], [.35, .2, .15], [.05, 1.32, .13], [-.12, -.12, .12], [.2, -.2, .13]] : [[-.42, .72, .3], [-.27, .1, .24], [-.13, .95, .22], [.0, .38, .37], [.145, 1.02, .2], [.24, .2, .28], [.36, .85, .25], [.45, .15, .2]];
    q.forEach((b, i) => bolas.set([b[0] * vw, b[1], -.3 + (i % 3) * .22, b[2] * (celu ? 1 : 1)], i * 4));
    poner("guirnalda", guirnalda(vw)); poner("nota", palabra(texto.nota, celu ? vw * .72 : vw * .4)); escribir(texto.nombre);
  }
  function escribir(s) { texto.nombre = s; const p = palabra(s, vw * (celu ? .9 : .74)); if (p) poner("nombre", p); }
  poner("loba", loba()); poner("lobafin", loba()); poner("agua", agua()); poner("esferas", esferas()); poner("copa", copa());
  { const f = []; for (let i = 0; i < N; i++) { const n = uni([azar() - .5, azar() - .5, azar()]); f.push([(azar() - .5) * 7, (azar() - .5) * 5, -3 + azar() * 6, ...n, ...uni(cruz([0, 1, 0], n)), 0, 0, 0]); } poner("nada", cerrar(f)); }
  medir();

  /* ---------- cuadro a cuadro ---------- */
  let ax = 0, ay = 0, mx = 0, my = 0, i = 0, tt = 0, meta = [0, 0], t0 = 0, hora = 0, antes = 0, entrada = quieto.matches || scrollY > innerHeight ? 1 : 0, suave = null, cambioNombre = 1, listo = false;
  addEventListener("pointermove", (e) => { if (e.pointerType !== "touch") { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  function proyeccion() { const f = 1 / Math.tan(Math.PI * 17.5 / 180), n = .5, l = 30; const a = (l + n) / (n - l), b = 2 * l * n / (n - l); return new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, a, -1, 0, 0, -6 * a + b, 6]); }
  function cuadro(ms) {
    requestAnimationFrame(cuadro);
    const dt = Math.min(.05, (ms - antes) / 1000 || .016); antes = ms; if (d.hidden) return;
    if (!quieto.matches) hora += dt;
    if (entrada < 1) entrada = Math.min(1, entrada + dt / 1.9);
    if (lienzo.clientWidth !== W || Math.abs(lienzo.clientHeight - H) > 1) medir();
    const [a, b] = lugar(), pos = a + b; suave = suave === null || quieto.matches ? pos : mezcla(suave, pos, 1 - Math.exp(-dt * 9)); if (Math.abs(suave - pos) < .0006) suave = pos;
    i = Math.min(Math.floor(suave), secciones.length - 1); tt = suave - i; const j = Math.min(i + 1, secciones.length - 1);
    pintar(secciones[i].dataset.luz, secciones[j].dataset.luz, tt);
    let A = secciones[i].dataset.forma, B = secciones[j].dataset.forma, k = tt;
    if (entrada < 1 && i === 0) { B = A; A = "nada"; k = 1 - Math.pow(1 - entrada, 2.2); }
    if (quieto.matches) k = k < .5 ? 0 : 1; // sin vuelo de espejos
    // el texto de una sección aparece cuando los espejos ya se acomodaron
    secciones.forEach((s, q) => { const v = q <= i ? 1 : q === j ? clamp((tt - .76) / .2) : 0; if (s.v !== v) { s.v = v; s.style.setProperty("--v", v.toFixed(3)); } });
    ax = mezcla(ax, mx, 1 - Math.exp(-dt * 4)); ay = mezcla(ay, my, 1 - Math.exp(-dt * 4));
    const E = (n) => { const e = (encuadre[n] || encuadre.guirnalda)(), cab = n.startsWith("loba"); return { p: e.p, g: [e.g[0] + (cab ? ax * .5 + Math.sin(hora * .5) * .12 : n === "copa" ? hora * .4 : ax * .06), e.g[1] + (cab ? ay * .16 + Math.sin(hora * .7) * .025 : 0), e.s, 0] }; };
    const ea = E(A), eb = E(B), P = proyeccion();
    gl.viewport(0, 0, lienzo.width, lienzo.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const l1 = uni([Math.sin(hora * .45) * .9 + ax * .5, .55 + .25 * Math.sin(hora * .3), .75]), l2 = uni([-Math.cos(hora * .37) * .9, .2 + .5 * Math.cos(hora * .5), .6]);
    // motas
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(pM.p); gl.uniform1f(pM.u.hora, hora); gl.uniform1f(pM.u.dpr, D); gl.uniform4fv(pM.u.col, luz.motas); gl.vertexAttribDivisor(8, 0); gl.drawArrays(gl.POINTS, 0, celu ? 90 : 170);
    // espejos
    atar(A, 0); atar(B, 4);
    const comunes = (q) => { gl.useProgram(q.p); const u = q.u; gl.uniformMatrix4fv(u.P, false, P); gl.uniform1f(u.t, k); gl.uniform1f(u.hora, hora); gl.uniform1f(u.ancho, celu ? .5 : 1); gl.uniform3fv(u.pa, ea.p); gl.uniform3fv(u.pb, eb.p); gl.uniform4fv(u.ga, ea.g); gl.uniform4fv(u.gb, eb.g); gl.uniform4fv(u.bolas, bolas); if (u.L1) gl.uniform3fv(u.L1, l1); if (u.L2) gl.uniform3fv(u.L2, l2); };
    for (let q = 0; q < 9; q++) gl.vertexAttribDivisor(q, 1);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); comunes(pE);
    ["dia", "fuego", "noche"].forEach((n, x) => gl.uniform1i(pE.u[n], x)); gl.uniform3fv(pE.u.mez, luz.reflejo); gl.uniform3fv(pE.u.fondo, luz.fondo.map((v) => v / 255));
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
    // destellos
    for (let q = 0; q < 9; q++) gl.vertexAttribDivisor(q, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); comunes(pD); gl.uniform1f(pD.u.dpr, D); gl.drawArrays(gl.POINTS, 0, N); gl.depthMask(true);
    if (!listo && entrada === 1) { listo = true; raiz.classList.add("lista"); }
  }
  lienzo.addEventListener("webglcontextlost", () => raiz.classList.add("sin-gl"));
  (d.fonts ? d.fonts.load(`900 100px ${getComputedStyle(raiz).getPropertyValue("--tit")}`, "Sofi & Juan 4,8").catch(() => {}) : Promise.resolve()).then(() => { medir(); requestAnimationFrame(cuadro); });
  window.espejos = { nombre: escribir };
})();
