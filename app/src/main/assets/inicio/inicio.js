const $=id=>document.getElementById(id);
let datos={historial:[],marcadores:[],descargas:[]},motor='https://www.bing.com/search?q=';
let fin=0;
function cuenta(){if(!fin){$('foco').textContent='Modo concentración (25 min)';return}
const s=Math.ceil((fin-Date.now())/1000);if(s<=0){fin=0;nativo('fin-foco');return}
$('foco').textContent=`Concentrado ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} · tocar para salir`}
setInterval(()=>{if(fin&&!document.hidden)cuenta()},1000);
$('foco').onclick=()=>{if(!fin){if(confirm('Durante 25 minutos se bloquean YouTube, X, Discord, Facebook, Instagram, TikTok y Reddit. Si terminas, ganas un árbol. ¿Empezar?'))nativo('foco')}
else if(confirm('¿Salir ya? No ganarás el árbol.'))nativo('salir-foco')};
function interruptor(c,texto,activo,al){const b=el('button','sw'+(activo?' si':''));b.append(el('span','',texto),el('i','',activo?'Activado':'Apagado'));b.onclick=al;c.append(b)}
const partes=[['clima','Clima'],['frase','Frase motivadora'],['accesos','Accesos rápidos'],['foco','Modo concentración'],['bosque','Bosque'],['tendencias','Tendencias de búsqueda'],['lienzo','Widgets flotantes'],['wreloj','Widget de reloj'],['wnotas','Widget de notas']];
function visibles(){const v=leer('ver',{}),c=$('ver');c.textContent='';partes.forEach(([id,n])=>{const si=v[id]??!['wreloj','wnotas'].includes(id);$(id).hidden=!si;
if(!['tendencias','wreloj','wnotas'].includes(id))interruptor(c,n,si,()=>{poner('ver',{...v,[id]:!si});visibles()})})}
function color(h){document.documentElement.style.setProperty('--acento',h)}
function paleta(){const c=$('colores');['#c3b7fa','#8ab4f8','#81c995','#fdd663','#f28b82','#ff8bcb','#78d9ec'].forEach(h=>{const b=el('button');b.style.background=h;b.setAttribute('aria-label','Color '+h);b.onclick=()=>{poner('color',h);color(h);nativo('color-'+h.slice(1))};c.append(b)});
const mas=el('button');mas.className='mas';mas.textContent='+';mas.setAttribute('aria-label','Elegir tu color');mas.onclick=()=>$('mas_color').showModal();c.append(mas)}
function extensiones(d){const c=$('ext');c.textContent='';[['anuncios','Bloqueador de anuncios'],['oscuro','Páginas en oscuro'],['letra','Letra grande']].forEach(([k,n])=>interruptor(c,n,d['x_'+k],()=>nativo('ext-'+k)))}
function tecnicos(d){const t=d.t;if(!t)return;
$('motor_b').textContent='Buscador: '+d.motor;$('zoom_p').textContent='Tamaño del texto: '+t.zoom+' %';
const pon=(id,l)=>{const c=$(id);c.textContent='';l.forEach(([k,n])=>interruptor(c,n,t[k],()=>nativo('aj-'+k)))};
pon('aj_paginas',[['ventanas','Bloquear ventanas nuevas'],['auto','Permitir videos con reproducción automática']]);
pon('aj_priv',[['terceros','Cookies de terceros'],['recuperar','Recuperar pestañas al abrir']]);
pon('aj_avz',[['depurar','Depuración desde computadora (chrome://inspect)']]);
$('bloqueados').textContent='Dominios que yo bloqueo ('+(t.bloqueados?t.bloqueados.split(' ').length:0)+')';
$('sistema').textContent=t.sistema;
$('agente').onclick=()=>{const v=prompt('User-Agent personalizado (déjalo vacío para usar el normal)',t.ua);if(v!==null)nativo('aj-ua-'+encodeURIComponent(v.trim()))};
$('bloqueados').onclick=()=>{const v=prompt('Dominios a bloquear, separados por espacios (ej. anuncios.com rastreo.net)',t.bloqueados);if(v!==null)nativo('aj-bloqueados-'+encodeURIComponent(v))}}
$('motor_b').onclick=()=>nativo('aj-motor');$('zoom_p').onclick=()=>nativo('aj-zoom');$('predet').onclick=()=>nativo('aj-predet');
function ajustes(d){tecnicos(d);extensiones(d);fin=d.fin;cuenta();const a=Math.floor(d.paginas/5);
$('arboles').textContent=a?'🌲'.repeat(Math.min(a,24)):'🌱';
$('avance').textContent=d.paginas?`${d.paginas} páginas · ${a} ${a===1?'árbol':'árboles'} · faltan ${5-d.paginas%5} para el siguiente`:'Tu bosque crece mientras navegas';
$('consumo').textContent='Datos usados en esta sesión: '+d.consumo;
$('ahorro').textContent='Ahorro de datos (sin imágenes): '+(d.ahorro?'SÍ':'NO');
$('cookies').textContent='Aceptar cookies: '+(d.cookies?'SÍ':'NO')}
const nativo=a=>{location.href='app://'+a};
$('ahorro').onclick=()=>nativo('ahorro');$('cookies').onclick=()=>nativo('cookies');
$('acerca').onclick=()=>$('info').hidden=!$('info').hidden;
$('bosque').onclick=()=>alert('Cada 5 páginas que visitas plantas un árbol. Tu bosque no se borra al limpiar el historial.');
document.querySelectorAll('[data-borrar]').forEach(b=>b.onclick=()=>{if(confirm(b.textContent+'. ¿Continuar?'))nativo('borrar-'+b.dataset.borrar)});
window.margen=p=>{document.documentElement.style.setProperty('--margen',p+'px');if(p>0)$('app').style.paddingTop=(p+8)+'px';if(document.querySelector('.w'))acomodar()};
let temas=[],propuestas=[],espera=0;
const escrito=()=>$('q').value.trim();
const guardadas=new Map();
function pintarSug(){const c=$('sug');if(!document.body.classList.contains('escribiendo'))return;
const t=escrito(),bajo=t.toLowerCase(),lista=t?[t,...propuestas.filter(v=>v.toLowerCase()!==bajo)].slice(0,7):(leer('ver',{}).tendencias!==false?temas:[]);
if(!c.firstChild){const cab=document.createElement('div');cab.className='cab';const h=document.createElement('b');const x=document.createElement('button');x.type='button';x.textContent='Cerrar';x.onclick=()=>{$('q').blur();cerrarSug()};cab.append(h,x);c.append(cab)}
c.firstChild.firstChild.textContent=t?'Sugerencias':'Tendencias de búsqueda';
lista.forEach((v,i)=>{let b=c.children[i+1];if(!b){b=document.createElement('button');b.type='button';b.className='op_s';b.append(document.createElement('i'),document.createElement('span'),document.createElement('b'));c.append(b)}
const[s,n,m]=b.children;s.textContent=t?'⌕':'↗';
if(t&&v.toLowerCase().startsWith(bajo)){n.textContent=v.slice(0,t.length);m.textContent=v.slice(t.length)}else{n.textContent='';m.textContent=v}
b.onclick=()=>location.href=motor+encodeURIComponent(v)});
while(c.children.length>lista.length+1)c.lastChild.remove();c.hidden=false}
function cerrarSug(){document.body.classList.remove('escribiendo');$('sug').hidden=true}
window.cargarTendencias=t=>{temas=t;pintarSug()};
window.cargarSugerencias=(q,l)=>{guardadas.set(q,l);if(escrito().toLowerCase().startsWith(q.toLowerCase())){propuestas=l;pintarSug()}};
let huella='';
window.cargarDatos=d=>{const h=['color','foto','oscuro','posicion','ver','accesos','logo','nombre','mifrase','forma','h12','sombra','borroso','letra','busc','reloj','vidrio'].map(k=>{try{return localStorage.getItem(k)}catch(e){return ''}}).join('|');
if(h!==huella){huella=h;todo()}flotan=d.flotantes||[];perfil(d.perfil_foto,d.perfil_nombre);pintarCuentas(d.cuentas||[]);pintarWidgets();margen(d.margen);document.body.classList.toggle('privada',!!d.privada);document.body.classList.toggle('claro',!!d.claro);ajustes(d);datos=d;if(!$('panel').hidden&&document.querySelector('[data-v=historial].activo'))setTimeout(()=>{$('panel').textContent='';historial($('panel'))});motor=d.url;$('q').placeholder='Buscar con '+d.motor};
// Fondos japoneses dibujados en SVG: sol, Fuji, torii y pétalos
function japon(k){const [a,b,s,m]={jp0:['#3b1c6e','#ff7a59','#ffd166','#2b2d6e'],jp1:['#7ec8f2','#ffc2d9','#ff5d73','#5b6fb5'],jp2:['#070b2a','#3a2a7a','#f4f1ff','#1b1f4d']}[k]||['#3b1c6e','#ff7a59','#ffd166','#2b2d6e'];
let p='';for(let i=0;i<34;i++)p+=`<ellipse cx="${i*97%400}" cy="${i*173%800}" rx="5" ry="3" fill="#ffb7cf" transform="rotate(${i*47%180} ${i*97%400} ${i*173%800})"/>`;
const g=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="c" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".8" stop-color="${b}"/></linearGradient></defs><path fill="url(#c)" d="M0 0h400v800H0z"/><circle cx="280" cy="390" r="80" fill="${s}"/><path fill="${m}" d="M-60 680L165 430q35-15 70 0L460 680z"/><path fill="#fff" d="M165 430q35-15 70 0l40 45-30-10-22 22-25-22-25 20-20-18-28 8z"/><path fill="#171a3d" d="M0 660q200-40 400 0v140H0z"/><path fill="#e63946" d="M40 590q70 14 140 0l-4 20H44zM55 625h110v12H55zM68 605h14v120H68zM138 605h14v120h-14z"/>${p}</svg>`;
return 'url("data:image/svg+xml,'+encodeURIComponent(g)+'")'}
let urlFoto='',claveFoto='';
const guardaFondo=(modo,hacer)=>new Promise((ok,mal)=>{const p=indexedDB.open('fondos',1);p.onupgradeneeded=()=>p.result.createObjectStore('f');p.onerror=()=>mal(p.error);
p.onsuccess=()=>{const t=p.result.transaction('f',modo),r=hacer(t.objectStore('f'));t.oncomplete=()=>{p.result.close();ok(r.result)};t.onerror=t.onabort=()=>{p.result.close();mal(t.error)}}});
function fondo(u){if(u&&u.startsWith('idb:')){if(u!==claveFoto){guardaFondo('readonly',s=>s.get('foto')).then(b=>{if(!b||leer('foto',null)!==u)return;if(urlFoto)URL.revokeObjectURL(urlFoto);urlFoto=URL.createObjectURL(b);claveFoto=u;fondo(u)});return}u=urlFoto}u=u||'jp0';const f=$('foto_fondo'),s=leer('sombra',33)/100,b=leer('borroso',0),jp=u.startsWith('jp'),foto=!jp&&!u.startsWith('linear');f.hidden=!u;
f.style.backgroundImage=jp?japon(u):foto?`linear-gradient(rgba(0,0,0,${s}),rgba(0,0,0,${s})),url(${u})`:u;
f.style.filter=foto&&b?`blur(${b}px)`:'';f.style.transform=foto&&b?'scale(1.08)':''}
fondo(leer('foto',null));if(leer('oscuro',false))document.body.classList.add('oscuro');
const dibujos={GitHub:'M8 7l-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16',YouTube:'M3 6h18v12H3z M10 9l5 3-5 3z',Discord:'M4 5h16v11H11l-5 4v-4H4z M9 10v1 M15 10v1',X:'M5 4l14 16 M19 4L5 20'};
function accesos(){const c=$('accesos');c.textContent='';
[['GitHub','https://github.com'],['YouTube','https://www.youtube.com'],['Discord','https://discord.com/app'],['X','https://x.com'],...leer('accesos',[])].forEach(([n,u])=>{
const a=document.createElement('a');a.className='acc';a.href=u;const i=document.createElement('i'),d=dibujos[n];if(d)i.innerHTML='<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>';else i.textContent=n[0].toUpperCase();a.append(i,n);c.append(a)});
const m=document.createElement('button');m.className='acc';m.innerHTML='<i>+</i>Añadir';
m.onclick=()=>{let u=(prompt('Dirección de la página')||'').trim();if(!u)return;if(!/^https?:\/\//.test(u))u='https://'+u;
let n;try{n=new URL(u).hostname.replace('www.','').split('.')[0]}catch(e){return alert('Dirección no válida')}poner('accesos',[...leer('accesos',[]),[n,u]]);accesos()};c.append(m)}
accesos();
function reloj(){if(document.hidden)return;const d=new Date();$('hora').textContent=d.toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit',hour12:leer('h12',false)});$('fecha').textContent=d.toLocaleDateString('es-MX',{weekday:'short',day:'numeric',month:'short'})}
reloj();setInterval(reloj,5000);
const base={name:'Ciudad de México',latitude:19.43,longitude:-99.13};
const cielo=c=>c===0?'☀️':c<4?'⛅':c<50?'🌫️':c<70?'🌧️':c<80?'❄️':c<83?'🌧️':c<90?'❄️':'⛈️';
async function clima(){const l=leer('ciudad',base);$('ciudad').textContent=l.name;
try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${l.latitude}&longitude=${l.longitude}&current=temperature_2m,weather_code`);const c=(await r.json()).current;$('temp').textContent=cielo(c.weather_code)+' '+Math.round(c.temperature_2m)+' °C'}catch(e){$('temp').textContent='Sin clima'}}
async function cambiarCiudad(){const t=(prompt('¿De qué ciudad quieres el clima?')||'').trim();if(!t)return;
try{const r=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=es&name='+encodeURIComponent(t));const x=(await r.json()).results?.[0];if(!x)return alert('No encontré esa ciudad');poner('ciudad',{name:x.name,latitude:x.latitude,longitude:x.longitude});clima()}catch(e){alert('Sin conexión')}}
clima();setInterval(()=>{if(!document.hidden)clima()},900000);
$('clima').onclick=cambiarCiudad;$('cambiar').onclick=cambiarCiudad;
const lateral=v=>{$('lateral').hidden=$('velo').hidden=!v};
$('menu').onclick=()=>lateral(true);$('velo').onclick=()=>lateral(false);
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const v=b.dataset.v;lateral(false);
document.querySelectorAll('[data-v]').forEach(x=>x.classList.toggle('activo',x===b));
document.body.classList.toggle('seccion',v!=='inicio'&&v!=='config');const nom={historial:'Historial',marcadores:'Marcadores',descargas:'Descargas',config:'Personalización',ajustes:'Ajustes'}[v]||'';$('titulo').textContent=nom;document.title=nom||'Inicio';$('sec_aj').hidden=v!=='ajustes';document.querySelector('main').scrollTop=0;
$('inicio').hidden=v!=='inicio'&&v!=='config';document.body.classList.toggle('ajustando',v==='config');$('config').hidden=v!=='config';const l=$('panel');l.hidden=v==='inicio'||v==='config'||v==='ajustes';if(l.hidden)return;
l.textContent='';if(v==='historial')return historial(l);const h=document.createElement('h2');h.textContent=v[0].toUpperCase()+v.slice(1);l.append(h);const items=datos[v]||[];
if(!items.length){l.append(el('div','vacio','Todavía no hay nada aquí'));return}
items.forEach(([t,u])=>{const baja=v==='descargas',fila=el('div','fila'),av=el('span','av',baja?'⤓':sitio(u)[0].toUpperCase()),a=el(baja?'button':'a');
av.style.background=`hsl(${tono(sitio(u))} 45% 38%)`;a.append(el('b','',t||u),el('small','',baja?'Toca para abrir · '+sitio(u):sitio(u)));
if(baja)a.onclick=()=>nativo('abrir-'+encodeURIComponent(u));else a.href=u;fila.append(av,a);l.append(fila)})});
$('volver').onclick=()=>verSeccion('inicio');
$('luna').onclick=()=>poner('oscuro',document.body.classList.toggle('oscuro'));
$('oscurecer').onclick=()=>$('luna').click();
$('original').onclick=()=>{poner('foto',null);fondo(null)};
$('quitar').onclick=()=>{poner('accesos',[]);accesos()};
$('foto').onchange=e=>{const file=e.target.files[0];if(!file)return;
guardaFondo('readwrite',s=>s.put(file,'foto')).then(()=>{const u='idb:'+Date.now();poner('foto',u);fondo(u)}).catch(()=>alert('No se pudo guardar el fondo'))};
function posicion(p){const f=$('bloque');
if(p==='arriba')document.querySelector('header').after(f);else if(p==='abajo')$('app').append(f);else $('inicio').append(f);
document.querySelectorAll('[data-pos]').forEach(b=>b.style.background=b.dataset.pos===p?'#6d54c9':'')}
document.querySelectorAll('[data-pos]').forEach(b=>b.onclick=()=>{poner('posicion',b.dataset.pos);posicion(b.dataset.pos)});
posicion(leer('posicion','medio'));
const frases=['Un paso pequeño hoy sigue siendo avanzar.','No tiene que salir perfecto para empezar.','Lo que practicas hoy, mañana lo dominas.','Cada error te enseña por dónde seguir.','La constancia gana más que la prisa.','Descansar también es parte del camino.','Empieza con lo que tienes a la mano.','Tu proyecto crece línea por línea.','Hoy es buen día para intentarlo otra vez.','Compárate con quien eras ayer.','Las cosas difíciles se vuelven fáciles por partes.','Terminar algo sencillo también cuenta.'];
let frase=Math.floor(Math.random()*frases.length);
const otra=()=>{$('frase').textContent=frases[frase++%frases.length]};$('frase').onclick=otra;otra();
let vistaCielo=false;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const sitio=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return u}};
const tono=h=>[...h].reduce((a,c)=>(a*31+c.charCodeAt(0))%360,0);
function dia(ms){if(!ms)return 'Antes';const d=new Date(ms),hoy=new Date(),ayer=new Date();ayer.setDate(hoy.getDate()-1);
if(d.toDateString()===hoy.toDateString())return 'Hoy';if(d.toDateString()===ayer.toDateString())return 'Ayer';return d.toLocaleDateString('es-MX',{weekday:'long',day:'numeric',month:'long'})}
function historial(l){const h=el('h2','','Historial'),cambio=el('div','cambio');
['Lista','Constelación'].forEach((n,i)=>{const b=el('button',vistaCielo===!!i?'sel':'',n);b.onclick=()=>{vistaCielo=!!i;l.textContent='';historial(l)};cambio.append(b)});
l.append(h,cambio);const items=datos.historial||[];
if(!items.length){l.append(el('p','','Todavía no hay nada aquí'));return}
if(vistaCielo)return cielos(l,items);
const q=el('input','filtro');q.placeholder='Buscar en el historial';const lista=el('div');l.append(q,lista);
const pintar=()=>{lista.textContent='';const t=q.value.toLowerCase();let ultimo='';
items.filter(([n,u])=>(n+' '+u).toLowerCase().includes(t)).forEach(([n,u,ms])=>{const d=dia(ms);if(d!==ultimo){lista.append(el('h3','',d));ultimo=d}
const fila=el('div','fila'),av=el('span','av',sitio(u)[0].toUpperCase()),a=el('a'),x=el('button','quitar','×');
av.style.background=`hsl(${tono(sitio(u))} 45% 38%)`;a.href=u;
a.append(el('b','',n||u),el('small','',sitio(u)+(ms?' · '+new Date(ms).toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'}):'')));
x.onclick=()=>nativo('quitar-'+encodeURIComponent(u));fila.append(av,a,x);lista.append(fila)})};
q.oninput=pintar;pintar()}
function cielos(l,items){const m=new Map();
[...items].reverse().forEach(([n,u])=>{const k=sitio(u),s=m.get(k)||{k,n:0};s.n++;s.u=u;m.delete(k);m.set(k,s)});
const estrellas=[...m.values()].slice(-12),NS='http://www.w3.org/2000/svg';
const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 320 420');svg.classList.add('cielo');
const nodo=(t,at)=>{const e=document.createElementNS(NS,t);for(const k in at)e.setAttribute(k,at[k]);svg.append(e);return e};
for(let i=0;i<40;i++)nodo('circle',{cx:(i*83)%320,cy:(i*137)%420,r:.8,fill:'#fff',opacity:.35});
const pos=estrellas.map((s,i)=>{const y=estrellas.length===1?210:40+i*340/(estrellas.length-1);return [65+(tono(s.k)%190),y]});
if(pos.length>1)nodo('polyline',{points:pos.join(' '),fill:'none',stroke:'#c3b7fa',opacity:.45,'stroke-width':1});
estrellas.forEach((s,i)=>{const [x,y]=pos[i],r=Math.min(5+s.n*2,15),color=`hsl(${tono(s.k)} 75% 75%)`;
nodo('circle',{cx:x,cy:y,r:r*2,fill:color,opacity:.15});const c=nodo('circle',{cx:x,cy:y,r,fill:color});
const t=nodo('text',{x,y:y+r+13,fill:'#e8eaed','font-size':11,'text-anchor':'middle'});t.textContent=s.k.slice(0,24);
c.onclick=t.onclick=()=>location.href=s.u});
l.append(svg,el('p','nota','Cada estrella es un sitio: crece con las páginas que abres en él. La línea sigue tu recorrido. Toca una para volver.'))}
color(leer('color','#c3b7fa'));paleta();visibles();
function estilo(){$('logo').value=leer('logo',124);const i=document.querySelector('#inicio>img');i.style.width=leer('logo',124)+'px';i.style.display=leer('logo',124)<20?'none':'';
document.querySelector('h1').textContent=leer('nombre','ORYT');if(leer('mifrase',''))$('frase').textContent=leer('mifrase','');
document.body.dataset.forma=leer('forma','circulo');[...$('formas').children].forEach(b=>{const si=b.dataset.f===document.body.dataset.forma;b.style.background=si?'var(--acento)':'';b.style.color=si?'#202124':''});
const c=$('reloj12');c.textContent='';interruptor(c,'Reloj de 12 horas',leer('h12',false),()=>{poner('h12',!leer('h12',false));estilo();reloj()})}
[['circulo','Círculo'],['suave','Suave'],['cuadro','Cuadrado']].forEach(([k,n])=>{const b=document.createElement('button');b.className='op';b.dataset.f=k;b.textContent=n;b.onclick=()=>{poner('forma',k);estilo()};$('formas').append(b)});
['#1e1b4b,#7c3aed','#0f172a,#0ea5e9','#052e16,#16a34a','#431407,#ea580c','#4a044e,#db2777','#000000,#000000'].forEach(p=>{const u=`linear-gradient(160deg,${p})`,b=document.createElement('button');b.style.background=u;b.setAttribute('aria-label','Fondo '+p);b.onclick=()=>{poner('foto',u);fondo(u)};$('degradados').append(b)});
['sombra','borroso'].forEach(k=>{$(k).value=leer(k,k==='sombra'?33:0);$(k).oninput=()=>{poner(k,+$(k).value);fondo(leer('foto',null))}});
$('logo').oninput=()=>{poner('logo',+$('logo').value);estilo()};
$('nombre').onclick=()=>{const t=prompt('Nombre que quieres ver en el inicio',leer('nombre','ORYT'));if(t===null)return;poner('nombre',t.trim().slice(0,30)||'ORYT');estilo()};
$('mifrase').onclick=()=>{const t=prompt('Tu frase (déjala vacía para volver a las frases)',leer('mifrase',''));if(t===null)return;poner('mifrase',t.trim().slice(0,120));if(t.trim())estilo();else otra()};
$('frase').onclick=()=>{if(!leer('mifrase',''))otra()};
estilo();reloj();
document.body.append($('config'));
const cabecera=document.createElement('div');cabecera.className='cab_a';cabecera.innerHTML='<b>Personalización</b><button type="button">Listo</button>';cabecera.lastChild.onclick=()=>verSeccion('inicio');$('config').prepend(cabecera);
function marcar(){const m=(sel,si)=>document.querySelectorAll(sel).forEach(b=>b.classList.toggle('elegido',si(b)));
m('#colores button',b=>b.getAttribute('aria-label')==='Color '+leer('color','#c3b7fa'));
m('#degradados button',b=>leer('foto',null)===`linear-gradient(160deg,${b.getAttribute('aria-label').slice(6)})`);
m('[data-pos]',b=>b.dataset.pos===leer('posicion','medio'));m('[data-f]',b=>b.dataset.f===leer('forma','circulo'));
m('[data-letra]',b=>b.dataset.letra===leer('letra','normal'));m('[data-busc]',b=>b.dataset.busc===leer('busc','cristal'))}
function vidrio(){const c=$('vidrio');c.textContent='';interruptor(c,'Desenfocar lo que hay detrás de los widgets',leer('desenfoque',false),()=>{poner('desenfoque',!leer('desenfoque',false));document.body.classList.toggle('desenfoque',leer('desenfoque',false));vidrio()});
interruptor(c,'Widgets transparentes',leer('vidrio',true)==='t',()=>{poner('vidrio',leer('vidrio',true)==='t'?true:'t');vidrio();ultimo='';pintarWidgets()});
interruptor(c,'Widgets de cristal',leer('vidrio',true),()=>{poner('vidrio',!leer('vidrio',true));
poner('wg',leer('wg',[]).map(w=>{delete w.v;return w}));vidrio();pintarWidgets();nativo('vidrio')})}
function todo(){color(leer('color','#c3b7fa'));fondo(leer('foto',null));document.body.classList.toggle('oscuro',leer('oscuro',false));accesos();posicion(leer('posicion','medio'));visibles();estilo();reloj();
vidrio();document.body.dataset.letra=leer('letra','normal');document.body.dataset.busc=leer('busc','neon');$('treloj').value=leer('reloj',36);$('hora').style.fontSize=leer('reloj',36)+'px';marcar()}
['letra','busc'].forEach(k=>document.querySelectorAll('[data-'+k+']').forEach(b=>b.onclick=()=>{poner(k,b.dataset[k]);todo()}));
$('treloj').oninput=()=>{poner('reloj',+$('treloj').value);todo()};
$('restablecer').onclick=()=>{if(!confirm('¿Volver al estilo original? Tu historial y accesos no se borran.'))return;
['color','foto','oscuro','posicion','ver','logo','nombre','mifrase','forma','h12','sombra','borroso','letra','busc','reloj','vidrio','g_blur','g_op','g_sat','g_radio'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
$('sombra').value=33;$('borroso').value=0;$('frase').textContent='Un paso pequeño hoy sigue siendo avanzar.';todo()};
$('config').addEventListener('click',marcar);
window.atras=()=>{if($('inicio').hidden||document.body.classList.contains('ajustando')){verSeccion('inicio');return true}return false};
todo();
let ws=[],ultimo=null,flotan=[];
const crudo=()=>{try{return localStorage.getItem('wg')}catch(e){return null}};
const clave=()=>crudo()+'|'+leer('vidrio',true)+'|'+flotan.join();
function salvar(w){const igual=ultimo===clave();guardarUno(w);if(igual)ultimo=clave()}
function iniciales(){return []} // el inicio empieza sin widgets
// Los widgets nunca suben por encima de la fila del reloj y el clima
function tope(){const h=document.querySelector('header');return h.offsetHeight?h.offsetTop+h.offsetHeight+8:0}
function colocar(w,e){const L=$('lienzo'),W=L.offsetWidth,H=L.offsetHeight;if(!W||!H)return;
const x=Math.max(40-e.offsetWidth*w.s,Math.min(W-40,w.x*W)),y=Math.max(tope(),Math.min(H-40,w.y*H));e.style.left=x+'px';e.style.top=y+'px';e.style.transform=`scale(${w.s})`}
function acomodar(){document.querySelectorAll('.w').forEach(e=>{const w=ws.find(a=>a.id==e.dataset.id);if(w)colocar(w,e)})}
const escala=s=>Math.max(.55,Math.min(1.9,s));
function gestos(e,w,asa){const dedos=new Map();let ini=null;
const marco=()=>{const p=[...dedos.values()];ini=p.length>1?{dist:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)||1,s:w.s}:p.length?{px:p[0].x,py:p[0].y,x:e.offsetLeft,y:e.offsetTop,s:w.s,talla:p[0].talla,libre:p[0].libre}:null};
e.addEventListener('pointerdown',v=>{if(w.a)return;const talla=v.target===asa,libre=talla||!v.target.closest('textarea,input,button');
dedos.set(v.pointerId,{x:v.clientX,y:v.clientY,talla,libre});if(libre||dedos.size>1)try{e.setPointerCapture(v.pointerId)}catch(_){}
[...$('lienzo').children].forEach(o=>o.style.zIndex='');e.style.zIndex=2;marco()});
e.addEventListener('pointermove',v=>{const d=dedos.get(v.pointerId);if(!d||!ini)return;d.x=v.clientX;d.y=v.clientY;const p=[...dedos.values()],L=$('lienzo');
if(p.length>1)w.s=escala(ini.s*Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)/ini.dist);
else if(ini.talla)w.s=escala(ini.s+(p[0].x-ini.px+p[0].y-ini.py)/300);
else if(ini.libre){w.x=(ini.x+p[0].x-ini.px)/L.offsetWidth;w.y=(ini.y+p[0].y-ini.py)/L.offsetHeight}else return;
v.preventDefault();colocar(w,e)});
const fin=v=>{if(!dedos.delete(v.pointerId))return;const L=$('lienzo');if(L.offsetHeight)w.y=e.offsetTop/L.offsetHeight;marco();salvar(w)};e.addEventListener('pointerup',fin);e.addEventListener('pointercancel',fin)}
function hoja(titulo,ops){const g=nodo('div','hoja_w'),c=nodo('div','caja_g');c.append(nodo('b','',titulo));
ops.forEach(([n,f])=>{const b=nodo('button','op',n);b.onclick=()=>{g.remove();f()};c.append(b)});
const x=nodo('button','op','Cancelar');x.onclick=()=>g.remove();c.append(x);g.append(c);g.onclick=ev=>{if(ev.target===g)g.remove()};document.body.append(g)}
function repintar(){ultimo=null;pintarWidgets()}
function flotar(w,donde){if(flotan.length>=4)return alert('Máximo 4 widgets flotantes');nativo('flota-'+w.id+'-'+w.t+'-'+Math.round(w.s*100)+'-'+donde+'-'+(w.a?1:0))}
function opciones(w){hoja(TIPOS[w.t],[[w.a?'Soltar (poder moverlo)':'Anclar en su lugar',()=>{w.a=!w.a;salvar(w);repintar()}],
[esCristal(w)==='t'?'Hacerlo sólido':esCristal(w)?'Hacerlo transparente':'Hacerlo de cristal',()=>{const v=esCristal(w);w.v=v==='t'?false:v?'t':true;salvar(w);repintar()}],
['Flotar en todas las pestañas',()=>flotar(w,'todas')],['Flotar solo en esta pestaña',()=>flotar(w,'esta')],
['Quitar widget',()=>{if(confirm('¿Quitar este widget?')){borrarUno(w.id);repintar()}}]])}
function crear(w){const e=nodo('div','w '+(esCristal(w)==='t'?'claro':esCristal(w)?'cristal':'solido')+(w.a?' fija':'')),d=nodo('div','dentro'),cab=nodo('div','cab_w'),bts=nodo('div','bts'),pin=nodo('button'),mas=nodo('button','','⋯'),asa=nodo('div','asa','◢');e.dataset.id=w.id;
pin.innerHTML=PIN;pin.setAttribute('aria-label',w.a?'Soltar':'Anclar');mas.setAttribute('aria-label','Opciones del widget');
bts.append(pin,mas);cab.append(nodo('b','',TIPOS[w.t]),bts);d.append(cab);HACER[w.t](d,w);e.append(d,asa);
pin.onclick=()=>{w.a=!w.a;salvar(w);e.classList.toggle('fija',w.a);pin.setAttribute('aria-label',w.a?'Soltar':'Anclar')};mas.onclick=()=>opciones(w);
$('lienzo').append(e);gestos(e,w,asa);colocar(w,e)}
function enFila(w,i){const L=$('lienzo'),W=L.offsetWidth||360,H=L.offsetHeight||700;w.s=escala(W*.31/172);w.x=.015+(i%3)*.33;w.y=Math.max(0,1-(Math.floor(i/3)+1)*200*w.s/H)}
function pintarWidgets(){if(crudo()===null)poner('wg',iniciales());
if(!leer('fila',false)&&$('lienzo').offsetHeight){const l=leer('wg',[]);l.forEach(enFila);poner('wg',l);poner('fila',true)}
const k=clave();if(k===ultimo){acomodar();latido();return}ultimo=k;
ws=leer('wg',[]).filter(w=>w&&TIPOS[w.t]&&!flotan.includes(w.id));$('lienzo').textContent='';relojes=[];ws.forEach(crear);latido()}
let punto=null;
const galeria=document.createElement('div');galeria.id='galeria';galeria.hidden=true;const caja=nodo('div','caja_g');caja.append(nodo('b','','Widgets: toca o arrastra'));
Object.entries(TIPOS).forEach(([t,n])=>{const b=nodo('button','op',n);b.onclick=()=>{galeria.hidden=true;if(leer('wg',[]).length>=12)return alert('Máximo 12 widgets');
const v=leer('ver',{});if(v.lienzo===false){poner('ver',{...v,lienzo:true});visibles()}
const w={id:Date.now(),t,x:.08+(ws.length%4)*.1,y:.45,s:1};if(!punto)enFila(w,ws.length);else{const r=$('lienzo').getBoundingClientRect();w.x=Math.max(0,Math.min(.55,(punto.clientX-r.left-86)/r.width));w.y=Math.max(0,Math.min(.85,(punto.clientY-r.top-20)/r.height));punto=null}ws.push(w);poner('wg',[...leer('wg',[]),w]);ultimo=clave();crear(w);$('lienzo').lastChild.style.zIndex=2;latido()};
let ini,sombra;const fin=()=>{if(sombra)sombra.remove();sombra=null;galeria.style.opacity=''};
b.ontouchstart=e=>ini=e.touches[0];
b.ontouchmove=e=>{const p=e.touches[0];if(!sombra){if(Math.hypot(p.clientX-ini.clientX,p.clientY-ini.clientY)<12)return;sombra=nodo('div','sombra_w',n);document.body.append(sombra);galeria.style.opacity=0}sombra.style.left=p.clientX-86+'px';sombra.style.top=p.clientY-20+'px'};
b.ontouchend=e=>{if(!sombra)return;e.preventDefault();punto=e.changedTouches[0];fin();b.onclick()};
b.ontouchcancel=fin;caja.append(b)});
const cerrar_g=nodo('button','op','Cancelar');cerrar_g.onclick=()=>galeria.hidden=true;caja.append(cerrar_g);galeria.append(caja);document.body.append(galeria);
$('mas_w').onclick=()=>galeria.hidden=false;
const silueta=$('cuenta').innerHTML;let conSesion=false;
$('cuenta').onclick=()=>location.href=conSesion?'https://myaccount.google.com/':'https://accounts.google.com/ServiceLogin?continue=https%3A%2F%2Fmyaccount.google.com%2F';
function perfil(foto,nombre){const b=$('cuenta');conSesion=!!(foto||nombre);if(foto){const i=new Image();i.alt='';i.src=foto;i.onerror=()=>{b.textContent=(nombre||'?')[0].toUpperCase()};b.textContent='';b.append(i)}else if(nombre)b.textContent=nombre[0].toUpperCase();else b.innerHTML=silueta}
const venado=document.querySelector('#inicio>img');venado.onclick=()=>{venado.classList.remove('tiembla');void venado.offsetWidth;venado.classList.add('tiembla');if(navigator.vibrate)navigator.vibrate(120)};
venado.addEventListener('animationend',()=>venado.classList.remove('tiembla'));
window.addEventListener('resize',acomodar);pintarWidgets();
window.verSeccion=v=>document.querySelector('[data-v='+v+']').click();
const destinos={img:'https://www.bing.com/images/search?q=',video:'https://www.bing.com/videos/search?q=',yt:'https://m.youtube.com/results?search_query=',wiki:'https://es.wikipedia.org/w/index.php?search=',mapa:'https://www.google.com/maps/search/'};
let modo='web';
[['web','Todo'],['exacto','Frase exacta'],['img','Imágenes'],['video','Videos'],['yt','YouTube'],['wiki','Wikipedia'],['mapa','Mapas']].forEach(([k,n])=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.className=k===modo?'sel':'';
b.onclick=()=>{modo=k;[...$('modos').children].forEach(x=>x.className=x===b?'sel':'');if($('q').value.trim())$('f').requestSubmit()};$('modos').append(b)});
$('q').oninput=()=>{const r=calcular($('q').value);$('calc').hidden=r===null;if(r!==null)$('calc').textContent='= '+r};
$('q').addEventListener('focus',()=>{document.body.classList.add('escribiendo');pintarSug()});
$('q').addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==$('q'))cerrarSug()},250));
$('q').addEventListener('input',()=>{document.body.classList.add('escribiendo');const ya=guardadas.get(escrito());propuestas=ya||propuestas.filter(v=>v.toLowerCase().startsWith(escrito().toLowerCase()));pintarSug();clearTimeout(espera);
const t=escrito();if(t&&!guardadas.has(t)&&!document.body.classList.contains('privada'))espera=setTimeout(()=>nativo('sug-'+encodeURIComponent(t)),120)});
$('sug').onmousedown=e=>e.preventDefault();
$('f').onsubmit=e=>{e.preventDefault();if(calcular($('q').value)!==null)return;let t=$('q').value.trim(),m=modo;if(!t)return;
const p=t.match(/^(img|video|yt|wiki|mapa) +(.+)$/i);if(p){m=p[1].toLowerCase();t=p[2]}
if(m==='web'&&/^https?:\/\//.test(t))location.href=t;else if(m==='web'&&t.includes('.')&&!t.includes(' '))location.href='https://'+t;
else if(m==='exacto')location.href=motor+encodeURIComponent('"'+t+'"');
else location.href=(destinos[m]||motor)+encodeURIComponent(t)};

// ---- Fondo animado: el video se guarda en IndexedDB porque no cabe en localStorage ----
const almacen=(modo,f)=>new Promise((si,no)=>{const p=indexedDB.open('fondo',1);p.onupgradeneeded=()=>p.result.createObjectStore('v');p.onerror=()=>no(p.error);
p.onsuccess=()=>{const t=p.result.transaction('v',modo),r=f(t.objectStore('v'));t.oncomplete=()=>{p.result.close();si(r.result)};t.onerror=t.onabort=()=>{p.result.close();no(t.error)}}});
let videoVisto;
async function ponerVideo(){const id=document.hidden?0:leer('video',0);if(id===videoVisto)return;videoVisto=id;const v=$('video_fondo');
let b=null;if(id)try{b=await almacen('readonly',s=>s.get(1))}catch(e){console.log(e)}
if(v.src)URL.revokeObjectURL(v.src);v.hidden=!b;if(b){v.src=URL.createObjectURL(b);v.muted=true;v.loop=true;v.onended=()=>{v.currentTime=0;v.play()};v.play().catch(e=>console.log(e))}else{v.removeAttribute('src');v.load()}}
const quitarVideo=()=>{if(!leer('video',0))return;poner('video',0);ponerVideo();almacen('readwrite',s=>s.delete(1)).catch(e=>console.log(e))};
$('video').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>60e6)return alert('El video debe pesar menos de 60 MB');
try{await almacen('readwrite',s=>s.put(f,1));poner('video',Date.now());ponerVideo()}catch(x){alert('No se pudo guardar el video')}};
['original','degradados','restablecer'].forEach(k=>$(k).addEventListener('click',quitarVideo));$('foto').addEventListener('change',quitarVideo);
window.addEventListener('storage',ponerVideo);
function ritmo(){const v=$('video_fondo'),c=document.body.classList;if(!v.src)return;if(document.hidden||c.contains('privada')||c.contains('escribiendo'))v.pause();else if(v.paused)v.play().catch(()=>{})}
document.addEventListener('visibilitychange',ritmo);$('video_fondo').addEventListener('playing',ritmo);
new MutationObserver(ritmo).observe(document.body,{attributes:true,attributeFilter:['class']});
$('yt').checked=leer('yt',false);$('yt').onchange=()=>poner('yt',$('yt').checked);
ponerVideo();
document.body.classList.toggle('desenfoque',leer('desenfoque',false));
// Temas: color de acento y fondo en un toque
[['Bosque','#7ed9a0','#0b1f17','#1f6b4a'],['Océano','#6fd8ef','#0f1f38','#0ea5e9'],['Aurora','#c3b7fa','#17103a','#6d4aff'],
['Atardecer','#ffb38a','#2a1033','#e0663f'],['Cereza','#ff8fb1','#1f0a14','#a1224f'],['Carbón','#d6d9de','#0b0c0e','#2b2f36']].forEach(([n,c,a,b])=>{
const u=`linear-gradient(160deg,${a},${b})`,t=nodo('button','op',n);t.style.cssText=`flex:1 0 30%;background:${u};border:1px solid ${c};color:#fff`;
t.onclick=()=>{quitarVideo();poner('color',c);color(c);nativo('color-'+c.slice(1));poner('foto',u);fondo(u)};$('temas').append(t)});
// Rueda de color: ángulo = rTono, distancia al centro = saturación
let rTono=0,sat=0,elegido;
function mezclar(){const v=$('luz').value/100,f=n=>{const k=(n+rTono/60)%6;return Math.round(255*v*(1-sat*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0')};
elegido='#'+f(5)+f(3)+f(1);color(elegido)}
const guardarColor=()=>{if(elegido){poner('color',elegido);nativo('color-'+elegido.slice(1))}};
function girar(e){const r=$('rueda').getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,a=Math.atan2(y,x);
rTono=(a*180/Math.PI+450)%360;sat=Math.min(1,Math.hypot(x,y)/(r.width/2));const p=$('rueda').firstChild;
p.style.left=50+50*sat*Math.cos(a)+'%';p.style.top=50+50*sat*Math.sin(a)+'%';mezclar()}
$('rueda').onpointerdown=e=>{$('rueda').setPointerCapture(e.pointerId);girar(e)};
$('rueda').onpointermove=e=>{if($('rueda').hasPointerCapture(e.pointerId))girar(e)};
$('rueda').onpointerup=guardarColor;$('luz').oninput=mezclar;$('luz').onchange=guardarColor;
// Entrada suave al volver al inicio
document.addEventListener('visibilitychange',()=>{const e=$('inicio');if(!document.hidden&&e&&!matchMedia('(prefers-reduced-motion:reduce)').matches)e.animate([{opacity:.3,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.8,.2,1)'})});
// Más ajustes del inicio
[['sin-frase','Ocultar la frase'],['sin-marca','Ocultar el venado y el nombre'],['quieto','Sin animaciones']].forEach(([k,n])=>{
const l=nodo('label','op'),c=nodo('input');c.type='checkbox';c.checked=leer(k,false);document.body.classList.toggle(k,c.checked);
c.onchange=()=>{poner(k,c.checked);document.body.classList.toggle(k,c.checked)};l.append(c,' '+n);$('masajustes').append(l)});

document.querySelectorAll('[data-jp]').forEach(b=>b.onclick=()=>{poner('foto',b.dataset.jp);fondo(b.dataset.jp)});

// Cuentas de Google que ORYT ha visto en google.com: fila en el menú y lista con detalles
function avatar(c,t){const e=document.createElement(t);e.className='av_g';const letra=(c.nombre||c.correo||'?')[0].toUpperCase();
if(c.foto){const i=new Image();i.alt=c.nombre||'';i.src=c.foto;i.onerror=()=>{e.textContent=letra};e.append(i)}else e.textContent=letra;return e}
function pintarCuentas(lista){const f=$('cuentas');f.textContent='';const ver=()=>{lateral(false);misCuentas(lista)};
lista.forEach(c=>{const b=avatar(c,'button');b.onclick=ver;f.append(b)});
const mas=document.createElement('button');mas.textContent='⋯';mas.setAttribute('aria-label','Ver mis cuentas');mas.onclick=ver;f.append(mas)}
function misCuentas(lista){const fondoM=el('div'),caja=el('div');fondoM.id='mis';fondoM.onclick=e=>{if(e.target===fondoM)fondoM.remove()};
caja.append(el('b','',`Cuentas de Google vistas: ${lista.length}`));
lista.forEach(c=>{const f=el('div','fila'),t=el('div');f.style.marginTop='10px';t.append(el('b','',c.nombre||'Sin nombre'),el('small','',c.correo||'google.com'));f.append(avatar(c,'span'),t);caja.append(f)});
[['Dónde has usado tu cuenta','https://myaccount.google.com/connections'],['Añadir o cambiar de cuenta','https://accounts.google.com/AccountChooser']].forEach(([n,u])=>{
const b=el('button','op',n);b.onclick=()=>location.href=u;caja.append(b)});
const x=el('button','op','Cerrar');x.onclick=()=>fondoM.remove();caja.append(x);fondoM.append(caja);document.body.append(fondoM)}

pintarCuentas([]); // el botón ⋯ aparece aunque aún no haya cuentas

// Widgets de reloj, cronómetro, temporizador y notas (de Distro Browser, MIT)
(()=>{
let modoR=0,corre=false,arranque=0,acum=0,tic=0;
const nombres=['Reloj','Cronómetro','Temporizador 5 min'];
const dos=n=>String(Math.floor(n)).padStart(2,'0');
function manecilla(id,g){$(id).style.transform=`rotate(${g}deg)`}
function girar(){clearTimeout(tic);if(document.hidden||$('wreloj').hidden)return;
if(modoR===0){const d=new Date();manecilla('mh',(d.getHours()%12)*30+d.getMinutes()/2);manecilla('mm',d.getMinutes()*6);manecilla('ms',d.getSeconds()*6);$('lectura').textContent=d.toLocaleDateString('es-MX',{weekday:'long'});tic=setTimeout(girar,1000-d.getMilliseconds());return}
let t=acum+(corre?Date.now()-arranque:0);if(modoR===2){t=Math.max(0,300000-t);if(!t&&corre){corre=false;acum=300000;$('ini').textContent='Iniciar';if(navigator.vibrate)navigator.vibrate(600)}}
const s=modoR===2?Math.ceil(t/1000):Math.floor(t/1000);manecilla('mh',0);manecilla('mm',s/10);manecilla('ms',s*6);$('lectura').textContent=dos(s/60)+':'+dos(s%60);if(corre)tic=setTimeout(girar,200)}
function alCero(){corre=false;acum=0;$('ini').textContent='Iniciar';girar()}
$('modo_r').onclick=()=>{modoR=(modoR+1)%3;$('modo_r').textContent=nombres[modoR]+' · tocar para cambiar';$('mandos').hidden=!modoR;alCero()};
$('ini').onclick=()=>{if(corre){acum+=Date.now()-arranque;corre=false}else{if(modoR===2&&acum>=300000)acum=0;arranque=Date.now();corre=true}$('ini').textContent=corre?'Pausar':'Iniciar';girar()};
$('cero').onclick=alCero;
$('notas').oninput=()=>poner('notas',$('notas').value);$('notas').value=leer('notas','');
document.addEventListener('visibilitychange',girar);girar();
})();

$('config').addEventListener('click',()=>document.dispatchEvent(new Event('visibilitychange'))); // reactiva el reloj al volver a ponerlo

$('config').addEventListener('click',e=>{if(e.target.closest('#original')&&!confirm('¿Quitar el fondo actual?')){e.stopPropagation();e.preventDefault()}},true);
$('yt').addEventListener('change',()=>{if($('yt').checked)alert('Función experimental: el fondo detrás de YouTube puede fallar.')});

const unidadG={blur:'px',op:'%',sat:'%',radio:'px'};
function cristal(){document.querySelectorAll('[data-g]').forEach(r=>{const k=r.dataset.g,v=leer('g_'+k,Number(r.defaultValue));r.value=v;document.documentElement.style.setProperty('--g-'+k,v+unidadG[k])})}
document.querySelectorAll('[data-g]').forEach(r=>r.oninput=()=>{poner('g_'+r.dataset.g,Number(r.value));cristal()});
$('restablecer').addEventListener('click',()=>setTimeout(cristal));
cristal();
