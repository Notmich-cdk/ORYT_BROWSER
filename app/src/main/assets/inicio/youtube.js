// Pone tu fondo detrás de YouTube, solo si lo activaste en Personalización
if(!browser.extension.inIncognitoContext){const f=document.createElement('iframe');f.src=browser.runtime.getURL('detras.html');
f.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;border:0;z-index:-1;pointer-events:none';
addEventListener('message',e=>{if(e.source!==f.contentWindow)return;if(e.data==='oryven-nada'){f.remove();return}if(e.data!=='oryven-fondo')return;const c=document.createElement('style');
c.textContent=`html{--yt-spec-base-background:#0f0f0f99!important}body,ytm-app,ytm-browse,ytm-watch,ytm-search,ytm-rich-grid-renderer,ytm-pivot-bar-renderer,ytm-mobile-topbar-renderer,.page-container,ytm-single-column-browse-results-renderer,ytm-feed-filter-chip-bar-renderer .chip-bar{background:transparent!important}html{background:#0f0f0f!important}body{color-scheme:dark;background:#0000008c!important}`;
document.head.append(c)});
document.documentElement.append(f)}
