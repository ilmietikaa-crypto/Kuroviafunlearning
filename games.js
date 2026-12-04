import {$,$$,esc,tx,shuffle,sample,charImg,load,save,beep,confetti} from './core.js';
import {VOCAB,SENTENCES,QUESTIONS,BAB} from '../data/bank.js';
import {zoom} from './fit.js';
import {picture,monster} from './art.js';

export const GAMES = [
 {id:'picture',name:'Picture Guess',sub:'Tebak Gambar',icon:'map',secs:20,n:8,desc:'Buka tirai gambar, lalu pilih kosakata Arabnya.',how:['Gambar tertutup ubin yang terbuka sedikit demi sedikit.','Pilih satu dari empat kosakata Arab.','Menjawab lebih cepat memberi bonus lebih besar.']},
 {id:'match',name:'Word Match',sub:'Jodohkan Kata',icon:'gem',secs:45,n:3,desc:'Pasangkan batu kata Arab dengan batu artinya.',how:['Ketuk satu kata Arab, lalu ketuk artinya. Bisa juga diseret.','Pasangan benar akan terkunci.','Setiap salah pasang mengurangi nilai ronde.']},
 {id:'letters',name:'Missing Letters',sub:'Huruf Hilang',icon:'key',secs:30,n:8,desc:'Kembalikan huruf yang hilang beserta harakatnya.',how:['Lihat arti dan kata yang rumpang.','Pilih potongan huruf berharakat yang tepat.','Perhatikan harakatnya, bukan hanya bentuk huruf.']},
 {id:'sentence',name:'Sentence Builder',sub:'Susun Kalimat',icon:'lantern',secs:60,n:5,desc:'Susun papan kata menjadi kalimat dari buku.',how:['Seret atau ketuk kata untuk memasukkannya ke jembatan.','Susun dari kanan ke kiri.','Ketuk kata di jembatan untuk mengembalikannya.']},
 {id:'mystery',name:'Mystery Box',sub:'Peti Misteri',icon:'chest',secs:25,n:9,desc:'Buka peti: soal biasa, bonus, atau poin ganda.',how:['Pilih salah satu dari sembilan peti.','Isi peti bisa soal biasa, soal bonus (+50), atau poin ganda.','Isi peti baru diketahui setelah dibuka.']},
 {id:'memory',name:'Memory Card',sub:'Kartu Ingatan',icon:'crown',secs:90,n:2,desc:'Balik kartu dan temukan pasangan kata Arab dengan gambar atau artinya.',how:['Buka dua kartu.','Jika kata Arab dan pasangannya cocok, kartu tetap terbuka.','Ingat letaknya. Makin sedikit salah, makin tinggi nilainya.']},
 {id:'puzzle',name:'Arabic Word Puzzle',sub:'Rakit Kata',icon:'shield',secs:40,n:8,desc:'Rakit huruf hijaiyah menjadi kosakata utuh.',how:['Lihat artinya.','Ketuk huruf sesuai urutan, dimulai dari huruf pertama (kanan).','Ketuk slot untuk menghapus huruf.']},
 {id:'speed',name:'Speed Challenge',sub:'Kilat 60 Detik',icon:'hourglass',secs:60,n:1,desc:'Benar atau salah? Jawab sebanyak mungkin dalam 60 detik.',how:['Nilai apakah arti yang ditampilkan sesuai.','Tekan BENAR atau SALAH.','Nilai: 100 per jawaban tepat, bonus sampai 50 bila cepat.']},
 {id:'boss',name:'Boss Battle',sub:'Lawan Penjaga',icon:'trophy',secs:25,n:8,desc:'Kalahkan monster penjaga sebelum nyawamu habis.',how:['Jawaban benar menyerang monster.','Jawaban salah atau waktu habis mengurangi satu dari tiga nyawa.','Enam serangan mengalahkan monster.']},
];

