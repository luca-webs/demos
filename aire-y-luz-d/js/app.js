(()=>{
const d=document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const WA='https://wa.me/5491136420064?text=';
/* servicios sobre la maqueta */
const botones=$$('.servs button'),ficha=$('#ficha-s');
botones.forEach(b=>b.addEventListener('click',()=>{
  const on=b.getAttribute('aria-pressed')!=='true';
  botones.forEach(x=>x.setAttribute('aria-pressed',String(on&&x===b)));
  window.maqueta&&window.maqueta.elegir(on?b.dataset.k:'');
  const s=on?SERVICIOS[b.dataset.k]:SERVICIOS[''];
  ficha.querySelector('h2').textContent=s.n;ficha.querySelector('p').textContent=s.r;
  const [ver,pedir]=ficha.querySelectorAll('a');
  ver.hidden=!on;if(on)ver.href=s.url;pedir.dataset.tipo=on?b.dataset.k:'';
}));
$$('[data-giro]').forEach(b=>b.addEventListener('click',()=>window.maqueta&&window.maqueta.girar(+b.dataset.giro)));
/* pausa */
const pausa=$('#pausa');
pausa&&pausa.addEventListener('click',()=>{const q=pausa.getAttribute('aria-pressed')!=='true';pausa.setAttribute('aria-pressed',String(q));pausa.textContent=q?'Activar movimiento':'Pausar movimiento';window.maqueta&&window.maqueta.quieto(q);d.documentElement.style.scrollBehavior=q?'auto':''});
/* las ventanas de las obras se prenden al llegar */
const lis=$$('.ventanas li');
if(lis.length&&'IntersectionObserver'in window){const luz=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;luz.unobserve(e.target);setTimeout(()=>e.target.classList.add('luz'),(lis.indexOf(e.target)%4)*220+200)}),{threshold:.55});lis.forEach(l=>luz.observe(l))}
else lis.forEach(l=>l.classList.add('luz'));
/* visor */
const visor=$('#visor');
if(visor){const fotos=$$('.ventanas button');let i=0;
  const ver=n=>{i=(n+fotos.length)%fotos.length;const img=fotos[i].querySelector('img');$('#v-img').src=fotos[i].dataset.full;$('#v-img').alt=img.alt;$('#v-txt').textContent=fotos[i].dataset.cap};
  fotos.forEach((b,n)=>b.addEventListener('click',()=>{ver(n);visor.showModal()}));
  $('#v-ant').onclick=()=>ver(i-1);$('#v-sig').onclick=()=>ver(i+1);$('#v-x').onclick=()=>visor.close();
  visor.addEventListener('click',e=>{if(e.target===visor)visor.close()});
}
/* WhatsApp con los datos ya armados */
const rap=$('#rapido');
if(rap){
  const f=rap.querySelector('form');
  d.addEventListener('click',e=>{const a=e.target.closest('[data-wa]');if(!a||!rap.showModal)return;e.preventDefault();
    const pres=$('#form'),marcado=pres&&pres.querySelector('[name=tipo]:checked'),activo=$('.servs [aria-pressed="true"]');
    f.tipo.value=d.body.dataset.tipo||(activo&&activo.dataset.k)||(marcado&&marcado.value)||'';rap.showModal()});
  rap.querySelector('.x').onclick=()=>rap.close();
  rap.addEventListener('click',e=>{if(e.target===rap)rap.close()});
  f.addEventListener('submit',e=>{e.preventDefault();
    const t=TIPOS[f.tipo.value],z=f.zona.value.trim(),m=f.metros.value,c=f.cuando.value,
      l=[`CONSULTA · ${t?t.c:'General'}${z?' · '+z:''}`,'','Hola, vi la web del estudio y quiero hacer una consulta.'];
    if(t)l.push('• Obra: '+t.c);if(z)l.push('• Zona: '+z);if(m)l.push('• Metros aprox.: '+m+' m²');if(c)l.push('• Para arrancar: '+c);
    window.open(WA+encodeURIComponent(l.join('\n')),'_blank','noopener');rap.close()});
}
/* el botón flotante no tapa la maqueta ni el formulario */
const flot=$('.wa');
if(flot&&'IntersectionObserver'in window){const v=new Set(),io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?v.add(e.target):v.delete(e.target));flot.classList.toggle('oculto',v.size>0)},{rootMargin:'-20% 0px -10% 0px'});
  $$('.hero,.serv-hero,#presupuesto').forEach(x=>io.observe(x))}
