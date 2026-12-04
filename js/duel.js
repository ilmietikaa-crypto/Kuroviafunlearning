// Battle Satu Layar (IFP / laptop + proyektor). Tidak memakai jaringan.
import {$,$$,esc,tx,shuffle,sample,CHARS,charImg,EMBLEMS,emblem,load,save,confetti,beep} from './core.js';
import {QUESTIONS,VOCAB,BAB} from '../data/bank.js';
import {picture} from './art.js';
const L=['A','B','C','D'];
let iv=null, wait=null;
export function stopDuel(){clearInterval(iv);clearTimeout(wait)}
const ALL=()=>[...QUESTIONS,...VOCAB.filter(v=>v.gambar).map(v=>({bab:BAB[v.bab],pertanyaan:'Kosakata Arab untuk gambar ini adalah ...',gambar:v.gambar,jawaban:v.ar,pilihan:[v.ar,...sample(VOCAB.filter(x=>x.gambar&&x.ar!==v.ar),3).map(x=>x.ar)],penjelasan:`${v.ar} berarti ${v.arti}.`}))];
const fsBtn='<button class="mini fs" id="fs" type="button">Layar penuh</button>';
const bindFs=()=>{const b=$('#fs');if(b)b.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()};

export function duelPage(root){
 stopDuel(); document.body.dataset.page='battle';
 const form=(i,s,ch)=>`<fieldset class="team t-${s}"><legend>Kelompok ${s}</legend><label>Nama kelompok<input name="name${i}" maxlength="24" value="Kelompok ${s}" required></label><label>Anggota (satu per baris, boleh kosong)<textarea name="members${i}" rows="3" maxlength="400"></textarea></label><label>Perwakilan<input name="rep${i}" maxlength="30"></label>
 <p>Karakter</p><div class="pick">${CHARS.map(c=>`<label><input type="radio" name="char${i}" value="${c.id}" ${c.id===ch?'checked':''}>${charImg(c.id)}<span>${c.name}</span></label>`).join('')}</div><p>Emblem</p><div class="pick em">${EMBLEMS.map((e,k)=>`<label><input type="radio" name="emblem${i}" value="${e}" ${k===i?'checked':''}>${emblem(e)}</label>`).join('')}</div></fieldset>`;
 root.innerHTML=`<section class="arena scene"><h1 class="sign">Battle Satu Layar</h1><p class="lead">Dua kelompok bertanding di IFP atau proyektor.</p><form id="setup"><div class="lobby">${form(0,'A','zayn')}${form(1,'B','layla')}</div>
 <div class="parch rules"><div class="filters"><label>Mode<select name="mode"><option value="turn">Bergiliran (bisa direbut)</option><option value="buzz">Rebutan buzzer</option></select></label><label>Jumlah soal<select name="n"><option>6</option><option selected>10</option><option>16</option><option>20</option></select></label><label>Bab<select name="bab"><option value="0">Semua bab</option>${Object.entries(BAB).map(([k,v])=>`<option value="${k}">${esc(v.replace(/ \(.*/,''))}</option>`).join('')}</select></label><label>Waktu<select name="dur"><option value="20">20 detik</option><option value="30" selected>30 detik</option><option value="45">45 detik</option></select></label></div>
 <p>Benar +100, bonus kecepatan sampai +50, soal tantangan +50. Rebutan setelah lawan salah bernilai 100 (tanpa bonus kecepatan).</p><button class="btn big">Mulai Pertandingan</button></div></form>${fsBtn}</section>`;
 bindFs(); $$('.pick input:checked').forEach(i=>i.parentElement.classList.add('on'));
 $('#setup').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);
  const teams=[0,1].map(i=>{const members=f.get('members'+i).split('\n').map(x=>x.trim()).filter(Boolean).slice(0,12);return {name:f.get('name'+i).trim()||'Kelompok '+L[i],members,rep:f.get('rep'+i).trim()||members[0]||'',char:f.get('char'+i),emblem:f.get('emblem'+i),score:0,correct:0,wrong:0,speed:0,challenge:0,time:0}});
  const bab=+f.get('bab'); const list=sample(ALL().filter(q=>!bab||q.bab===BAB[bab]),+f.get('n'));
  play(root,{teams,list,mode:f.get('mode'),dur:+f.get('dur'),i:0,bonus:new Set(sample(list.map((_,i)=>i),Math.max(1,list.length/5|0)))}); };
}

