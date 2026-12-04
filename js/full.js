// Tombol layar penuh yang tersedia di semua halaman.
export function initFull(btn){
 const d=document, el=d.documentElement;
 const req=el.requestFullscreen||el.webkitRequestFullscreen, exit=d.exitFullscreen||d.webkitExitFullscreen;
 if(!req){btn.hidden=true;return} // mis. Safari di iPhone tidak mendukung layar penuh
 const now=()=>d.fullscreenElement||d.webkitFullscreenElement;
 const label=()=>btn.textContent=now()?'Keluar layar penuh':'Layar penuh';
 btn.onclick=()=>now()?exit.call(d):req.call(el);
 d.addEventListener('fullscreenchange',label);d.addEventListener('webkitfullscreenchange',label);label();
}