// Pecah kata Arab menjadi gugus (huruf + harakat) tanpa mengubah karakter apa pun.
export const clusters = w => w.match(/[^ً-ْٰ][ً-ْٰ]*/g)||[];
const NOJOIN='اأإآدذرزوؤةىءﻻ';
export function joinView(parts, hidden){ // tampilkan rumpang dengan sambungan huruf tetap benar
 return parts.map((p,i)=>{ if(hidden.includes(i)) return '<span class="gap">؟</span>';
  const prevHidden=hidden.includes(i-1), nextHidden=hidden.includes(i+1); let s=p;
  if(prevHidden && !NOJOIN.includes(parts[i-1][0]) && parts[i-1][0]!==' ' && p[0]!==' ') s='‍'+s;
  if(nextHidden && !NOJOIN.includes(p[0]) && parts[i+1][0]!==' ') s=s+'‍';
  return esc(s); }).join('');
}
const single = v => !v.ar.includes(' ');
const points = (left,total) => 100 + Math.round(50*Math.max(0,left)/total);
const wrongs = (v,key,n=3) => { const same=VOCAB.filter(x=>x.bab===v.bab&&x[key]!==v[key]); return sample(same,n).map(x=>x[key]); };

let timers=[];
export function stopGame(){ timers.forEach(clearInterval); timers.forEach(clearTimeout); timers=[]; }
const later=(f,ms)=>timers.push(setTimeout(f,ms));
function countdown(secs,onEnd){ const end=Date.now()+secs*1000; const bar=$('#tbar'), num=$('#tnum'); let id;
 const tick=()=>{const l=Math.max(0,(end-Date.now())/1000); if(bar){bar.style.width=l/secs*100+'%';bar.classList.toggle('low',l<secs*.3)} if(num)num.textContent=Math.ceil(l); if(l<=0){clearInterval(id);onEnd()}};
 id=setInterval(tick,100);timers.push(id);tick();
 return {left:()=>Math.max(0,(end-Date.now())/1000),stop:()=>clearInterval(id)}; }

