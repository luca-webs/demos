/* Maqueta axonométrica con sol, noche y aire: cajas 3D proyectadas a SVG, sin librerías. */
(()=>{
const host=document.querySelector('[data-maqueta]');if(!host)return;
const esc=host.closest('.escenario');
const W=12,D=9,H=2.5;
const pisos=[[],[],[],[]];
const caja=(f,x,y,z,w,d,h,c,t='',k='')=>pisos[f].push({x,y,z,w,d,h,c,t:t.split(' '),k});
for(let f=0;f<3;f++){
  const t=f===0?'local consorcio institucion tramite inversion':f===1?'remodelacion consorcio tramite inversion':'casa institucion consorcio tramite inversion';
  caja(f,0,0,-.28,W,D,.28,'losa',t,'losa');
  for(let x=0;x<W;x+=3){caja(f,x,0,0,3,.22,H,'muro',t,'n');caja(f,x,D-.22,0,3,.22,H,'muro',t,'s')}
  for(let y=0;y<D;y+=3){caja(f,0,y,0,.22,3,H,'muro',t,'o');caja(f,W-.22,y,0,.22,3,H,'muro',t,'e')}
}
caja(0,6.2,.22,0,.18,2.6,H*.8,'muro','local');caja(0,6.2,4.4,0,.18,2.4,H*.8,'muro','local');
caja(0,1,5.6,0,3.2,.9,1,'mueble','local');caja(0,.5,.5,0,.7,3.4,1.9,'mueble','local');caja(0,2.2,.5,0,2.6,.7,1.9,'mueble','local');
caja(0,2.4,2.6,0,1.4,1.4,.8,'mueble','local');
caja(0,7,.4,0,1,1.4,.5,'mueble','consorcio');caja(0,8.6,.4,0,.5,.5,1.4,'gas','consorcio');caja(0,9.4,.4,0,.5,.5,1.4,'gas','consorcio');caja(0,10.2,.4,0,.5,.5,1.4,'gas','consorcio');
for(let i=0;i<5;i++)caja(0,7.2+i*.55,6.6,0,.55,1.6,.12*(i+1),'rampa','institucion consorcio');
caja(1,7.4,.22,0,.18,1.8,H*.75,'muro','banos remodelacion');caja(1,7.4,3.1,0,.18,1.8,H*.75,'muro','banos remodelacion');
for(let x=7.4;x<11.7;x+=1.45)caja(1,x,4.9,0,1.45,.18,H*.55,'muro','banos remodelacion');
caja(1,8,.4,0,3.6,.8,.95,'mueble','banos remodelacion');caja(1,10.8,1.2,0,.8,2.6,.95,'mueble','banos remodelacion');caja(1,8.2,2.5,0,1.6,.9,.95,'mueble','banos remodelacion');
caja(1,8,6,0,2.4,1.3,.55,'agua','banos remodelacion');caja(1,11,6,0,.6,1.6,.9,'mueble','banos remodelacion');caja(1,8.4,7.9,0,.6,.7,.55,'mueble','banos remodelacion');
caja(1,1,.6,0,3.4,1.2,.55,'tela','remodelacion');caja(1,1,.6,.55,3.4,.35,.55,'tela','remodelacion');caja(1,1.7,2.6,0,1.8,1.1,.35,'mueble','remodelacion');
caja(1,.5,6,0,.5,2.4,1.6,'mueble','remodelacion');caja(1,3,6,0,2.6,1.6,.75,'mueble','remodelacion');
for(let y=.22;y<5;y+=2.4)caja(2,6,y,0,.18,1.7,H*.75,'muro','casa institucion');
caja(2,.6,.6,0,2.4,3,.55,'mueble','casa institucion');caja(2,.6,.6,.55,2.4,.8,.25,'agua','casa institucion');
caja(2,8.6,.6,0,2.4,3,.55,'mueble','casa institucion');caja(2,8.6,.6,.55,2.4,.8,.25,'agua','casa institucion');
caja(2,4.2,.4,0,1.4,.7,2,'mueble','casa');caja(2,1,6.4,0,2,1,.75,'tela','casa');caja(2,8,6.6,0,1.2,1.2,.5,'tela','casa institucion');
caja(3,0,0,-.28,W,D,.28,'losa','casa consorcio tramite inversion','losa');
for(let x=0;x<W;x+=3){caja(3,x,0,0,3,.22,.8,'muro','consorcio casa','n');caja(3,x,D-.22,0,3,.22,.8,'muro','consorcio casa','s')}
for(let y=0;y<D;y+=3){caja(3,0,y,0,.22,3,.8,'muro','consorcio casa','o');caja(3,W-.22,y,0,.22,3,.8,'muro','consorcio casa','e')}
caja(3,8,1,0,2.6,2.6,1.6,'muro','casa consorcio');caja(3,1,1,0,1.6,1,.9,'mueble','consorcio');
caja(3,1,6.5,0,4,.8,.4,'verde','casa');caja(3,1.4,6.6,.4,.6,.6,.7,'verde','casa');caja(3,3.6,6.6,.4,.6,.6,.5,'verde','casa');

const NOMBRES=['PB','1°','2°','Terraza'];
const COL={muro:[250,248,242],losa:[214,208,196],mueble:[236,232,224],tela:[72,92,224],agua:[150,205,235],gas:[235,190,90],rampa:[222,218,208],verde:[120,176,110],vidrio:[150,195,232],balcon:[220,217,210]};
const NAR=[255,154,30];
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('role','img');
svg.setAttribute('aria-label','Maqueta de un edificio por pisos, con el sol que se puede mover. Elegí un servicio para ver en qué parte trabaja.');
host.append(svg);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let sel=host.dataset.sel||'',yaw=34,exp=reduce?(sel?1:.5):0,quieto=reduce,arr=null,girado=false,visible=true,sucio=true;
let hora=reduce?11:8,solTocado=reduce,aire=false,reloj=0,inicio=null;
const meta=()=>sel?1:.5;
const mez=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
const tope=(v,a,b)=>Math.max(a,Math.min(b,v));

function render(){
  const a=yaw*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a),PY=.5,PZ=.87;
  const rot=(x,y)=>[(x-W/2)*cs-(y-D/2)*sn,(x-W/2)*sn+(y-D/2)*cs];
  const P=(x,y,z)=>{const r=rot(x,y);return[r[0],r[1]*PY-z*PZ]};
  const pts=l=>l.map(p=>p[0].toFixed(2)+','+p[1].toFixed(2)).join(' ');
  const gap=exp*2.6,base=f=>f*(H+.3+gap);
  const dia=tope(1-(hora-17.5)/2,0,1),noche=1-dia,tarde=tope((hora-15)/3,0,1)*dia,manana=tope((10-hora)/2,0,1);
  const el=(12+Math.sin(Math.PI*tope((hora-7)/12,0,1))*52)*Math.PI/180;
  let out='';
  const R=8.4,top=(base(3)+1.8)*PZ+R*PY+1.4,bot=R*PY+1,vx=-R-2,vw=2*R+2.6,vy=-top-.4,vh=top+bot+.4;
  svg.setAttribute('viewBox',`${vx} ${vy} ${vw} ${vh}`);
  /* cielo, sol o luna */
  let c1=mez([143,195,255],[255,190,150],manana);c1=mez(c1,[240,128,92],tarde);c1=mez(c1,[16,24,80],noche);
  let c2=mez([226,240,255],[255,232,204],Math.max(manana,tarde));c2=mez(c2,[44,56,140],noche);
  esc.style.setProperty('--cielo1',`rgb(${c1})`);esc.style.setProperty('--cielo2',`rgb(${c2})`);
  esc.classList.toggle('de-noche',noche>.45);
  const tt=tope((hora-8)/13,0,1),sx=vx+1.6+tt*(vw-3.2),sy=vy+1.3+(1-Math.sin(Math.PI*tope((hora-7)/12.5,0,1)))*5;
  if(noche<.6)out+=`<circle cx="${sx}" cy="${sy}" r="1.5" fill="#ffd36b" opacity=".25"/><circle cx="${sx}" cy="${sy}" r=".85" fill="${tarde>.4?'#ff6a2b':'#ffc53d'}"/>`;
  else{out+=`<circle cx="${sx}" cy="${vy+2}" r=".8" fill="#f4f2e4"/><circle cx="${sx+.4}" cy="${vy+1.7}" r=".75" fill="rgb(${c1})"/>`;
    for(let i=0;i<22;i++)out+=`<circle cx="${(vx+((i*7.31)%vw)).toFixed(2)}" cy="${(vy+((i*3.77)%(vh*.55))).toFixed(2)}" r=".07" fill="#fff" opacity="${(noche*(.35+(i%4)*.18)).toFixed(2)}"/>`}
  /* sombra en el piso: se alarga cuando el sol baja */
  const largo=Math.min(6,1.8/Math.tan(el)),lado=(13-hora)*.55;
  if(dia>.1)out+=`<ellipse cx="${lado}" cy=".8" rx="${8+largo*.5}" ry="3.6" fill="#0d1330" opacity="${(.2*dia).toFixed(2)}"/>`;
  const luzCara=(1-noche*.5);
  const cara=(l,c,shade,op,hi,brillo)=>{let col=c.map(v=>v*shade*(hi||brillo?1:luzCara));
    if(!hi&&!brillo&&noche>0)col=mez(col,[60,70,150],noche*.3);
    if(!hi&&!brillo&&tarde>0)col=mez(col,[255,170,100],tarde*.16);
    out+=`<polygon points="${pts(l)}" fill="rgb(${col.map(Math.round)})" fill-opacity="${op}" stroke="${hi?'#7a3800':'#0d1330'}" stroke-opacity="${op<1?.2:.6}" stroke-width=".04" stroke-linejoin="round"/>`};
  function dibujar(b,z0,h){
    const hi=sel&&(b.t.includes(sel))&&!(b.k==='losa'&&sel!=='tramite'&&sel!=='inversion')&&!(sel==='consorcio'&&!['gas','rampa'].includes(b.c)&&b.k!=='f'),
      activo=!sel||b.t.includes(sel);
    let c=COL[b.c],brillo=false;const op=activo?1:.14;
    if(b.c==='vidrio'&&noche>.25){c=[255,209,102];brillo=true}
    if(hi&&!(sel==='tramite'||sel==='inversion'))c=b.c==='vidrio'?[255,224,170]:NAR;
    if((sel==='tramite'||sel==='inversion')&&b.k==='losa')c=NAR;
    const {x,y,w,d}=b,z1=z0+h;
    const lados=[[0,-1,[[x,y],[x+w,y]]],[1,0,[[x+w,y],[x+w,y+d]]],[0,1,[[x+w,y+d],[x,y+d]]],[-1,0,[[x,y+d],[x,y]]]];
    for(const[nx,ny,[p,q]]of lados){const r=[nx*cs-ny*sn,nx*sn+ny*cs];if(r[1]<=0.001)continue;
      const sombra=.74+.14*r[0]*((13-hora)/5)+.08;
      cara([P(p[0],p[1],z0),P(q[0],q[1],z0),P(q[0],q[1],z1),P(p[0],p[1],z1)],c,tope(sombra,.66,.95),op,hi,brillo)}
    cara([P(x,y,z1),P(x+w,y,z1),P(x+w,y+d,z1),P(x,y+d,z1)],c,1,op,hi,brillo);
  }
  const normal={n:[0,-1],s:[0,1],o:[-1,0],e:[1,0]};
  const lejos=k=>{const n=normal[k];return n[0]*sn+n[1]*cs<=0};
  /* la luz que entra por cada ventana del fondo */
  function manchas(lista,z){
    const L=Math.min(3.6,1.9/Math.tan(el)),s=(hora-13)*.38;
    for(const b of lista){if(!normal[b.k]||!lejos(b.k))continue;
      if(sel&&!b.t.includes(sel))continue;
      const n=normal[b.k],horiz=n[1]!==0;
      const u0=(horiz?b.x:b.y)+.7,u1=u0+1.6,borde=b.k==='n'?.22:b.k==='s'?D-.22:b.k==='o'?.22:W-.22,dentro=-(horiz?n[1]:n[0]);
      const punto=(u,v)=>horiz?P(tope(u,.22,W-.22),tope(v,.22,D-.22),z+.02):P(tope(v,.22,W-.22),tope(u,.22,D-.22),z+.02);
      const forma=[punto(u0,borde),punto(u1,borde),punto(u1+s,borde+dentro*(dia>.15?L:2)),punto(u0+s,borde+dentro*(dia>.15?L:2))];
      out+=`<polygon points="${pts(forma)}" fill="${tarde>.4?'#ffab3d':'#ffdd6e'}" opacity="${(dia>.15?.85*dia:.5*noche).toFixed(2)}"/>`;
    }
  }
  pisos.forEach((lista,f)=>{
    const z=base(f);
    const clave=b=>{if(b.k==='losa')return-1e4;const n=normal[b.k];
      if(n){const ry=n[0]*sn+n[1]*cs;return ry>0?1e4+rot(b.x+b.w/2,b.y+b.d/2)[1]:-5e3+rot(b.x+b.w/2,b.y+b.d/2)[1]}
      return rot(b.x+b.w/2,b.y+b.d/2)[1]+b.z};
    lista.map(b=>[clave(b),b]).sort((p,q)=>p[0]-q[0]).forEach(([k,b],i)=>{
      const n=normal[b.k];let h=b.h;
      if(n&&!lejos(b.k))h=.3;
      dibujar(b,z+b.z,h);
      if(i===0&&f<3)manchas(lista,z);
      if(n&&k<0&&f<3){const v=b.k==='n'?{x:b.x+.7,y:.22,w:1.6,d:.04}:b.k==='s'?{x:b.x+.7,y:D-.26,w:1.6,d:.04}:b.k==='o'?{x:.22,y:b.y+.7,w:.04,d:1.6}:{x:W-.26,y:b.y+.7,w:.04,d:1.6};
        dibujar({...v,c:'vidrio',t:b.t,k:'v'},z+.85,1.15)}
    });
    if(aire&&f<3){
      for(const[yy,alto,fase]of[[.3,1.2,0],[.65,1.7,14]]){const p0=P(-3.2,D*yy,z+alto),p1=P(3,D*yy-1.5,z+alto+.9),p2=P(8,D*yy+1.5,z+alto-.4),p3=P(W+3.2,D*yy,z+alto+.5);
        const d=`M${p0}C${p1} ${p2} ${p3}`,off=(-(reloj/28+fase)%28).toFixed(1)/10;
        out+=`<path d="${d}" fill="none" stroke="#1b2bb8" stroke-width=".32" stroke-linecap="round" stroke-dasharray=".8 .9" stroke-dashoffset="${off}" opacity=".75"/><path d="${d}" fill="none" stroke="#bff0ff" stroke-width=".16" stroke-linecap="round" stroke-dasharray=".8 .9" stroke-dashoffset="${off}"/>`}
    }
    if(exp>.25){const esq=[[0,0],[W,0],[0,D],[W,D]].map(p=>P(p[0],p[1],z)).sort((p,q)=>p[0]-q[0])[0],t=noche>.45?'#fff':'#0d1330';
      out+=`<g opacity="${Math.min(1,(exp-.25)*3).toFixed(2)}"><circle cx="${esq[0]}" cy="${esq[1]}" r=".13" fill="${t}"/><path d="M${esq[0]} ${esq[1]}H${-R+1.3}" stroke="${t}" stroke-width=".04" fill="none"/><text x="${-R-1.8}" y="${(esq[1]+.22).toFixed(2)}" font-size=".68" font-weight="500" font-family="DM Mono,monospace" fill="${t}">${NOMBRES[f]}</text></g>`}
  });
  if(sel==='consorcio'){
    const fachada=[],fc=(x,z,w,h,c,dy=0,d=.25)=>fachada.push({x,y:D+dy,z,w,d,h,c,t:['consorcio'],k:'f'});
    const s=exp*2.6;
    for(let f=0;f<3;f++){const z=base(f);fc(0,z,W,.22,'muro',s,.3);for(let i=0;i<4;i++){fc(.5+i*3,z+.55,2,1.6,'vidrio',s+.04,.3);if(f)fc(.35+i*3,z+.22,2.3,.34,'balcon',s+.1,.75)}
      for(let i=0;i<5;i++)fc(i*3-(i===4?.3:0),z+.22,.3,H,'muro',s,.3)}
    fachada.forEach(b=>dibujar(b,b.z,b.h));
  }
  svg.innerHTML=out;
}

/* mandos del sol y de las ventanas */
const rango=esc.querySelector('[data-hora]'),salida=esc.querySelector('[data-hora-txt]'),btn=esc.querySelector('[data-aire]');
function ponerHora(h){hora=h;const t=Math.floor(h)+':'+(h%1>=.5?'30':'00');rango.value=Math.round(h*2)/2;salida.textContent=t;rango.setAttribute('aria-valuetext',t);sucio=true}
rango.addEventListener('input',()=>{solTocado=true;ponerHora(+rango.value)});
btn.addEventListener('click',()=>{aire=!aire;btn.setAttribute('aria-pressed',aire);btn.textContent=aire?'Cerrar ventanas':'Abrir ventanas';sucio=true});

let t0=performance.now(),ultimo=0;
function ciclo(t){
  const dt=tope(t-t0,0,50);t0=t;reloj=quieto?0:t;
  const obj=meta();
  if(Math.abs(exp-obj)>.002){exp=quieto?obj:exp+(obj-exp)*Math.min(1,dt/170);sucio=true}
  /* al entrar, el sol recorre la mañana una vez */
  if(!solTocado&&!quieto&&visible){if(inicio===null)inicio=t;const k=tope((t-inicio)/2600,0,1);ponerHora(8+3.5*(1-Math.pow(1-k,3)));if(k===1)solTocado=true}
  const vivo=!quieto&&visible&&(!girado||aire)&&t-ultimo>32;
  if(vivo&&!girado){yaw=34+Math.sin(t/2600)*9}
  if((sucio||vivo)&&visible){render();sucio=false;ultimo=t}
  requestAnimationFrame(ciclo);
}
new IntersectionObserver(e=>{visible=e[0].isIntersecting;sucio=true}).observe(host);
svg.addEventListener('pointerdown',e=>{arr={x:e.clientX,y:yaw};girado=true;svg.setPointerCapture(e.pointerId)});
svg.addEventListener('pointermove',e=>{if(!arr)return;yaw=tope(arr.y+(e.clientX-arr.x)*.35,-62,62);sucio=true});
svg.addEventListener('pointerup',()=>arr=null);svg.addEventListener('pointercancel',()=>arr=null);
window.maqueta={
  elegir(k){sel=k;sucio=true},
  girar(d){girado=true;yaw=tope(yaw+d,-62,62);sucio=true},
  quieto(q){quieto=q||reduce;sucio=true}
};
ponerHora(hora);render();requestAnimationFrame(ciclo);
})();
