// Foto y nombre de tu cuenta de Google, para mostrarlos en el inicio
if (window === top && /^((www|myaccount)\.)?google\.com$/.test(location.hostname)) {
  let intentos = 0;
  const buscar = async () => {
    const cuenta = document.querySelector('a[href*="SignOutOptions"], [aria-label^="Cuenta de Google:"], [aria-label^="Google Account:"]');
    const img = cuenta && cuenta.querySelector('img[src*="googleusercontent.com"]');
    if (!img) { if (++intentos < 10) setTimeout(buscar, 1000); return; }
    const nombre = (cuenta.getAttribute('aria-label') || '').replace(/^[^:]*:\s*/, '').split(/[\n(]/)[0].trim();
    let foto = img.src.replace(/=s\d+(-c)?[^\/]*$/, '=s256-c').replace(/\/s\d+(-c)?\//, '/s256-c/');
    const correo = ((cuenta.getAttribute('aria-label') || '').match(/[^\s()<>]+@[^\s()<>]+/) || [''])[0];
    try {
      const blob = await (await fetch(foto)).blob();
      if (blob.type.startsWith('image/')) foto = await new Promise(r => { const l = new FileReader(); l.onload = () => r(l.result); l.readAsDataURL(blob); });
    } catch (e) { console.log(e); }
    browser.runtime.sendNativeMessage('app', { perfil: { foto, nombre, correo } });
  };
  buscar();
}
// Lee la página sin recargarla cuando ORYT lo pide
if (window === top) browser.runtime.onMessage.addListener(m => {
  if (m.accion !== 'leerPagina' || m.url !== location.href) return;
  if (m.ia) return enviarTexto();
  browser.runtime.sendNativeMessage('app', { leido: true });
  resumir();
});
function enviarTexto() {
  const nodo = document.querySelector('article') || document.querySelector('main') || document.body;
  browser.runtime.sendNativeMessage('app', { texto: (document.title + '\n' + nodo.innerText).slice(0, 20000) });
}

// Modo oscuro y tus extensiones
browser.runtime.sendNativeMessage('app', { pagina: location.href }).then(r => {
  if (!r) return;
  if (r.resumir && window === top) setTimeout(() => {
    if (r.ia) enviarTexto(); else resumir();
  }, 1200);
  if (r.oscuro) {
    const s = document.createElement('style');
    s.textContent = 'html{filter:invert(1) hue-rotate(180deg);background:#fff}img,video,iframe{filter:invert(1) hue-rotate(180deg)}';
    document.documentElement.appendChild(s);
  }
  for (const c of r.codigos) {
    try { new Function(c)(); } catch (e) { console.log(e); }
  }
});

// Resumen sin IA: elige las frases con las palabras que más se repiten en la página
function resumir() {
  const parrafos = [...document.querySelectorAll('article p, main p')];
  const texto = (parrafos.length > 3 ? parrafos : [...document.querySelectorAll('p')]).map(p => p.innerText).join(' ');
  const frases = (texto.match(/[^.!?]+[.!?]+/g) || []).map(f => f.trim()).filter(f => f.length > 50 && f.length < 350);
  const palabras = f => f.toLowerCase().match(/\p{L}{5,}/gu) || [];
  const veces = {};
  frases.forEach(f => palabras(f).forEach(p => veces[p] = (veces[p] || 0) + 1));
  const nota = f => { const p = palabras(f); return p.reduce((s, x) => s + veces[x], 0) / (p.length + 5); };
  const mejores = [...new Set(frases)].sort((a, b) => nota(b) - nota(a)).slice(0, 5).sort((a, b) => texto.indexOf(a) - texto.indexOf(b));
  const caja = document.createElement('div');
  caja.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;max-height:65vh;overflow:auto;z-index:2147483647;background:#17181c;color:#fff;border-radius:18px;padding:16px;font:16px/1.5 sans-serif;box-shadow:0 6px 30px #000a';
  const linea = (tipo, t) => { const e = document.createElement(tipo); e.textContent = t; e.style.cssText = 'display:block;margin:0 0 10px;color:#fff;font-size:16px'; caja.append(e); return e; };
  linea('b', 'Resumen automático');
  if (mejores.length) mejores.forEach(f => linea('div', '• ' + f));
  else linea('div', 'Esta página no tiene suficiente texto para resumir.');
  const cerrar = linea('button', 'Cerrar');
  cerrar.style.cssText = 'padding:8px 18px;border:0;border-radius:12px;background:#6d4aff;color:#fff';
  cerrar.onclick = () => caja.remove();
  document.documentElement.append(caja);
}
