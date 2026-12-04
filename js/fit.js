// Menyesuaikan ukuran tampilan agar pas satu layar di HP, laptop, maupun IFP.
let queued=false, current=null, last=1;
export const zoom=()=>last;
function fit(reset){
 const el=document.querySelector('#app > section'); if(!el){return}
 const nav=document.querySelector('nav'), avail=innerHeight-(nav?.offsetHeight||0);
 const phone=innerWidth<=700;
 // layar besar (IFP) boleh diperbesar; HP tidak dikecilkan terlalu jauh agar tetap terbaca
 const max=phone?1:Math.min(2.4,Math.max(1,Math.min(innerWidth/1280,innerHeight/680)));
 // formulir pendaftaran boleh digulir agar hurufnya tidak terlalu kecil
 const min=phone?.74:el.querySelector('#setup')?Math.min(max,.8):.45;
 if(el!==current||reset){current=el;last=max}
 const fits=z=>{el.style.zoom=z;el.style.minHeight='0';return el.scrollHeight*z<=avail+1};
 let z=Math.min(last,max);
 if(!fits(z)){let lo=min,hi=z;for(let i=0;i<9;i++){const m=(lo+hi)/2;fits(m)?lo=m:hi=m}z=lo}
 last=z; el.style.zoom=z; el.style.minHeight=(avail/z)+'px';
}
const later=reset=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;fit(reset)})};
export function initFit(){
 new MutationObserver(list=>{if(list.some(m=>!m.target.closest?.('.timer,#fb,.confetti')))later()}).observe(document.getElementById('app'),{childList:true,subtree:true});
 addEventListener('resize',()=>later(true));
 document.addEventListener('load',e=>{if(e.target.tagName==='IMG')later()},true);
 document.fonts?.ready.then(()=>later(true));
}
