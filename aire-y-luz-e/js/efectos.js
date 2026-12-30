(()=>{
const d=document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let quieto=reduce;
const tope=v=>Math.max(0,Math.min(1,v));

/* intro: una vez por visita, se puede saltear */
const intro=$('#intro');
if(intro){
  let visto=false;try{visto=sessionStorage.getItem('ayl-intro')==='1';sessionStorage.setItem('ayl-intro','1')}catch(e){}
  const fin=()=>{intro.classList.add('fuera');d.body.classList.add('listo');setTimeout(()=>intro.hidden=true,700)};
  if(reduce||visto){intro.hidden=true;d.body.classList.add('listo')}
  else{const n=$('#cuenta'),t0=performance.now();
    const paso=t=>{const k=tope((t-t0)/1300);n.textContent=Math.round(124*(1-Math.pow(1-k,3)));if(k<1&&!intro.hidden)requestAnimationFrame(paso)};requestAnimationFrame(paso);
    const reloj=setTimeout(fin,1900);intro.addEventListener('click',()=>{clearTimeout(reloj);fin()});}
}else d.body.classList.add('listo');

/* selector de obras de la portada */
const obras=$$('.selector button');
if(obras.length){
  const foto=$('#escena-foto'),titulo=$('#escena-titulo'),det=$('#escena-det'),quiero=$('#escena-quiero');
  let i=0,auto=!reduce,reloj;
  const ver=n=>{i=(n+obras.length)%obras.length;const b=obras[i];
    obras.forEach((x,k)=>x.setAttribute('aria-pressed',String(k===i)));
    foto.classList.remove('entra');void foto.offsetWidth;foto.classList.add('entra');
    foto.src=b.dataset.full;foto.alt=b.dataset.cap;titulo.textContent=b.dataset.nombre;det.textContent=b.dataset.det;quiero.dataset.tipo=b.dataset.obra};
  const girar=()=>{clearInterval(reloj);if(auto&&!quieto)reloj=setInterval(()=>{if(!d.hidden&&scrollY<innerHeight*.5)ver(i+1)},4200)};
  obras.forEach((b,n)=>b.addEventListener('click',()=>{auto=false;clearInterval(reloj);ver(n)}));
  girar();
  $('#pausa')&&$('#pausa').addEventListener('click',()=>{setTimeout(girar)});
}

/* polvo suspendido en la luz */
const cv=$('#polvo');
if(cv){
  const cx=cv.getContext('2d');let w,h,visible=true;
  const motas=Array.from({length:70},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.8+.4,v:Math.random()*.6+.25,f:Math.random()*7}));
  const medir=()=>{const r=cv.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1);w=r.width;h=r.height;cv.width=w*k;cv.height=h*k;cx.setTransform(k,0,0,k,0,0);dibujar(0)};
  function dibujar(t){cx.clearRect(0,0,w,h);for(const m of motas){const x=(m.x+Math.sin(t/4000*m.v+m.f)*.03)*w,y=(((m.y-t*m.v/60000)%1)+1)%1*h;
    cx.globalAlpha=.18+.5*Math.abs(Math.sin(t/1400*m.v+m.f));cx.fillStyle='#ffd9a0';cx.beginPath();cx.arc(x,y,m.r,0,7);cx.fill()}}
  medir();addEventListener('resize',medir);
  new IntersectionObserver(e=>visible=e[0].isIntersecting).observe(cv);
  (function ciclo(t){if(visible&&!quieto&&t)dibujar(t);requestAnimationFrame(ciclo)})();
}

/* la foto que crece al bajar, y el sello que se dibuja */
const crece=$('#crece'),sello=$('#sello');
function alBajar(){
  if(crece){const r=crece.getBoundingClientRect(),k=quieto?1:tope(-r.top/(r.height-innerHeight||1)*1.25);crece.style.setProperty('--k',k.toFixed(3))}
  if(sello){const r=sello.getBoundingClientRect(),k=quieto?1:tope((innerHeight*.85-r.top)/(innerHeight*.75));sello.style.setProperty('--s',k.toFixed(3))}
}
let pendiente=false;
addEventListener('scroll',()=>{if(!pendiente){pendiente=true;requestAnimationFrame(()=>{pendiente=false;alBajar()})}},{passive:true});
addEventListener('resize',alBajar);alBajar();
$('#pausa')&&$('#pausa').addEventListener('click',()=>{setTimeout(()=>{quieto=$('#pausa').getAttribute('aria-pressed')==='true'||reduce;d.documentElement.classList.toggle('quieto',quieto);alBajar()})});
if(reduce)d.documentElement.classList.add('quieto');

/* filtros y buscador de servicios */
const fichas=$$('.fichas article'),buscar=$('#buscar');
if(fichas.length){
  let para='todos';
  const sinTilde=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const filtrar=()=>{const q=sinTilde(buscar.value.trim());let n=0;
    fichas.forEach(f=>{const ok=(para==='todos'||f.dataset.para.split(' ').includes(para))&&(!q||sinTilde(f.textContent+' '+f.dataset.claves).includes(q));f.hidden=!ok;if(ok)n++});
    $('#cuantos').textContent=n?`Viendo ${n} de ${fichas.length} servicios`:'No encontramos ese servicio. Escribinos y lo vemos.'};
  $$('.filtros button').forEach(b=>b.addEventListener('click',()=>{para=b.dataset.para;$$('.filtros button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));filtrar()}));
  buscar.addEventListener('input',filtrar);filtrar();
}
})();