function play(root,M){
 stopDuel(); document.body.dataset.page='game'; const q=M.list[M.i], opts=shuffle(q.pilihan), bonus=M.bonus.has(M.i);
 const first=M.i%2; const shownAt=Date.now(); let active=M.mode==='turn'?first:null, tried=[], left=M.dur, end=0, buzzLeft=0, over=false;
 root.innerHTML=`<section class="arena scene screen duel"><div class="versus">${M.teams.map((t,i)=>`<div class="side t-${L[i]}" id="side${i}">${charImg(t.char,'idle')}<div>${emblem(t.emblem)}<b>${esc(t.name)}</b><strong>${t.score}</strong><small>${esc(t.rep)}</small></div></div>`).join('<span class="vs">VS</span>')}</div>
 <p class="progress">Soal ${M.i+1} dari ${M.list.length}${bonus?' · <b class="bonus">Tantangan Bonus +50</b>':''}</p><div class="timer"><div id="tbar"></div><span id="tnum"></span></div><p class="turn" id="turn" aria-live="polite"></p>
 <div class="qbox">${q.gambar?`<div class="pic">${picture(q.gambar)}</div>`:''}<h2 class="question">${tx(q.pertanyaan)}</h2></div>
 <div class="opts">${opts.map((o,k)=>`<button class="choice" data-k="${k}"><span class="letter">${L[k]}</span>${tx(o)}</button>`).join('')}</div>
 <div id="foot">${M.mode==='buzz'?`<div class="buzzers">${M.teams.map((t,i)=>`<button class="buzzer t-${L[i]}" data-t="${i}">BUZZ<small>${esc(t.name)}</small></button>`).join('')}</div>`:''}</div>
 <a class="back quit" href="#/">Akhiri</a>${fsBtn}</section>`;
 bindFs();
 const turn=text=>{$('#turn').textContent=text;$$('.side').forEach((s,i)=>s.classList.toggle('active',i===active));$$('.opts .choice').forEach(b=>b.disabled=over||active===null||b.classList.contains('wrong'))};
 const start=sec=>{clearInterval(iv);end=Date.now()+sec*1000;const tick=()=>{left=Math.max(0,(end-Date.now())/1000);const b=$('#tbar');if(!b)return clearInterval(iv);b.style.width=Math.min(100,left/sec*100)+'%';b.classList.toggle('low',left<6);$('#tnum').textContent=Math.ceil(left);if(left<=0){clearInterval(iv);timeout()}};iv=setInterval(tick,100);tick()};
 function timeout(){ if(over)return; if(active===null)return reveal('Waktu habis, belum ada yang menekan buzzer.'); miss(null); }
 function miss(btn){ const t=M.teams[active]; t.wrong++; btn?.classList.add('wrong'); beep(false); tried.push(active); $(`#side${active} img.char`).classList.add('sad');
  if(tried.length>=2)return reveal('Belum ada jawaban yang tepat.');
  active=1-active; turn(`Kesempatan merebut: ${M.teams[active].name}`); start(15); }
 function answer(k,btn){ if(over||active===null)return; if(opts[k]!==q.jawaban)return miss(btn);
  const steal=tried.length>0, t=M.teams[active], ratio=(M.mode==='buzz'?buzzLeft:left)/M.dur, sp=steal?0:Math.round(50*Math.max(0,Math.min(1,ratio))), ch=bonus?50:0, pts=100+sp+ch;
  t.score+=pts;t.correct++;t.speed+=sp;t.challenge+=ch;t.time+=(Date.now()-shownAt)/1000;
  $(`#side${active} strong`).textContent=t.score; $(`#side${active} img.char`).classList.add('cheer'); beep(true); confetti(40); reveal(`${t.name} benar! +${pts} poin`); }
 function reveal(msg){ over=true;clearInterval(iv); turn(msg); $$('.opts .choice').forEach((b,k)=>{b.disabled=true;if(opts[k]===q.jawaban)b.classList.add('right');else if(!b.classList.contains('wrong'))b.classList.add('dim')});
  $('#foot').innerHTML=`<p class="why"><b>Pembahasan:</b> ${tx(q.penjelasan)}</p><button class="btn big" id="nx">${M.i+1<M.list.length?'Soal Berikutnya':'Umumkan Pemenang'}</button>`;
  $('#nx').onclick=()=>{M.i++;M.i<M.list.length?play(root,M):finish(root,M)}; }
 $$('.opts .choice').forEach(b=>b.onclick=()=>answer(+b.dataset.k,b));
 // buzzer memakai pointerdown agar sentuhan pertama di IFP yang menang
 $$('.buzzer').forEach(b=>{const hit=e=>{e.preventDefault();if(over||active!==null)return;active=+b.dataset.t;buzzLeft=left;$$('.buzzer').forEach(x=>{x.disabled=true;x.classList.toggle('won',x===b)});beep(true);turn(`${M.teams[active].name} menjawab!`);start(10)};b.onpointerdown=hit;b.onclick=e=>{if(e.detail===0)hit(e)}});
 turn(M.mode==='turn'?`Giliran: ${M.teams[first].name}`:'Baca soalnya, lalu rebut buzzer!'); start(M.dur);
}

function finish(root,M){
 stopDuel(); const [a,b]=M.teams, win=a.score===b.score?null:a.score>b.score?0:1, order=win===1?[1,0]:[0,1];
 save({battles:(load().battles||0)+1,duels:[{at:Date.now(),teams:M.teams.map(t=>({name:t.name,emblem:t.emblem,score:t.score}))},...load().duels].slice(0,100)});
 root.innerHTML=`<section class="arena scene screen"><h1 class="sign">${win===null?'Seri! Dua-duanya hebat':'Pemenang: '+esc(M.teams[win].name)}</h1><div class="podium">${order.map((i,r)=>{const t=M.teams[i],top=win===null||r===0,n=t.correct+t.wrong;return `<div class="step ${top?'first':'second'}">${charImg(t.char,top?'victory':'sad')}<div class="block">${emblem(t.emblem)}<h2>${esc(t.name)}</h2><strong>${t.score}</strong><dl><dt>Benar</dt><dd>${t.correct}</dd><dt>Salah</dt><dd>${t.wrong}</dd><dt>Ketepatan</dt><dd>${n?Math.round(t.correct/n*100):0}%</dd><dt>Rata-rata waktu jawab benar</dt><dd>${t.correct?(t.time/t.correct).toFixed(1)+' dtk':'-'}</dd><dt>Bonus kecepatan</dt><dd>${t.speed}</dd><dt>Bonus tantangan</dt><dd>${t.challenge}</dd></dl>${t.members.length?`<p>${esc(t.members.join(', '))}</p>`:''}</div></div>`}).join('')}</div>
 <p class="center">Selisih skor ${Math.abs(a.score-b.score)} · ${M.list.length} soal</p><div class="cta"><button class="btn big" id="again">Battle Baru</button><a class="btn alt" href="#/leaderboard">Leaderboard</a></div>${fsBtn}</section>`;
 bindFs(); confetti(140); $('#again').onclick=()=>duelPage(root);
}