/* presupuesto */
const form=$('#form');if(!form)return;
let modo='presu';
const extra=$('#extra'),ops=$('#extra-ops'),pre=$('#previa'),err=$('#error');
const dato=n=>(new FormData(form).get(n)||'').toString().trim();
function armarExtra(){
  const t=TIPOS[dato('tipo')];extra.hidden=!t||modo!=='presu';if(!t){ops.textContent='';return}
  $('#extra-preg').textContent=t.p;ops.textContent='';
  t.o.forEach(o=>{const l=d.createElement('label'),i=d.createElement('input'),s=d.createElement('span');i.type='radio';i.name='extra';i.value=o;s.textContent=o;l.append(i,s);ops.append(l)});
}
function texto(){
  const n=dato('nombre');
  if(modo==='consulta')return `CONSULTA · ${n||'…'}\n\nHola${n?', soy '+n:''}. Tengo una consulta: ${dato('pregunta')||'…'}\n\n(Enviado desde la web del estudio)`;
  const t=TIPOS[dato('tipo')],z=dato('zona'),l=[`PRESUPUESTO · ${t?t.c:'Obra'} · ${z||'zona a definir'}`,'',`Hola${n?', soy '+n:''}. Quiero pedir presupuesto.`];
  if(t)l.push('• Obra: '+t.c);
  if(dato('extra'))l.push('• '+t.p.replace(/[¿?]/g,'')+': '+dato('extra'));
  if(z)l.push('• Zona: '+z);
  l.push('• Metros aprox.: '+(dato('metros')?dato('metros')+' m²':'no sé todavía'));
  if(dato('cuando'))l.push('• Para arrancar: '+dato('cuando'));
  if(dato('comentario'))l.push('• Comentario: '+dato('comentario'));
  l.push('','(Enviado desde la web del estudio)');return l.join('\n');
}
const pintar=()=>{pre.textContent=texto();err.textContent=''};
function ponerModo(m){modo=m;$$('.modos button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.modo===m)));
  $$('[data-solo]').forEach(e=>e.hidden=e.dataset.solo!==m);armarExtra();pintar()}
$$('.modos button').forEach(b=>b.addEventListener('click',()=>ponerModo(b.dataset.modo)));
form.addEventListener('input',e=>{if(e.target.name==='tipo')armarExtra();pintar()});
function validar(){
  const f=modo==='presu'?[['tipo','el tipo de obra'],['zona','el barrio'],['cuando','cuándo querés arrancar'],['nombre','tu nombre']]:[['nombre','tu nombre'],['pregunta','tu consulta']];
  const falta=f.filter(([n])=>!dato(n));
  if(!falta.length)return true;
  err.textContent='Falta completar: '+falta.map(x=>x[1]).join(', ')+'.';
  const el=form.querySelector(`[name="${falta[0][0]}"]`);el&&el.focus();return false;
}
form.addEventListener('submit',e=>{e.preventDefault();if(validar())window.open(WA+encodeURIComponent(texto()),'_blank','noopener')});
$('#por-mail').addEventListener('click',()=>{if(validar())location.href='mailto:aireyluzarquitectura@gmail.com?subject='+encodeURIComponent(texto().split('\n')[0])+'&body='+encodeURIComponent(texto())});
function elegirTipo(k){const r=form.querySelector(`[name="tipo"][value="${k}"]`);if(r){r.checked=true;ponerModo('presu')}}
d.addEventListener('click',e=>{const a=e.target.closest('[data-tipo]');if(a&&a.dataset.tipo)elegirTipo(a.dataset.tipo)});
const q=new URLSearchParams(location.search).get('obra');
if(q)elegirTipo(q);else ponerModo('presu');
})();