export function gamePage(root,id){
 const g=GAMES.find(g=>g.id===id); if(!g){location.hash='#/world';return}
 stopGame();
 root.innerHTML=`<section class="intro scene g-${g.id}"><a class="back" href="#/world">Peta Permainan</a>
 <div class="intro-art"><img src="assets/ui/${g.icon}.webp" alt="" class="float">${charImg(load().char,'bounce')}</div>
 <div class="parch"><p class="kicker">${g.sub}</p><h1>${g.name}</h1><p>${g.desc}</p>
 <h2>Cara bermain</h2><ol>${g.how.map(h=>`<li>${h}</li>`).join('')}</ol>
 <div class="filters"><label>Bab <select id="fbab"><option value="0">Semua bab</option>${Object.entries(BAB).map(([k,v])=>`<option value="${k}">${esc(v.replace(/ \(.*/,''))}</option>`).join('')}</select></label>
 <label>Tingkat <select id="flv"><option value="">Semua</option><option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option></select></label></div>
 <p id="warn" class="warn" role="alert"></p><button class="btn big" id="start">Mulai Petualangan</button></div></section>`;
 $('#start').onclick=()=>{ const bab=+$('#fbab').value, lv=$('#flv').value; const items=pool(g.id,bab,lv);
  if(items.length < (g.id==='match'?5:g.id==='memory'?6:g.id==='boss'?8:g.id==='speed'?4:1)){ $('#warn').textContent='Soal untuk pilihan ini belum cukup. Pilih bab atau tingkat lain.'; return; }
  run(root,g,items); };
}
export function pool(id,bab,lv){
 let src = id==='sentence'?SENTENCES : id==='mystery'||id==='boss'?QUESTIONS : VOCAB;
 if(id==='picture') src=VOCAB.filter(v=>v.gambar);
 if(id==='letters'||id==='puzzle') src=VOCAB.filter(single);
 return src.filter(x=>(!bab||(typeof x.bab==='number'?x.bab===bab:x.bab===BAB[bab])) && (!lv||x.kesulitan===lv));
}

export function playQuest(root,bab,onDone){ stopGame(); run(root,GAMES.find(g=>g.id==='boss'),pool('boss',bab,''),{bab,onDone}); }
function run(root,g,items,quest){
 stopGame();
 const S={score:0,right:0,wrong:0,i:0,streak:0,log:[]};
 const total = g.id==='match'||g.id==='memory'?g.n : g.id==='speed'?0 : Math.min(g.n,items.length);
 const deck = g.id==='match'||g.id==='memory'||g.id==='speed'? items : sample(items,total);
 root.innerHTML=`<section class="play scene g-${g.id}"><header class="hud"><a class="back" href="${quest?'#/world':'#/world'}">Keluar</a><b>${g.name}</b><span id="prog"></span><span class="score">Skor <b id="score">0</b></span></header>
 <div class="timer"><div id="tbar"></div><span id="tnum"></span></div><div id="stage"></div><div id="buddy">${charImg(load().char)}</div><div id="fb" aria-live="polite"></div></section>`;
 if(quest){const b=$('.play .back');b.href='#/quest';b.onclick=e=>{e.preventDefault();stopGame();location.hash==='#/quest'?dispatchEvent(new HashChangeEvent('hashchange')):location.hash='#/quest'}}
 const stage=$('#stage'), buddy=$('#buddy img');
 const hud=()=>{$('#score').textContent=S.score;$('#prog').textContent=total?`${Math.min(S.i+1,total)} / ${total}`:`Tepat ${S.right}`};
 const react=ok=>{buddy.classList.remove('cheer','sad');void buddy.offsetWidth;buddy.classList.add(ok?'cheer':'sad');beep(ok)};
 const record=(ok,pts)=>{ ok?(S.right++,S.streak++):(S.wrong++,S.streak=0); S.score+=pts; const p=load(); save({correct:p.correct+(ok?1:0),xp:p.xp+pts,streak:Math.max(p.streak,S.streak)}); react(ok); hud(); };
 function feedback({ok,pts,answer,why,title}){
  const fb=$('#fb'); fb.className='show '+(ok?'ok':'no');
  fb.innerHTML=`<div class="fbcard">${charImg(load().char,ok?'cheer':'sad')}<div><h2>${title||(ok?'Hebat, benar!':'Belum tepat')}</h2><p class="ans">Jawaban: <strong>${tx(answer)}</strong></p><p>${tx(why)}</p><p class="pts">+${pts} poin</p><button class="btn" id="next">${ok?'Lanjut':'Sudah paham, lanjut'}</button></div></div>`;
  if(ok)confetti(30); $('#next').focus();
  $('#next').onclick=()=>{fb.className='';fb.innerHTML='';S.i++; S.over||S.i>=total?end():step()};
 }
 function end(){
  stopGame(); const p=load(), acc=S.right+S.wrong?Math.round(S.right/(S.right+S.wrong)*100):0;
  const rec=S.score>(p.best[g.id]||0);
  save({played:{...p.played,[g.id]:(p.played[g.id]||0)+1},best:{...p.best,[g.id]:Math.max(S.score,p.best[g.id]||0)},history:[{game:g.name,score:S.score,acc,at:Date.now()},...p.history].slice(0,30),perfect:p.perfect||(acc===100&&S.right>=5)});
  const won=S.hp<=0, good=g.id==='boss'?won:acc>=60; const stars=won?Math.max(1,S.lives):0; quest?.onDone(stars);
  root.innerHTML=`<section class="result scene g-${g.id}">${charImg(load().char,good?'victory':'sad')}<div class="parch"><p class="kicker">${g.id==='boss'?(won?'Monster dikalahkan!':'Monster masih bertahan'):g.name+' selesai'}</p>${quest?`<div class="stars" aria-label="${stars} bintang">${[0,1,2].map(i=>`<img src="assets/ui/star.webp" alt="" class="${i<stars?'':'off'}">`).join('')}</div>`:''}<h1>${S.score} poin</h1>${rec?'<p class="rec">Rekor baru di perangkat ini!</p>':''}
  <dl class="stats"><div><dt>Benar</dt><dd>${S.right}</dd></div><div><dt>Salah</dt><dd>${S.wrong}</dd></div><div><dt>Ketepatan</dt><dd>${acc}%</dd></div></dl>
  <p>${good?'Perjalananmu makin jauh. Pertahankan!':'Tidak apa-apa. Coba lagi, kata-katanya akan makin akrab.'}</p><button class="btn big" id="again">Main lagi</button> <a class="btn alt" href="${quest?'#/quest':'#/world'}" id="tomap">${quest?'Kembali ke Petualangan':'Peta Permainan'}</a></div></section>`;
  if(good)confetti(); $('#again').onclick=()=>run(root,g,items,quest); if(quest)$('#tomap').onclick=e=>{e.preventDefault();location.hash==='#/quest'?dispatchEvent(new HashChangeEvent('hashchange')):location.hash='#/quest'};
 }
 // Pilihan ganda dasar (dipakai dengan panggung berbeda oleh Picture, Mystery, dan Boss)
 function choices(el,opts,answer,secs,why,{mult=1,bonus=0,onDone}={}){
  el.innerHTML=opts.map(o=>`<button class="choice" data-v="${esc(o)}">${tx(o)}</button>`).join('');
  let done=false; const t=countdown(secs,()=>finish(null));
  function finish(v){ if(done)return;done=true;t.stop(); const ok=v===answer; const pts=ok?points(t.left(),secs)*mult+bonus:0;
   $$('.choice',el).forEach(b=>{b.disabled=true;if(b.dataset.v===answer)b.classList.add('right');else if(b.dataset.v===v)b.classList.add('wrong')});
   record(ok,pts); onDone?.(); later(()=>feedback({ok,pts,answer,why,title:v===null?'Waktu habis':undefined}),600); }
  $$('.choice',el).forEach(b=>b.onclick=()=>finish(b.dataset.v));
 }
 const M={
  picture(v){ stage.innerHTML=`<div class="frame"><div class="pic">${picture(v.gambar)}<div class="tiles">${'<i></i>'.repeat(9)}</div></div></div><div class="choices four"></div>`;
   shuffle($$('.tiles i')).forEach((t,i)=>later(()=>t.classList.add('gone'),250+i*500));
   const same=VOCAB.filter(x=>x.gambar&&x.ar!==v.ar&&x.bab===v.bab); const others=sample(same.length>=3?same:VOCAB.filter(x=>x.gambar&&x.ar!==v.ar),3).map(x=>x.ar);
   choices($('.choices'),shuffle([v.ar,...others]),v.ar,g.secs,`${v.ar} berarti ${v.arti}.`,{onDone:()=>$$('.tiles i').forEach(t=>t.classList.add('gone'))}); },
  boss(q){ S.hp??=6; S.lives??=3; const k=quest?quest.bab-1:S.mon??=Math.random()*4|0;
   stage.innerHTML=`<div class="duelboss"><div class="mon">${monster(k)}<div class="hp" role="meter" aria-valuenow="${S.hp}" aria-valuemax="6" aria-label="Tenaga monster"><div style="width:${S.hp/6*100}%"></div></div></div><div class="hearts" aria-label="Nyawa ${S.lives}">${[0,1,2].map(i=>`<i class="${i<S.lives?'':'off'}"></i>`).join('')}</div></div><div class="question">${tx(q.pertanyaan)}</div><div class="choices four"></div>`;
   choices($('.choices'),shuffle(q.pilihan),q.jawaban,g.secs,q.penjelasan,{onDone:()=>{const ok=!!$('.choice.right')&&!$('.choice.wrong')&&S.right>(S.seen||0); S.seen=S.right; if(ok)S.hp--;else S.lives--;
     $('.mon svg').classList.add(ok?'hit':'attack'); $('.hp div').style.width=S.hp/6*100+'%'; $$('.hearts i').forEach((h,i)=>h.classList.toggle('off',i>=S.lives)); S.over=S.hp<=0||S.lives<=0}}); },
  memory(){ const set=[]; for(const v of shuffle(deck)){ if(!set.some(x=>x.arti===v.arti||x.ar===v.ar))set.push(v); if(set.length===6)break }
   const cards=shuffle(set.flatMap(v=>[{v,side:'ar'},{v,side:'id'}]));
   stage.innerHTML=`<p class="clue">Temukan enam pasangan</p><div class="memory">${cards.map((c,i)=>`<button class="card" data-i="${i}" aria-label="Kartu ${i+1}, tertutup"><span class="back-face"><img src="assets/ui/star.webp" alt=""></span><span class="front-face">${c.side==='ar'?`<span class="ar" dir="rtl" lang="ar">${esc(c.v.ar)}</span>`:c.v.gambar?picture(c.v.gambar)+`<small>${esc(c.v.arti)}</small>`:`<b>${esc(c.v.arti)}</b>`}</span></button>`).join('')}</div>`;
   let open=[],found=0,miss=0,done=false; const t=countdown(g.secs,()=>finish());
   $$('.card').forEach(el=>el.onclick=()=>{ if(done||open.length===2||el.classList.contains('open'))return; el.classList.add('open'); el.setAttribute('aria-label',el.querySelector('.front-face').textContent||'terbuka'); open.push(el); if(open.length<2)return;
     const [x,y]=open.map(e=>cards[e.dataset.i]);
     if(x.v.id===y.v.id){open.forEach(e=>e.classList.add('found'));open=[];found++;react(true);if(found===6)later(finish,600)}
     else{miss++;beep(false);later(()=>{open.forEach(e=>e.classList.remove('open'));open=[]},1100)} });
   function finish(){ if(done)return;done=true;t.stop(); const ok=found===6; const pts=Math.max(0,found*20-Math.max(0,miss-4)*5)+(ok?Math.round(50*t.left()/g.secs):0); record(ok,pts);
    feedback({ok,pts,title:ok?'Semua kartu berpasangan!':'Waktu habis',answer:`${found} dari 6 pasangan`,why:set.map(v=>`${v.ar} = ${v.arti}`).join('; ')}); } },
  letters(v){ const parts=clusters(v.ar); const start=v.ar.startsWith('ال')&&parts.length>4?2:0;
   const h=start+(Math.random()*(parts.length-start)|0); const ans=parts[h];
   const others=sample([...new Set(VOCAB.flatMap(x=>clusters(x.ar)))].filter(c=>c!==ans&&c.trim()&&c[0]!==ans[0]),3);
   const variant=['َ','ِ','ُ'].map(m=>ans[0]+m).find(c=>c!==ans&&ans.length>1);
   if(variant)others[0]=variant;
   stage.innerHTML=`<p class="clue">Artinya: <b>${esc(v.arti)}</b></p><div class="scroll ar" dir="rtl" lang="ar">${joinView(parts,[h])}</div><div class="choices runes"></div>`;
   choices($('.choices'),shuffle([ans,...others]),ans,g.secs,`Kata lengkapnya ${v.ar} (${v.arti}).`); },
  mystery(){ const kinds=shuffle(['biasa','biasa','biasa','biasa','biasa','bonus','bonus','ganda','ganda']);
   S.opened ||= []; stage.innerHTML=`<p class="clue">Pilih satu peti</p><div class="boxes">${kinds.map((_,i)=>`<button class="box" data-i="${i}" ${S.opened.includes(i)?'disabled':''} aria-label="Peti ${i+1}"><img src="assets/ui/${i%2?'gift':'chest'}.webp" alt=""><span>${i+1}</span></button>`).join('')}</div>`;
   $('#tbar').style.width='100%';$('#tnum').textContent='';
   S.kinds ||= kinds;
   $$('.box').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;S.opened.push(i);const k=S.kinds[i],q=deck[S.i];
    stage.innerHTML=`<div class="reveal k-${k}">${k==='bonus'?'Tantangan Bonus +50':k==='ganda'?'Poin Ganda ×2':'Soal Petualang'}</div><div class="question">${tx(q.pertanyaan)}</div><div class="choices four"></div>`;
    choices($('.choices'),shuffle(q.pilihan),q.jawaban,g.secs,q.penjelasan,{mult:k==='ganda'?2:1,bonus:k==='bonus'?50:0})}); },
  puzzle(v){ const parts=clusters(v.ar); const tiles=shuffle(parts.map((c,i)=>({c,i}))); const picked=[];
   stage.innerHTML=`<p class="clue">Rakit kata yang berarti <b>${esc(v.arti)}</b></p><div class="slots" dir="rtl"></div><div class="preview ar" dir="rtl" lang="ar"></div><div class="letters" dir="rtl"></div>`;
   let done=false; const t=countdown(g.secs,()=>check(true));
   const draw=()=>{ $('.slots').innerHTML=parts.map((_,k)=>`<button class="slot ar" data-k="${k}">${picked[k]?esc(picked[k].c):''}</button>`).join('');
    $('.preview').textContent=picked.map(p=>p.c).join('');
    $('.letters').innerHTML=tiles.map(t=>`<button class="tile ar" data-i="${t.i}" ${picked.includes(t)?'disabled':''}>${esc(t.c)}</button>`).join('');
    $$('.tile').forEach(b=>b.onclick=()=>{picked.push(tiles.find(t=>t.i==b.dataset.i));draw();if(picked.length===parts.length)check()});
    $$('.slot').forEach(b=>b.onclick=()=>{if(!done&&picked[b.dataset.k]){picked.splice(+b.dataset.k,1);draw()}}); };
   function check(timeout){ if(done)return;done=true;t.stop(); const ok=picked.map(p=>p.c).join('')===v.ar; const pts=ok?points(t.left(),g.secs):0; record(ok,pts); later(()=>feedback({ok,pts,answer:v.ar,why:`${v.ar} berarti ${v.arti}.`,title:timeout?'Waktu habis':undefined}),500); }
   draw(); },
  sentence(s){ const words=s.ar.split(' '); let bank=shuffle(words.map((w,i)=>({w,i}))); if(bank.every((b,i)=>b.i===i))bank.reverse(); const line=[];
   stage.innerHTML=`<p class="clue">${esc(s.arti)}</p><div class="bridge" dir="rtl" aria-label="Jembatan kalimat"></div><div class="wordbank" dir="rtl"></div><button class="btn" id="check">Periksa Kalimat</button>`;
   let done=false; const t=countdown(g.secs,()=>check(true));
   const put=(i,at=line.length)=>{const it=bank.find(b=>b.i===i);const k=line.indexOf(it);if(k>=0)line.splice(k,1);line.splice(at,0,it);draw()};
   function draw(){ $('.bridge').innerHTML=line.map(b=>`<button class="plank ar" data-i="${b.i}">${esc(b.w)}</button>`).join('')||'<span class="hint">Letakkan kata di sini</span>';
    $('.wordbank').innerHTML=bank.filter(b=>!line.includes(b)).map(b=>`<button class="plank ar" data-i="${b.i}">${esc(b.w)}</button>`).join('');
    $$('.plank').forEach(el=>drag(el,(target)=>{ if(done)return; const i=+el.dataset.i, inLine=!!el.closest('.bridge');
      if(target===null){ if(inLine){line.splice(line.findIndex(b=>b.i===i),1);draw()}else put(i); return }
      if(target.closest?.('.bridge')){const over=target.closest('.plank');const at=over?line.findIndex(b=>b.i===+over.dataset.i):line.length;put(i,Math.max(0,at))}
      else if(target.closest?.('.wordbank')&&inLine){line.splice(line.findIndex(b=>b.i===i),1);draw()} })); }
   function check(timeout){ if(done)return; if(!timeout&&line.length<words.length){$('.clue').classList.add('shake');return} done=true;t.stop();
    const got=line.map(b=>b.w), alt=[words[1],words[0],...words.slice(2)]; // fi'il–fa'il atau fa'il–fi'il
    const ok=got.join(' ')===s.ar||got.join(' ')===alt.join(' '); const pts=ok?points(t.left(),g.secs):0; record(ok,pts);
    feedback({ok,pts,answer:s.ar,why:`${s.arti} Pola buku: fi'il (kata kerja) lalu fa'il (pelaku).`,title:timeout?'Waktu habis':undefined}); }
   $('#check').onclick=()=>check(false); draw(); },
  match(){ const set=[]; for(const v of shuffle(deck)){ if(!set.some(x=>x.arti===v.arti||x.ar===v.ar))set.push(v); if(set.length===5)break }
   stage.innerHTML=`<p class="clue">Jodohkan lima pasangan</p><div class="match"><div class="col">${shuffle(set).map(v=>`<button class="stone ar" dir="rtl" data-side="a" data-id="${v.id}">${esc(v.ar)}</button>`).join('')}</div><div class="col">${shuffle(set).map(v=>`<button class="stone" data-side="b" data-id="${v.id}">${esc(v.arti)}</button>`).join('')}</div></div>`;
   let sel=null,found=0,miss=0,done=false; const t=countdown(g.secs,()=>finish());
   const tryPair=(a,b)=>{ if(a.dataset.id===b.dataset.id){[a,b].forEach(x=>{x.disabled=true;x.classList.add('right');x.classList.remove('sel')});found++;react(true);if(found===5)later(finish,500)}else{miss++;react(false);[a,b].forEach(x=>{x.classList.add('wrong');x.classList.remove('sel');later(()=>x.classList.remove('wrong'),500)})} };
   $$('.stone').forEach(el=>drag(el,target=>{ if(done||el.disabled)return; const o=target?.closest?.('.stone');
     if(o&&o!==el&&!o.disabled&&o.dataset.side!==el.dataset.side){sel?.classList.remove('sel');sel=null;tryPair(el,o);return}
     if(sel&&sel.dataset.side!==el.dataset.side){const s=sel;sel=null;tryPair(s,el)}else{sel?.classList.remove('sel');sel=sel===el?null:el;sel?.classList.add('sel')} }));
   function finish(){ if(done)return;done=true;t.stop(); const ok=found===5; const pts=Math.max(0,found*20-miss*5)+(ok?Math.round(50*t.left()/g.secs):0); record(ok,pts);
    feedback({ok,pts,title:ok?'Semua pasangan ditemukan!':'Ronde selesai',answer:`${found} dari 5 pasangan`,why:set.map(v=>`${v.ar} = ${v.arti}`).join('; ')}); } },
  speed(){ const missed=[]; let shownAt;
   stage.innerHTML=`<div class="speedcard"></div><div class="tf"><button class="btn yes" data-v="1">BENAR</button><button class="btn nope" data-v="0">SALAH</button></div><p id="flashmsg" aria-live="polite"></p>`;
   let q, last; const next=()=>{ let v; do v=deck[Math.random()*deck.length|0]; while(v===last); last=v; const truth=Math.random()<.5; q={v,truth,shown:truth?v.arti:wrongs(v,'arti',1)[0]}; shownAt=Date.now(); $('.speedcard').innerHTML=`<div class="ar big" dir="rtl">${esc(v.ar)}</div><p>artinya <b>${esc(q.shown)}</b>?</p>`; };
   let locked=false; $$('.tf button').forEach(b=>b.onclick=()=>{ if(locked)return; const ok=(b.dataset.v==='1')===q.truth; const pts=ok?points(5-(Date.now()-shownAt)/1000,5):0; record(ok,pts); if(!ok)missed.push(q.v);
     $('#flashmsg').className=ok?'ok':'no'; $('#flashmsg').innerHTML=tx(`${ok?'Tepat':'Keliru'}: ${q.v.ar} = ${q.v.arti}`); locked=true; later(()=>{locked=false;next()},ok?350:1400); });
   countdown(g.secs,()=>{ const uniq=[...new Set(missed)]; $('#fb').className='show ok'; $('#fb').innerHTML=`<div class="fbcard"><div><h2>Waktu habis</h2><p>${uniq.length?'Kata yang perlu diulang:':'Tidak ada yang keliru.'}</p><ul>${uniq.map(v=>`<li>${tx(v.ar+' = '+v.arti)}</li>`).join('')}</ul><button class="btn" id="next">Lihat hasil</button></div></div>`; $$('.tf button').forEach(b=>b.disabled=true); $('#next').onclick=end; }); next(); },
 };
 function step(){ stopGame(); hud(); M[g.id](deck[S.i]); }
 step();
}
// Seret atau ketuk (mouse & sentuh). cb(null) = ketuk; cb(elemen) = dilepas di atas elemen.
function drag(el,cb){
 let sx,sy,moved,on=false;
 el.onpointerdown=e=>{on=true;moved=false;sx=e.clientX;sy=e.clientY;el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(!on)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.hypot(dx,dy)>8)moved=true;if(moved){el.style.transform=`translate(${dx/zoom()}px,${dy/zoom()}px)`;el.style.zIndex=9}};
 el.onpointerup=e=>{if(!on)return;on=false;el.style.transform='';el.style.zIndex='';if(!moved)return cb(null);el.style.pointerEvents='none';const t=document.elementFromPoint(e.clientX,e.clientY);el.style.pointerEvents='';if(t)cb(t)};
 el.onpointercancel=()=>{on=false;el.style.transform=''};
 el.onclick=e=>{if(e.detail===0)cb(null)}; // keyboard
}
