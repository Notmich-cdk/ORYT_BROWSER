const leer=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const v=document.querySelector('video');
if(leer('yt',false)){const f=leer('foto',null);const d=document.querySelector('div');
if(f&&f.startsWith('idb:')){const q=indexedDB.open('fondos',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>{const g=q.result.transaction('f').objectStore('f').get('foto');g.onsuccess=()=>{if(g.result)d.style.backgroundImage=`url(${URL.createObjectURL(g.result)})`}}}
else if(f)d.style.backgroundImage=f.startsWith('linear')?f:`url(${f})`;
if(leer('video',0)){const p=indexedDB.open('fondo',1);p.onupgradeneeded=()=>p.result.createObjectStore('v');p.onsuccess=()=>{const r=p.result.transaction('v').objectStore('v').get(1);r.onsuccess=()=>{if(r.result){v.src=URL.createObjectURL(r.result);v.hidden=false;v.muted=true;v.play().catch(()=>{})}}}}
parent.postMessage(f||leer('video',0)?'oryven-fondo':'oryven-nada','*')}
else parent.postMessage('oryven-nada','*');
