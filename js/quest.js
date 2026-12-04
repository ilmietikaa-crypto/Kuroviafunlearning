// Peta petualangan bertahap: satu wilayah per bab.
import {$,$$,esc,charImg,load,save} from './core.js';
import {BAB} from '../data/bank.js';
import {playQuest} from './games.js';
import {monster} from './art.js';
const AREA=[['Taman Hobi','gate'],['Arena Olahraga','arena'],['Kota Profesi','market'],['Oasis Sehat','oasis']];
export function questPage(root){
 const p=load(), stars=p.stars||{}, total=Object.values(stars).reduce((a,b)=>a+b,0);
 root.innerHTML=`<section class="quest scene"><h1 class="sign">Petualangan</h1><p class="lead">${total} dari 12 bintang</p><div class="regions">${AREA.map(([n,bg],i)=>{const b=i+1,open=p.openAll||i===0||stars[i]>0;return `<button class="region ${open?'':'locked'}" data-b="${b}" ${open?'':'disabled'} style="background-image:url(assets/bg/${bg}.webp)">${monster(i)}<span><small>${esc(BAB[b].replace(/ \(.*/,''))}</small><b>${n}</b><span class="stars">${[0,1,2].map(k=>`<img src="assets/ui/star.webp" alt="" class="${k<(stars[b]||0)?'':'off'}">`).join('')}</span><em>${open?'Tantang penjaga':'Kalahkan penjaga sebelumnya'}</em></span></button>`}).join('')}</div>
 ${charImg(p.char,'bounce')}<button class="mini" id="all">${p.openAll?'Kunci bertahap lagi':'Mode guru: buka semua wilayah'}</button></section>`;
 $('#all').onclick=()=>{save({openAll:!p.openAll});questPage(root)};
 $$('.region:enabled').forEach(el=>el.onclick=()=>{const b=+el.dataset.b;document.body.dataset.page='game';playQuest(root,b,n=>{const s=load().stars||{};save({stars:{...s,[b]:Math.max(n,s[b]||0)}})})});
}
