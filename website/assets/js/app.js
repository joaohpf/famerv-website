(async()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let uid=0;

/* ---------- produtos em SVG ---------- */
const COL={azul:['#0b5fd1','#08306e'],amarela:['#ffc72c','#07142f'],branca:['#f7f7f4','#0b5fd1'],marinho:['#0a1f4a','#ffc72c']};
const IMG={aaa:'img/aaa.webp',arara:'img/arara.webp',caninde:'img/caninde.webp',cianose:'img/cianose.webp',store:'img/store.webp'};
function art(p,c,back){
  if(back)return `<text x="150" y="128" text-anchor="middle" font-family="Anton" font-size="34" fill="${c[1]}">FAMERV</text><text x="150" y="232" text-anchor="middle" font-family="Anton" font-size="108" fill="${c[1]}">${p.num||26}</text>`;
  if(p.print==='num')return `<text x="150" y="122" text-anchor="middle" font-family="Anton" font-size="26" fill="${c[1]}">MEDICINA</text><text x="150" y="214" text-anchor="middle" font-family="Anton" font-size="84" fill="${c[1]}">${p.num||26}</text>`;
  const s=p.print==='arara'?118:86;return `<image href="${IMG[p.print]}" x="${150-s/2}" y="${p.print==='arara'?82:92}" width="${s}" height="${s}"/>`;
}
function svg(p,color,back){
  const c=COL[color]||COL.azul,id='g'+(++uid),st=`stroke="${c[1]}" stroke-opacity=".35" stroke-dasharray="4 4" fill="none" stroke-width="1.6"`;
  const sh=`<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>`;
  let b='';
  if(p.type==='tee'){const d='M95 28C110 44 190 44 205 28L262 52 292 118 250 136 238 110 238 300 62 300 62 110 50 136 8 118 38 52Z';
    b=`<path d="${d}" fill="${c[0]}" stroke="#07142f" stroke-width="3"/><path d="${d}" fill="url(#${id})"/><path d="${back?'M95 28C120 36 180 36 205 28':'M95 28C110 50 190 50 205 28'}" stroke="${c[1]}" stroke-width="7" fill="none"/><path d="M68 290H232M24 112 56 126M276 112 244 126" ${st}/>${art(p,c,back)}`}
  else if(p.type==='tank'){const d='M100 24C108 72 192 72 200 24L224 28C222 82 236 100 248 118L248 300H52V118C64 100 78 82 76 28Z';
    b=`<path d="${d}" fill="${c[0]}" stroke="#07142f" stroke-width="3"/><path d="${d}" fill="url(#${id})"/><path d="M100 24C108 72 192 72 200 24" stroke="${c[1]}" stroke-width="7" fill="none"/><path d="M58 290H242" ${st}/>${art(p,c,back)}`}
  else if(p.type==='hoodie'){const d='M92 40H208L262 62 298 272 262 280 240 150V300H60V150L38 280 2 272 38 62Z';
    b=`<path d="${d}" fill="${c[0]}" stroke="#07142f" stroke-width="3"/><path d="${d}" fill="url(#${id})"/><path d="M98 42C96 2 204 2 202 42 182 64 118 64 98 42Z" fill="${c[0]}" stroke="#07142f" stroke-width="3"/><path d="M132 60V108M168 60V108" stroke="${c[1]}" stroke-width="3"/><path d="M96 226H204L216 284H84Z" fill="none" stroke="#07142f" stroke-width="2.5"/><path d="M66 292H234" ${st}/>${art({...p,print:p.print},c,back)}`}
  else if(p.type==='cap'){b=`<path d="M58 196C58 86 242 86 242 196Z" fill="${c[0]}" stroke="#07142f" stroke-width="3"/><path d="M58 196C58 86 242 86 242 196Z" fill="url(#${id})"/><path d="M150 92V196M104 104C96 140 96 170 100 196M196 104C204 140 204 170 200 196" ${st}/><circle cx="150" cy="92" r="7" fill="${c[1]}"/><path d="M50 196C110 214 190 214 250 196L292 222C210 262 92 262 8 222Z" fill="${c[1]}" stroke="#07142f" stroke-width="3"/><image href="${IMG.arara}" x="114" y="128" width="72" height="66"/>`}
  else if(p.type==='flag'){b=`<rect x="20" y="20" width="10" height="290" fill="#5b6273"/><path d="M30 40C110 20 180 70 290 44V214C180 240 110 190 30 210Z" fill="${c[0]}" stroke="#07142f" stroke-width="3"/><path d="M30 40C110 20 180 70 290 44V214C180 240 110 190 30 210Z" fill="url(#${id})"/><image href="${IMG.caninde}" x="104" y="58" width="112" height="112"/>`}
  else if(p.type==='ticket'){b=`<g transform="rotate(-8 150 160)"><path d="M30 90H270V140A20 20 0 0 0 270 180V230H30V180A20 20 0 0 0 30 140Z" fill="${c[0]}" stroke="#07142f" stroke-width="3"/><path d="M30 90H270V140A20 20 0 0 0 270 180V230H30V180A20 20 0 0 0 30 140Z" fill="url(#${id})"/><path d="M200 96V224" ${st}/><text x="115" y="150" text-anchor="middle" font-family="Anton" font-size="40" fill="${c[1]}">FESTA</text><text x="115" y="196" text-anchor="middle" font-family="Anton" font-size="30" fill="${c[1]}">FAMERV</text><image href="${IMG.arara}" x="208" y="128" width="56" height="56"/></g>`}
  else if(p.type==='lanyard'){b=`<path d="M70 20C70 150 120 210 150 230C180 210 230 150 230 20" fill="none" stroke="${c[0]}" stroke-width="26" stroke-linecap="round"/><path d="M70 20C70 150 120 210 150 230C180 210 230 150 230 20" fill="none" stroke="#07142f" stroke-width="2" stroke-dasharray="6 6"/><rect x="132" y="222" width="36" height="22" fill="#9aa0ab" stroke="#07142f" stroke-width="3"/><rect x="104" y="244" width="92" height="64" fill="#fff" stroke="#07142f" stroke-width="3"/><image href="${IMG.aaa}" x="128" y="250" width="44" height="44"/>`}
  else if(p.type==='cup'){b=`<path d="M86 50H214L198 296H102Z" fill="${c[0]}" stroke="#07142f" stroke-width="3"/><path d="M86 50H214L198 296H102Z" fill="url(#${id})"/><rect x="78" y="36" width="144" height="22" fill="${c[1]}" stroke="#07142f" stroke-width="3"/><image href="${IMG.cianose}" x="108" y="120" width="84" height="84"/>`}
  return `<svg viewBox="0 0 300 320" role="img" aria-label="${esc(p.name)}">${sh}${b}</svg>`;
}
const API=window.FamervAPI,LIVE=API.isLive(),CFG=window.FAMERV_CONFIG||{},BAG_KEY=CFG.CART_STORAGE_KEY||'famerv-bag';
let user=null;try{user=await API.auth.me()}catch(err){console.error('[FAMERV] sessão:',err)}
let PLANS=[],PARTNERS=[];try{[PLANS,PARTNERS]=await Promise.all([API.membership.plans(),API.membership.partners()])}catch(err){console.error('[FAMERV] sócio:',err)}
const memberOn=()=>!!(user&&user.membership&&user.membership.status==='active'),planOf=id=>PLANS.find(p=>p.id===id);
let P=[],pErr=false;try{P=await API.getProducts()}catch(err){pErr=true;console.error('[FAMERV] produtos:',err)}
const byId=id=>P.find(p=>p.id===id);

/* ---------- toast ---------- */
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400)};

/* ---------- header ---------- */
const top=$('#top'),nav=$('#nav'),mb=$('#menuBtn');
mb.addEventListener('click',()=>{const o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o);mb.textContent=o?'Fechar':'Menu';top.classList.add('solid')});
nav.addEventListener('click',e=>{if(e.target.tagName==='A'){nav.classList.remove('open');mb.setAttribute('aria-expanded',false);mb.textContent='Menu'}});

/* ---------- hero carrossel ---------- */
const hero=$('#inicio'),slides=[...hero.querySelectorAll('.slide')],tabs=[...hero.querySelectorAll('.hctl button')];let si=0,sT=0,paused=false;const DUR=6500;
function go(n){si=(n+slides.length)%slides.length;slides.forEach((s,i)=>s.classList.toggle('on',i===si));tabs.forEach((b,i)=>{b.classList.toggle('on',i===si);b.setAttribute('aria-selected',i===si);b.querySelector('i').style.width=i<si?'calc(100% - 6px)':'0'});hero.dataset.s=si;sT=0}
tabs.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
hero.addEventListener('pointerenter',()=>paused=true);hero.addEventListener('pointerleave',()=>paused=false);
hero.addEventListener('focusin',()=>paused=true);hero.addEventListener('focusout',()=>paused=false);
let sx=null;hero.addEventListener('pointerdown',e=>sx=e.clientX);hero.addEventListener('pointerup',e=>{if(sx!==null&&Math.abs(e.clientX-sx)>50)go(si+(e.clientX<sx?1:-1));sx=null});
hero.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(si+1);if(e.key==='ArrowLeft')go(si-1)});

/* ---------- manifesto palavras ---------- */
const wordsEl=$('#words');const blue=['medicina','time,','família','ritmo'];
wordsEl.innerHTML=wordsEl.textContent.split(' ').map(w=>`<span class="${blue.includes(w)?'b':''}">${esc(w)}</span>`).join(' ');
const wsp=$$('#words span');

/* ---------- bandeira (tecido) ---------- */
const fc=$('#flag'),fx=fc.getContext('2d'),src=document.createElement('canvas'),sxx=src.getContext('2d');let fW=0,fH=0,flagVis=false;const badgeImg=new Image();badgeImg.src=IMG.caninde;
function paintSrc(){const W=src.width=1400,H=src.height=800;sxx.fillStyle='#0b5fd1';sxx.fillRect(0,0,W,H);sxx.fillStyle='#ffc72c';
  for(let i=-2;i<14;i+=2){sxx.beginPath();sxx.moveTo(i*120,0);sxx.lineTo(i*120+120,0);sxx.lineTo(i*120-200,H);sxx.lineTo(i*120-320,H);sxx.fill()}
  sxx.fillStyle='#07142f';sxx.fillRect(0,H*.78,W,H*.22);sxx.fillStyle='#ffc72c';sxx.font='160px Anton, Impact';sxx.textAlign='center';sxx.fillText('VAI CANINDÉ',W/2,H*.97);
  sxx.beginPath();sxx.arc(W/2,H*.4,250,0,7);sxx.fillStyle='#07142f';sxx.fill();if(badgeImg.complete&&badgeImg.naturalWidth)sxx.drawImage(badgeImg,W/2-240,H*.4-240,480,480)}
badgeImg.onload=paintSrc;document.fonts&&document.fonts.ready.then(paintSrc);paintSrc();
function sizeFlag(){const r=fc.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);fW=fc.width=r.width*d;fH=fc.height=r.height*d}
const fro=new ResizeObserver(sizeFlag);fro.observe(fc);
function drawFlag(t){fx.clearRect(0,0,fW,fH);const pole=fW*.06,fw=fW*.86,fh=Math.min(fH*.82,fw*.57),y0=(fH-fh)/2,step=Math.max(3,Math.round(fW/300));
  fx.fillStyle='#c9ccd6';fx.fillRect(pole-6,y0-30,10,fH-y0+20);
  for(let x=0;x<fw;x+=step){const k=x/fw,ph=x*.011-t*3.2,amp=fh*.07*k,dy=Math.sin(ph)*amp+Math.sin(ph*.5+1)*amp*.4,sh=Math.cos(ph);
    fx.drawImage(src,k*src.width,0,src.width*step/fw+1,src.height,pole+x,y0+dy,step+1,fh);
    fx.fillStyle=sh>0?`rgba(255,255,255,${sh*.16*k+.02})`:`rgba(0,0,0,${-sh*.34*k})`;fx.fillRect(pole+x,y0+dy,step+1,fh)}}
new IntersectionObserver(es=>es.forEach(e=>flagVis=e.isIntersecting)).observe(fc);

/* ---------- bateria: sequenciador ---------- */
const INST=[['Surdo',[0,8]],['Caixa',[2,4,6,10,12,14,15]],['Repique',[3,7,11,13]],['Tamborim',[0,3,6,8,11,14]]];
const pat=INST.map(r=>Array.from({length:16},(_,i)=>r[1].includes(i)));
$('#seq').innerHTML=INST.map((r,ri)=>`<div class="row"><b>${r[0]}</b>${pat[ri].map((on,i)=>`<button class="cell${on?' on':''}" data-r="${ri}" data-i="${i}" aria-pressed="${on}" aria-label="${r[0]}, tempo ${i+1}"></button>`).join('')}</div>`).join('');
$('#seq').addEventListener('click',e=>{const b=e.target.closest('.cell');if(!b)return;const r=+b.dataset.r,i=+b.dataset.i;pat[r][i]=!pat[r][i];b.classList.toggle('on',pat[r][i]);b.setAttribute('aria-pressed',pat[r][i])});
let ac=null,sound=false,bpm=112,step=-1,nextT=0,beatVis=false;const cells=$$('.cell'),labs=$$('.row b'),beatImg=$('#beatImg'),beatWord=$('.beatword');
$('#bpm').addEventListener('input',e=>{bpm=+e.target.value;$('#bpmV').textContent=bpm});
$('#soundBtn').addEventListener('click',async e=>{try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();await ac.resume();sound=!sound;e.currentTarget.setAttribute('aria-pressed',sound);e.currentTarget.textContent=sound?'Desativar som':'Ativar som'}catch(err){toast('Seu navegador bloqueou o áudio')}});
function hit(r){if(!sound||!ac)return;const t=ac.currentTime,g=ac.createGain();g.connect(ac.destination);
  if(r===0||r===2){const o=ac.createOscillator();o.frequency.setValueAtTime(r?220:95,t);o.frequency.exponentialRampToValueAtTime(r?140:45,t+.25);g.gain.setValueAtTime(r?.35:.9,t);g.gain.exponentialRampToValueAtTime(.001,t+(r?.18:.45));o.connect(g);o.start(t);o.stop(t+.5)}
  else{const n=ac.createBufferSource(),b=ac.createBuffer(1,ac.sampleRate*.2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;n.buffer=b;const f=ac.createBiquadFilter();f.type='highpass';f.frequency.value=r===1?1800:5200;n.connect(f);f.connect(g);g.gain.setValueAtTime(r===1?.32:.22,t);g.gain.exponentialRampToValueAtTime(.001,t+(r===1?.14:.05));n.start(t);n.stop(t+.2)}}
new IntersectionObserver(es=>es.forEach(e=>beatVis=e.isIntersecting),{threshold:.2}).observe($('#cianose'));
function tickBeat(now){if(!beatVis&&!sound)return;if(now<nextT)return;nextT=now+60000/bpm/4;step=(step+1)%16;
  cells.forEach(c=>c.classList.toggle('now',+c.dataset.i===step));
  pat.forEach((r,ri)=>{if(r[step]){hit(ri);labs[ri].classList.add('hit');setTimeout(()=>labs[ri].classList.remove('hit'),110)}});
  if(pat[0][step]){beatImg.style.transform='scale(1.08) rotate(-3deg)';beatWord.style.transform='scale(1.05)';setTimeout(()=>{beatImg.style.transform='';beatWord.style.transform=''},120)}}

/* ---------- featured 3D ---------- */
const feat=$('#colecao'),tee=$('#tee3d');const fp=P.find(p=>p.big)||P[0]||{id:'',name:'',colors:['azul'],price:0,type:'tee',print:'arara'};let fColor=fp.colors[0];
function paintFeat(){$('#teeF').innerHTML=svg(fp,fColor);$('#teeB').innerHTML=svg(fp,fColor,true)}
$('#fSw').innerHTML=fp.colors.map(c=>`<button data-c="${c}" style="background:${COL[c][0]}" aria-label="Cor ${c}" aria-pressed="${c===fColor}"></button>`).join('');
$('#fSw').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fColor=b.dataset.c;$$('#fSw button').forEach(x=>x.setAttribute('aria-pressed',x===b));paintFeat()});
$('#fPrice').textContent=brl(fp.price);paintFeat();
{const a=byId('moletom')||P[1],b=byId('bone')||P[2];if(a)$('#sideA').innerHTML=svg(a,a.colors.includes('marinho')?'marinho':a.colors[0]);if(b)$('#sideB').innerHTML=svg(b,b.colors.includes('amarela')?'amarela':b.colors[0])}
$('#fAdd').addEventListener('click',()=>fp.id?openP(fp.id,fColor):(location.hash='#produtos'));

/* ---------- loja: carrossel de abertura ---------- */
if(fp.id){$('#cutTee').insertAdjacentHTML('afterbegin',svg(fp,fp.colors.includes('amarela')?'amarela':fp.colors[0]));$('#l2Name').innerHTML=esc(fp.name).replace(' ','<br>');$('#l2Price').textContent=brl(fp.price)}
function carousel(root,DUR){
  const sl=[...root.querySelectorAll('.slide')],tb=[...root.querySelectorAll('.hctl button')];let i=0,t=0,hold=false;
  const go=n=>{i=(n+sl.length)%sl.length;t=0;sl.forEach((s,k)=>s.classList.toggle('on',k===i));tb.forEach((b,k)=>{b.classList.toggle('on',k===i);b.setAttribute('aria-selected',k===i);b.querySelector('i').style.width=k<i?'calc(100% - 6px)':'0'});root.dataset.s=i};
  tb.forEach((b,k)=>b.addEventListener('click',()=>go(k)));
  root.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hold=true});root.addEventListener('pointerleave',()=>hold=false);
  root.addEventListener('focusin',()=>hold=true);root.addEventListener('focusout',()=>hold=false);
  let x0=null;root.addEventListener('pointerdown',e=>x0=e.clientX);root.addEventListener('pointerup',e=>{if(x0!==null&&Math.abs(e.clientX-x0)>50)go(i+(e.clientX<x0?1:-1));x0=null});
  root.addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1)});
  return{go,reset:()=>go(0),tick(dt,active){if(hold||RM||!active)return;t+=dt;tb[i].querySelector('i').style.width=`calc(${Math.min(100,t/DUR*100)}% - 6px)`;if(t>DUR)go(i+1)}};
}
const lc=carousel($('#streets'),6000);
const finfos=$$('.finfo');let mx=0,my=0;addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});

/* ---------- loja ---------- */
const cats=['Todos',...new Set(P.map(p=>p.cat)),'Coleções especiais'];let cat='Todos',sort='dest';
$('#cats').innerHTML=cats.map(c=>`<button class="chip" aria-pressed="${c===cat}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
$('#cats').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;cat=b.dataset.c;$$('#cats .chip').forEach(x=>x.setAttribute('aria-pressed',x===b));renderGrid()});
$('#sort').addEventListener('change',e=>{sort=e.target.value;renderGrid()});
function renderGrid(){let l=P.filter(p=>cat==='Todos'||p.cat===cat||(cat==='Coleções especiais'&&p.special));
  if(sort!=='dest')l=[...l].sort((a,b)=>sort==='asc'?a.price-b.price:b.price-a.price);
  const showBig=cat==='Todos'&&sort==='dest';
  $('#grid').innerHTML=l.length?l.map(p=>`<button class="prod${showBig&&p.big?' big':''} rv" data-id="${p.id}">${p.special?'<span class="flag">Coleção especial</span>':''}<div class="pic">${svg(p,p.colors[0])}</div><div class="lab"><span>${esc(p.name)}<span class="cat">${esc(p.cat)} · ${p.colors.length} ${p.colors.length>1?'cores':'cor'}</span></span><span>${brl(p.price)}</span></div></button>`).join(''):`<p class="empty">${pErr?'Não foi possível carregar os produtos agora. Tente de novo em instantes.':'Nenhuma peça nesta categoria por enquanto.'}</p>`;
  $$('#grid .rv').forEach(el=>rio.observe(el))}
$('#grid').addEventListener('click',e=>{const b=e.target.closest('.prod');if(b)openP(b.dataset.id)});

const pd=$('#pd');let sel={};
function openP(id,color){const p=byId(id);sel={id,color:color||p.colors[0],size:p.sizes.length===1?p.sizes[0]:null,qty:1};drawP();try{pd.showModal()}catch(e){pd.setAttribute('open','')}}
function drawP(){const p=byId(sel.id);
  pd.innerHTML=`<div class="pm"><div class="pic">${svg(p,sel.color)}<button class="x" data-a="close" aria-label="Fechar">×</button></div><div class="body">
  <span class="note">${esc(p.cat)} · peça demonstrativa</span><h3>${esc(p.name)}</h3><p style="font-size:24px;font-weight:900;margin:0">${brl(p.price)} <span class="note" style="font-weight:500">preço demonstrativo</span></p>
  <div><b>Cor: ${esc(sel.color)}</b><div class="opt" style="margin-top:8px">${p.colors.map(c=>`<button class="sw" data-a="color" data-v="${c}" aria-pressed="${c===sel.color}" aria-label="${c}" style="background:${COL[c][0]}"></button>`).join('')}</div></div>
  <div><b>Tamanho</b><div class="opt" style="margin-top:8px">${p.sizes.map(s=>`<button data-a="size" data-v="${s}" aria-pressed="${s===sel.size}">${s}</button>`).join('')}</div></div>
  <div><b>Quantidade</b><div style="margin-top:8px"><span class="qty"><button data-a="minus" aria-label="Menos">−</button><span>${sel.qty}</span><button data-a="plus" aria-label="Mais">+</button></span></div></div>
  <p id="pErr" class="note" style="color:#c4122f;font-weight:700;min-height:1.2em;margin:0" role="alert"></p>
  <button class="btn" data-a="add" style="background:var(--tinta);color:#fff;justify-content:center">Adicionar à sacola</button></div></div>`}
pd.addEventListener('click',e=>{if(e.target===pd)return pd.close();const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
  if(a==='close')return pd.close();if(a==='color')sel.color=b.dataset.v;if(a==='size')sel.size=b.dataset.v;
  if(a==='minus')sel.qty=Math.max(1,sel.qty-1);if(a==='plus')sel.qty=Math.min(20,sel.qty+1);
  if(a==='add'){if(!sel.size){$('#pErr').textContent='Escolha um tamanho.';return}addBag(sel);pd.close();openBag();return}
  drawP()});

/* ---------- sacola ---------- */
let bag=[];try{bag=JSON.parse(localStorage.getItem(BAG_KEY)||'[]').filter(i=>byId(i.id))}catch(e){bag=[]}
const save=()=>{try{localStorage.setItem(BAG_KEY,JSON.stringify(bag))}catch(e){}};
function addBag(s){const k=s.id+s.color+s.size,f=bag.find(i=>i.k===k);if(f)f.qty=Math.min(20,f.qty+s.qty);else bag.push({k,id:s.id,color:s.color,size:s.size,qty:s.qty});save();renderBag();toast('Adicionado à sacola')}
function renderBag(){const n=bag.reduce((a,i)=>a+i.qty,0),sub=bag.reduce((a,i)=>a+i.qty*byId(i.id).price,0),mp=memberOn()&&planOf(user.membership.plan_id),disc=mp?Math.round(sub*mp.store_discount)/100:0;$('#bagCount').textContent=n;
  $('#items').innerHTML=bag.length?bag.map((i,x)=>{const p=byId(i.id);return `<div class="it"><div class="th">${svg(p,i.color)}</div><div><b>${esc(p.name)}</b><small>${esc(i.color)} · ${esc(i.size)} · ${brl(p.price)}</small><br><span class="qty"><button data-a="m" data-x="${x}" aria-label="Menos">−</button><span>${i.qty}</span><button data-a="p" data-x="${x}" aria-label="Mais">+</button></span></div><button class="rm" data-a="r" data-x="${x}">Remover</button></div>`}).join(''):'<div class="bagempty"><p>Sacola vazia</p><span>As peças que você escolher aparecem aqui.</span></div>';
  $('#bagFoot').innerHTML=!bag.length?`<a class="btn solid" href="#produtos" data-a="shop">Ir para a loja</a>`:
   `<div class="sub"><span>Subtotal</span><span>${brl(sub)}</span></div>`+(disc?`<div class="bagdisc"><span>Desconto de sócio (${mp.store_discount}%)</span><span>− ${brl(disc)}</span></div><div class="sub"><span>Total</span><span>${brl(sub-disc)}</span></div>`:'')+(LIVE?
   `<form id="ck" class="ck" novalidate>
     <label>Nome completo<input name="name" autocomplete="name" required minlength="3" maxlength="120" value="${esc(user?user.name:'')}"></label>
     <label>E-mail<input name="email" type="email" autocomplete="email" required maxlength="160" value="${esc(user?user.email:'')}"></label>
     <label>WhatsApp<input name="phone" type="tel" autocomplete="tel" inputmode="tel" placeholder="(64) 90000-0000" maxlength="20"></label>
     <p class="ckerr" id="ckErr" role="alert"></p>
     <button class="btn solid" type="submit" id="ckBtn">Ir para o pagamento</button>
     <p class="note" style="margin:0">Preços e estoque são confirmados pelo servidor antes da cobrança.</p>
   </form>`:
   `<p class="note" style="margin:0">Pagamento online em breve. Por enquanto, o pedido é feito direto com a FAMERV Store. Valores demonstrativos.</p><button class="btn solid" data-a="copy">Copiar resumo do pedido</button><a class="btn" href="${esc(CFG.STORE_INSTAGRAM||'https://www.instagram.com/famervstore/')}" target="_blank" rel="noopener">Pedir pela @famervstore →</a>`)}
$('#bag').addEventListener('submit',async e=>{
  if(e.target.id!=='ck')return;e.preventDefault();
  const f=e.target,err=$('#ckErr'),btn=$('#ckBtn'),fd=new FormData(f);
  const customer={name:String(fd.get('name')||'').trim(),email:String(fd.get('email')||'').trim(),phone:String(fd.get('phone')||'').replace(/\D/g,'')};
  if(customer.name.length<3)return err.textContent='Informe seu nome completo.';
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email))return err.textContent='Informe um e-mail válido.';
  if(customer.phone&&(customer.phone.length<10||customer.phone.length>13))return err.textContent='WhatsApp inválido. Use DDD + número.';
  err.textContent='';btn.disabled=true;btn.textContent='Gerando pagamento…';
  try{
    const r=await API.createCheckout({items:bag,customer});
    const url=r&&r.payment&&r.payment.redirect_url;
    if(!url)throw new API.ApiError('O servidor não retornou o link de pagamento.');
    try{sessionStorage.setItem('famerv-last-order',JSON.stringify({id:r.order.id,token:r.order.token}))}catch(_){}
    location.assign(url);
  }catch(ex){err.textContent=ex.message||'Não foi possível iniciar o pagamento.';btn.disabled=false;btn.textContent='Ir para o pagamento'}
});
$('#bag').addEventListener('click',async e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,x=+b.dataset.x;
  if(a==='m')bag[x].qty>1?bag[x].qty--:bag.splice(x,1);if(a==='p')bag[x].qty=Math.min(20,bag[x].qty+1);if(a==='r')bag.splice(x,1);
  if(a==='shop')closeBag();
  if(a==='copy'){const t='Pedido FAMERV Store\n'+bag.map(i=>`${i.qty}x ${byId(i.id).name} (${i.color}, ${i.size})`).join('\n');try{await navigator.clipboard.writeText(t);toast('Resumo copiado. Cole na DM da Store.')}catch(err){toast('Não foi possível copiar aqui')}return}
  if('mpr'.includes(a)){save();renderBag()}});
const bagEl=$('#bag'),veil=$('#veil');let lastF=null;
function openBag(){$('#toast').style.bottom='auto';$('#toast').style.top='80px';lastF=document.activeElement;bagEl.classList.add('open');veil.classList.add('on');bagEl.setAttribute('aria-hidden','false');$('#bagX').focus()}
function closeBag(){$('#toast').style.top='';$('#toast').style.bottom='';bagEl.classList.remove('open');veil.classList.remove('on');bagEl.setAttribute('aria-hidden','true');lastF&&lastF.focus&&lastF.focus()}
$('#bagBtn').addEventListener('click',openBag);$('#bagX').addEventListener('click',closeBag);veil.addEventListener('click',closeBag);
addEventListener('keydown',e=>{if(e.key==='Escape'&&bagEl.classList.contains('open'))closeBag()});

/* ---------- agenda ---------- */
let EV=[];try{EV=await API.getEvents()}catch(err){console.error('[FAMERV] agenda:',err)}
let evT='prox';
function renderEv(){const l=EV.filter(e=>e.t===evT);$('#evs').innerHTML=l.length?l.map(e=>`<article class="ev rv"><div class="d">${esc(e.d)}</div><div><h3>${esc(e.n)}</h3><p>${esc(e.p)}</p></div><a class="btn" href="${e.l}" target="_blank" rel="noopener" style="border-color:var(--noite)">Acompanhar →</a></article>`).join(''):'<article class="ev"><div class="d">Em breve</div><div><h3>Memória em construção</h3><p>Resultados e registros de eventos já realizados entram aqui. Enquanto isso, eles estão no @aaafamerv.</p></div><a class="btn" href="https://www.instagram.com/aaafamerv/" target="_blank" rel="noopener" style="border-color:var(--noite)">Ver perfil →</a></article>';
  $$('#evs .rv').forEach(el=>rio.observe(el))}
$$('.tabs .chip').forEach(b=>b.addEventListener('click',()=>{evT=b.dataset.t;$$('.tabs .chip').forEach(x=>x.setAttribute('aria-pressed',x===b));renderEv()}));

/* ---------- galeria ---------- */
const G=['Arquibancada','Bateria em quadra','Calourada','Pódio','Treino','Festa','Bandeirão','Time completo','Bastidores','Torcida na estrada'];
const gal=$('#gal'),gCard=(g,i,dup)=>`<figure class="ph ${['','y','n'][i%3]}"${dup?' aria-hidden="true"':''}><figcaption>Foto oficial · substituir<small>${g}</small></figcaption></figure>`;
/* lista duplicada: o carrossel roda sem fim e volta ao início sem salto */
gal.innerHTML=G.map((g,i)=>gCard(g,i)).join('')+G.map((g,i)=>gCard(g,i,true)).join('');
const gItems=$$('#gal .ph');
function tiltGal(){const c=gal.getBoundingClientRect(),cx=c.left+c.width/2;gItems.forEach(el=>{const r=el.getBoundingClientRect();if(r.right<c.left-200||r.left>c.right+200)return;const d=(r.left+r.width/2-cx)/c.width;el.style.transform=`rotateY(${-d*28}deg) translateZ(${-Math.abs(d)*140}px) translateY(${Math.abs(d)*30}px)`})}
gal.addEventListener('scroll',()=>requestAnimationFrame(tiltGal),{passive:true});
let gPos=0,gHold=0,gHover=false,gVis=false,gd=null;
const gHalf=()=>gItems[G.length].offsetLeft-gItems[0].offsetLeft;
const gWrap=()=>{const h=gHalf();if(h<=0)return;if(gal.scrollLeft>=h)gal.scrollLeft-=h;else if(gal.scrollLeft<=0)gal.scrollLeft+=h;gPos=gal.scrollLeft};
const gPause=(ms=2200)=>{gHold=performance.now()+ms};
const gStep=d=>{gPause();gWrap();gal.scrollBy({left:d*gItems[0].offsetWidth*1.05,behavior:RM?'auto':'smooth'})};
$('#gPrev').addEventListener('click',()=>gStep(-1));$('#gNext').addEventListener('click',()=>gStep(1));
gal.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();gStep(1)}if(e.key==='ArrowLeft'){e.preventDefault();gStep(-1)}});
gal.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')gHover=true});gal.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')gHover=true});gal.addEventListener('pointerleave',()=>gHover=false);
gal.addEventListener('touchstart',()=>gPause(3000),{passive:true});gal.addEventListener('wheel',()=>gPause(),{passive:true});
gal.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;gd={x:e.clientX,s:gal.scrollLeft};gal.classList.add('drag')});
addEventListener('pointermove',e=>{if(gd){gal.scrollLeft=gd.s-(e.clientX-gd.x);gWrap();gd.s=gal.scrollLeft+(e.clientX-gd.x)}});
addEventListener('pointerup',()=>{if(gd){gd=null;gal.classList.remove('drag');gPause(1200)}});
new IntersectionObserver(es=>es.forEach(e=>gVis=e.isIntersecting)).observe(gal);
function rollGal(now,dt){
  if(RM||!gVis||gd||gHover||document.activeElement===gal)return;
  if(now<gHold){gPos=gal.scrollLeft;return}
  gPos+=dt*.045;gal.scrollLeft=gPos;if(gal.scrollLeft>=gHalf())gWrap();
}

/* ---------- reveal ---------- */
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');rio.unobserve(e.target)}}),{threshold:.15});
$$('.rv').forEach(el=>rio.observe(el));
renderGrid();renderBag();renderEv();

/* ---------- diretoria (carrossel contínuo) ---------- */
let BD=[];try{BD=await API.getBoard()}catch(err){console.error('[FAMERV] diretoria:',err)}
{
const crown='<svg class="crown" viewBox="0 0 64 44" aria-hidden="true"><path d="M4 14L18 26 32 4 46 26 60 14 54 40H10Z" fill="#ffc72c" stroke="#07142f" stroke-width="3" stroke-linejoin="round"/><circle cx="4" cy="14" r="4" fill="#ffc72c" stroke="#07142f" stroke-width="2"/><circle cx="32" cy="4" r="4" fill="#ffc72c" stroke="#07142f" stroke-width="2"/><circle cx="60" cy="14" r="4" fill="#ffc72c" stroke="#07142f" stroke-width="2"/><rect x="12" y="32" width="40" height="5" fill="#0b5fd1"/></svg>';
const ini=n=>n?n.split(/\s+/).filter(Boolean).map(w=>w[0]).slice(0,2).join('').toUpperCase():'?';
const card=(m,dup)=>`<figure class="bm${m.crown?' pres':''}${m.name?'':' ph-b'}"${dup?' aria-hidden="true"':''}>${m.crown?crown:''}<div class="bpic">${m.photo?`<img src="${esc(m.photo)}" alt="${dup?'':esc(m.name||m.role)}" loading="lazy">`:`<span aria-hidden="true">${esc(ini(m.name))}</span>`}</div><figcaption><small>${esc(m.role)}</small><b>${esc(m.name||'Nome a confirmar')}</b></figcaption></figure>`;
const tr=$('#btrack');
if(BD.length){tr.innerHTML=BD.map(m=>card(m)).join('')+BD.map(m=>card(m,true)).join('');tr.style.setProperty('--bdur',Math.max(24,BD.length*4.5)+'s');
  const g=parseFloat(getComputedStyle(tr).columnGap)||0;tr.style.setProperty('--bgap',g/2+'px')}
else $('#diretoria').hidden=true;
$('#bdNote').textContent=BD.some(m=>!m.photo)?'Fotos e nomes provisórios: a diretoria oficial entra aqui.':'';
}

/* ---------- sala de troféus ---------- */
let TR=[];try{TR=await API.getTrophies()}catch(err){console.error('[FAMERV] troféus:',err)}
function trophy(i){const g='tg'+i;return `<svg viewBox="0 0 120 190" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" x2="1"><stop offset="0" stop-color="#a87a0a"/><stop offset=".42" stop-color="#ffd75e"/><stop offset=".52" stop-color="#fff4c2"/><stop offset="1" stop-color="#c38f12"/></linearGradient></defs><path d="M30 34C6 34 6 80 40 86M90 34C114 34 114 80 80 86" fill="none" stroke="url(#${g})" stroke-width="8"/><path d="M28 18H92V54C92 84 78 98 60 102C42 98 28 84 28 54Z" fill="url(#${g})" stroke="#7a5a00" stroke-width="2"/><rect x="54" y="100" width="12" height="28" fill="url(#${g})"/><path d="M40 128H80L86 142H34Z" fill="url(#${g})"/><rect x="24" y="142" width="72" height="44" fill="#07142f" stroke="#ffc72c" stroke-width="2"/><image href="img/aaa.webp" x="45" y="149" width="30" height="30"/></svg>`}
const shelf=$('#shelf'),HS=[1,.84,.94,.78,.9,.86];
shelf.innerHTML=TR.map((t,i)=>`<figure class="tr rv${t.title?'':' ph-t'}" style="--h:${HS[i%HS.length]}">${trophy(i)}<figcaption><b>${esc(t.title||'Conquista oficial')}</b><span>${esc([t.sport,t.year].filter(Boolean).join(' · ')||'Modalidade · ano')}</span></figcaption></figure>`).join('');
$$('#shelf .rv').forEach(el=>rio.observe(el));
$('#troNote').textContent=!TR.length||TR.every(t=>!t.title)?'Galeria em montagem: as conquistas oficiais entram aqui em breve.':'';

/* ---------- sócio FAMERV: planos, parceiros e assinatura ---------- */
const INTERVAL={month:'por mês',semester:'por semestre',year:'por ano'},CYCLE={month:'mês',semester:'semestre',year:'ano'};
const fmtDate=d=>d?new Date(d).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
function renderPlans(){
  const cur=memberOn()?user.membership.plan_id:null;
  $('#plans').innerHTML=PLANS.length?PLANS.map(p=>`<article class="plan${p.featured?' hot':''}${p.id===cur?' cur':''} rv">
    ${p.featured?'<span class="tagp">Mais escolhido</span>':''}<h3>${esc(p.name)}</h3>
    <div class="price">${brl(p.price_cents/100)} <small>${INTERVAL[p.interval]||''}</small></div>
    ${p.interval!=='month'?`<p class="bill">Equivale a ${brl(p.monthly_cents/100)} por mês</p>`:'<p class="bill">Renova todo mês</p>'}
    <ul>${p.perks.map(k=>`<li>${esc(k)}</li>`).join('')}</ul>
    ${p.id===cur?'<button class="btn" disabled>Seu plano atual</button>':`<button class="btn${p.featured?' solid':''}" data-plan="${esc(p.id)}">Assinar ${esc(p.name.toLowerCase())}</button>`}
  </article>`).join(''):'<p>Planos em definição. Acompanhe o @aaafamerv.</p>';
  $$('#plans .rv').forEach(el=>rio.observe(el));
}
let pCat='Todos';
function renderPartners(){
  const cats=['Todos',...new Set(PARTNERS.map(p=>p.category))];
  $('#pcats').innerHTML=cats.map(c=>`<button class="chip" data-c="${esc(c)}" aria-pressed="${c===pCat}">${esc(c)}</button>`).join('');
  const l=PARTNERS.filter(p=>pCat==='Todos'||p.category===pCat);
  $('#partners').innerHTML=l.map(p=>`<article class="partner${p.name?'':' ph-p'}"><span class="pcat">${esc(p.category)}</span><b>${esc(p.name||'Parceiro a confirmar')}</b>${p.rule?`<span>${esc(p.rule)}</span>`:''}<span class="off">${p.discount?esc(p.discount)+'% para sócios':'Desconto a definir'}</span></article>`).join('');
  $('#paNote').textContent=PARTNERS.some(p=>!p.name)?'Lista em montagem: os parceiros oficiais entram aqui assim que os acordos forem fechados.':'';
}
$('#pcats').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b){pCat=b.dataset.c;renderPartners()}});
const subDlg=$('#subDlg');
function openSub(id){
  const p=planOf(id);if(!p)return;
  subDlg.innerHTML=`<div class="subd"><button class="x" data-a="close" aria-label="Fechar">×</button><p class="kick">Assinatura</p><h3>Plano ${esc(p.name)}</h3>
   <div class="sum"><span>${esc(user.name)}</span><span>${brl(p.price_cents/100)} ${INTERVAL[p.interval]||''}</span></div>
   <p style="margin:0">Cobrança automática a cada ${CYCLE[p.interval]||'ciclo'}. Você pode cancelar quando quiser na sua conta, e os benefícios continuam até o fim do período pago.</p>
   <p class="aerr" id="subErr" role="alert"></p>
   <button class="btn solid wide" data-a="pay">Ir para o pagamento</button>
   <p class="note" style="margin:0">${LIVE?'Você será levado ao ambiente seguro de pagamento.':'Modo demonstração: nenhuma cobrança é feita.'}</p></div>`;
  subDlg.dataset.plan=id;try{subDlg.showModal()}catch(e){subDlg.setAttribute('open','')}
}
subDlg.addEventListener('click',async e=>{
  if(e.target===subDlg)return subDlg.close();const b=e.target.closest('[data-a]');if(!b)return;
  if(b.dataset.a==='close')return subDlg.close();
  const err=$('#subErr');b.disabled=true;b.textContent='Gerando pagamento…';
  try{const r=await API.membership.subscribe(subDlg.dataset.plan);const url=r&&r.payment&&r.payment.redirect_url;if(!url)throw new API.ApiError('O servidor não retornou o link de pagamento.');location.assign(url)}
  catch(ex){err.innerHTML=esc(ex.message)+(ex.code==='demo_mode'?' Enquanto isso, fale com a atlética pelo <a href="https://www.instagram.com/aaafamerv/" target="_blank" rel="noopener">@aaafamerv</a> para se associar.':'');b.disabled=false;b.textContent='Ir para o pagamento'}
});
const PEND='famerv-pending-plan';
$('#plans').addEventListener('click',e=>{
  const b=e.target.closest('[data-plan]');if(!b)return;const id=b.dataset.plan;
  if(user)return openSub(id);
  try{sessionStorage.setItem(PEND,id)}catch(_){}
  const n=$('#authNote');n.hidden=false;n.textContent=`Entre ou crie sua conta para assinar o plano ${planOf(id).name}.`;
  location.hash='#entrar';
});
function afterLogin(){let id=null;try{id=sessionStorage.getItem(PEND);sessionStorage.removeItem(PEND)}catch(_){}$('#authNote').hidden=true;if(id&&planOf(id)){location.hash='#planos';setTimeout(()=>openSub(id),450)}}
function renderMember(){
  const m=user&&user.membership,on=memberOn(),p=m&&planOf(m.plan_id),box=$('#accMem');
  $('#mStat').textContent=on?'Ativo':m&&m.status==='pending'?'Em análise':'Não sócio';$('#mStat').classList.toggle('off',!on);
  $('#mPlan').textContent=on&&p?'Plano '+p.name:'Medicina · UniRV';
  if(box){box.classList.toggle('on',on);box.innerHTML=on?`<b class="st">Sócio ativo</b><p>Plano ${esc(p?p.name:m.plan_id)}${m.renews_at?` · renova em ${fmtDate(m.renews_at)}`:''}</p><p>${p?p.store_discount+'% de desconto na FAMERV Store e':'Desconto na Store e'} descontos nos parceiros.</p><div class="row"><a class="btn solid" href="#parceiros">Ver parceiros</a><button class="btn" id="cancelSub">Cancelar assinatura</button></div><p class="aerr" id="cancelErr" role="alert"></p>`
    :m&&m.status==='pending'?`<b class="st">Pagamento em análise</b><p>Assim que o pagamento for confirmado, sua carteirinha fica ativa.</p>`
    :`<b class="st">Você ainda não é sócio</b><p>Assine um plano e ganhe descontos nos parceiros e na Store.</p><div class="row"><a class="btn solid" href="#planos">Ver planos</a></div>`}
  renderPlans();
}
$('#account').addEventListener('click',async e=>{
  const b=e.target.closest('#cancelSub');if(!b)return;
  if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Confirmar cancelamento';return}
  b.disabled=true;try{user=await API.membership.cancel();renderAccount();renderBag();toast('Assinatura cancelada. Os benefícios seguem até o fim do período pago.')}catch(ex){$('#cancelErr').textContent=ex.message;b.disabled=false}
});
renderPartners();

/* ---------- entrar: área do sócio ---------- */
{
const fIn=$('#fIn'),fUp=$('#fUp'),tabIn=$('#tabIn'),tabUp=$('#tabUp'),mcard=$('#mcard'),mName=$('#mName');
const EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
$('#mSince').textContent=new Date().getFullYear();
$('#authDemo').textContent=LIVE?'':'Modo demonstração: a conta fica só neste navegador e a senha não é verificada nem guardada.';
function tab(up){fIn.hidden=up;fUp.hidden=!up;tabIn.setAttribute('aria-selected',!up);tabUp.setAttribute('aria-selected',up);(up?fUp:fIn).querySelector('input').focus({preventScroll:true});preview()}
tabIn.addEventListener('click',()=>tab(false));tabUp.addEventListener('click',()=>tab(true));
$('.atabs').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){tab(fUp.hidden);(fUp.hidden?tabIn:tabUp).focus()}});
function preview(){
  if(user){mName.textContent=user.name;$('#mNum').textContent=user.member_number||'0000';if(user.since)$('#mSince').textContent=user.since;return}
  const n=(!fUp.hidden?fUp.name.value:'').trim()||(!fIn.hidden?(fIn.email.value.split('@')[0]||''):'').trim();
  mName.textContent=n||'Seu nome aqui';
}
fUp.name.addEventListener('input',preview);fIn.email.addEventListener('input',preview);
/* carteirinha: inclina com o cursor, vira ao passar o mouse ou tocar */
const stage=$('#mstage');
stage.addEventListener('pointermove',e=>{if(RM||e.pointerType!=='mouse')return;const r=mcard.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;mcard.style.transform=`rotateY(${x*18}deg) rotateX(${-y*14}deg)`;mcard.style.setProperty('--sh',`${x*120}%`)});
stage.addEventListener('pointerleave',()=>{mcard.style.transform='';mcard.classList.remove('flip')});
mcard.addEventListener('click',()=>mcard.classList.toggle('flip'));
mcard.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();mcard.classList.toggle('flip')}});
let flipT;stage.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(flipT);flipT=setTimeout(()=>mcard.classList.add('flip'),1400)}});
stage.addEventListener('pointerleave',()=>clearTimeout(flipT));
/* mostrar / esconder senha */
$$('.eye').forEach(b=>b.addEventListener('click',()=>{const i=b.previousElementSibling,show=i.type==='password';i.type=show?'text':'password';b.textContent=show?'Ocultar':'Mostrar';b.setAttribute('aria-label',show?'Ocultar senha':'Mostrar senha')}));
function fail(f,msg,input){const e=f.querySelector('.aerr');e.classList.remove('ok');e.textContent=msg;f.querySelectorAll('input').forEach(i=>i.removeAttribute('aria-invalid'));if(input){input.setAttribute('aria-invalid','true');input.focus()}return false}
async function submit(f,fn,label){const b=f.querySelector('[type=submit]');b.disabled=true;const t=b.textContent;b.textContent=label;
  try{user=await fn();f.reset();f.querySelector('.aerr').textContent='';renderAccount();renderBag();innerWidth<900?$('#account').scrollIntoView({behavior:RM?'auto':'smooth'}):scrollTo({top:0,behavior:RM?'auto':'smooth'});toast(`Bem-vindo ao bando, ${user.name.split(' ')[0]}!`);afterLogin()}
  catch(ex){fail(f,ex.message||'Não foi possível entrar agora.')}finally{b.disabled=false;b.textContent=t}}
fIn.addEventListener('submit',e=>{e.preventDefault();const email=fIn.email.value.trim(),pw=fIn.password.value;
  if(!EMAIL.test(email))return fail(fIn,'Informe um e-mail válido.',fIn.email);
  if(pw.length<6)return fail(fIn,'Senha muito curta.',fIn.password);
  submit(fIn,()=>API.auth.login({email,password:pw}),'Entrando…')});
fUp.addEventListener('submit',e=>{e.preventDefault();const name=fUp.name.value.trim(),email=fUp.email.value.trim(),pw=fUp.password.value;
  if(name.length<3||!name.includes(' '))return fail(fUp,'Informe nome e sobrenome.',fUp.name);
  if(!EMAIL.test(email))return fail(fUp,'Informe um e-mail válido.',fUp.email);
  if(pw.length<8||!/[a-zA-Z]/.test(pw)||!/\d/.test(pw))return fail(fUp,'A senha precisa de 8 caracteres, com letras e números.',fUp.password);
  if(pw!==fUp.password2.value)return fail(fUp,'As senhas não conferem.',fUp.password2);
  submit(fUp,()=>API.auth.register({name,email,password:pw}),'Criando conta…')});
$('#forgot').addEventListener('click',async()=>{const email=fIn.email.value.trim();
  if(!EMAIL.test(email))return fail(fIn,'Digite seu e-mail acima e toque de novo em "Esqueci minha senha".',fIn.email);
  try{await API.auth.forgot(email);const e=fIn.querySelector('.aerr');e.classList.add('ok');e.textContent='Se o e-mail estiver cadastrado, enviamos um link para criar uma nova senha.'}catch(ex){fail(fIn,ex.message)}});
$('#logout').addEventListener('click',async()=>{try{await API.auth.logout()}catch(ex){}user=null;renderAccount();renderBag();toast('Você saiu da conta.')});
window.renderAccount=renderAccount;
function renderAccount(){
  const on=!!user;$('#authForms').hidden=on;$('#account').hidden=!on;
  const ne=$('#navEnter');ne.textContent=on?'Olá, '+user.name.split(' ')[0]:'Entrar';
  if(on){$('#accName').textContent=user.name;$('#accEmail').textContent=user.email+(user.demo?' · conta de demonstração':'')}
  renderMember();preview();
}
renderAccount();
}

/* ---------- páginas: História e Loja (#historia / #loja) ---------- */
const histV=$('#historia');
function route(){
  const id=decodeURIComponent(location.hash.slice(1));let el=id&&document.getElementById(id),v=el&&el.closest('.view');
  if(!v){v=histV;el=null}
  const changed=v.hidden;
  $$('.view').forEach(x=>x.hidden=x!==v);
  $$('#nav a').forEach(a=>{const on=a.dataset.v===v.id;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  if(changed){lc.reset();araraReplay();requestAnimationFrame(()=>v.querySelectorAll('.rv:not(.in)').forEach(el=>{rio.unobserve(el);rio.observe(el)}));document.title={loja:'Loja — FAMERV Store',entrar:'Entrar — FAMERV',socio:'Sócio FAMERV'}[v.id]||'FAMERV — Beyond the University'}
  if(el&&el!==v)requestAnimationFrame(()=>el.scrollIntoView());else scrollTo(0,0);
}
addEventListener('hashchange',route);
$('#nav').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.getAttribute('href')===location.hash)scrollTo({top:0,behavior:RM?'auto':'smooth'})});


/* ---------- retorno da assinatura: /?socio=retorno ---------- */
{const q=new URLSearchParams(location.search);if(q.get('socio')&&LIVE){
  API.auth.me().then(u=>{user=u;renderAccount();renderBag();const st=u&&u.membership&&u.membership.status;toast(st==='active'?'Assinatura confirmada! Bem-vindo ao clube de sócios.':st==='pending'?'Pagamento em análise. Avisaremos quando sua carteirinha ficar ativa.':'A assinatura não foi concluída.')})
   .catch(e=>toast(e.message)).finally(()=>history.replaceState(null,'',location.pathname+location.hash));
}}
/* ---------- retorno do pagamento: /?pedido=ID&t=TOKEN ---------- */
{const q=new URLSearchParams(location.search),oid=q.get('pedido');
 if(oid&&LIVE){
  const MSG={paid:'Pagamento aprovado! Seu pedido foi confirmado.',pending:'Pagamento em análise. Avisaremos quando for confirmado.',failed:'O pagamento não foi aprovado. Tente novamente.',cancelled:'Pedido cancelado.',refunded:'Pagamento estornado.',expired:'O prazo do pagamento expirou.'};
  API.getOrder(oid,q.get('t')).then(r=>{const st=r&&r.order&&r.order.status;toast(MSG[st]||'Pedido '+oid);if(st==='paid'){bag=[];save();renderBag()}})
   .catch(e=>toast(e.message)).finally(()=>history.replaceState(null,'',location.pathname+location.hash));
 }}

/* ---------- ARARA: cruza a tela ao abrir a página e pousa no centro de FAMERV no rodapé ---------- */
const arara=$('#arara'),aImg=arara.firstElementChild,footMono=$('.foot .mono'),footEl=$('.foot');
const INTRO_MS=4200;
let araraT0=performance.now(),flapPh=0;
function araraReplay(){araraT0=performance.now()}
const ease=t=>t<.5?2*t*t:1-(-2*t+2)**2/2;
function flyArara(now){
  const vw=innerWidth,vh=innerHeight,w=arara.offsetWidth,h=w*836/900;
  let x,y,dir=1,show=true,landed=false;
  const it=(now-araraT0)/INTRO_MS;
  const ft=footEl.getBoundingClientRect().top,fp=Math.min(1,Math.max(0,(vh-ft)/(vh*.65)));
  if(fp>0){ /* final da página: entra pela direita e vai até o centro da palavra FAMERV */
    const r=footMono.getBoundingClientRect(),e=ease(fp),cx=r.left+r.width/2-w/2,cy=r.top+r.height/2-h/2;
    x=vw+w*.2+(cx-vw-w*.2)*e;y=cy-vh*.25*(1-e)-Math.sin(e*Math.PI)*vh*.06;dir=-1;landed=fp>=1;
  }else if(it<1){ /* abertura: atravessa a tela de uma ponta à outra e some */
    const t=it;x=-w*1.2+(vw+w*2.4)*t;y=vh*.3-Math.sin(t*Math.PI)*vh*.12;
  }else show=false;
  arara.style.opacity=show?1:0;
  if(!show)return;
  flapPh+=landed?.035:.06;
  const flap=Math.sin(flapPh),bob=Math.sin(now/1100)*(landed?5:4);
  arara.style.transform=`translate3d(${x}px,${y+bob}px,0) scale(${dir},1) rotate(${flap*1.2*dir}deg)`;
  aImg.style.transform=`scaleY(${1-Math.abs(flap)*.07}) skewX(${flap*2.5}deg) translateY(${flap*-3}px)`;
}

/* ---------- loop principal ---------- */
function loop(now){
  const vh=innerHeight,y=scrollY;
  top.classList.toggle('solid',y>vh*.85||nav.classList.contains('open')||histV.hidden);
  lc.tick(16,histV.hidden&&scrollY<vh);
  if(!paused&&!RM&&scrollY<vh&&!histV.hidden){sT+=16;const bar=tabs[si].querySelector('i');bar.style.width=`calc(${Math.min(100,sT/DUR*100)}% - 6px)`;if(sT>DUR)go(si+1)}
  const wr=wordsEl.getBoundingClientRect(),wp=Math.min(1,Math.max(0,(vh*.85-wr.top)/(wr.height+vh*.4)));wsp.forEach((s,k)=>s.classList.toggle('lit',k/wsp.length<wp*1.05));
  if(!RM)$$('[data-speed]').forEach(el=>{const r=el.parentElement.getBoundingClientRect();el.style.transform=`translateY(${(r.top+r.height/2-vh/2)*+el.dataset.speed}px)${el.classList.contains('stamp')?' rotate(-12deg)':''}`});
  if(flagVis&&fW)drawFlag(RM?0:now/1000);
  tickBeat(now);
  const fr=feat.getBoundingClientRect(),q=Math.min(1,Math.max(0,-fr.top/(fr.height-vh)));
  if(fr.top<vh&&fr.bottom>0){
    let ry=0,sc=1,tx=0,ty=0;
    if(q<.25){ry=q/.25*25-12}else if(q<.5){ry=13+(q-.25)/.25*167}else if(q<.72){const k=(q-.5)/.22;if(k<.3){ry=180+k/.3*180}else{const z=Math.sin((k-.3)/.7*Math.PI);ry=360;sc=1+z*1.25;ty=z*26}}else{const k=(q-.72)/.28;ry=360+k*10;tx=-k*(innerWidth>700?22:0);sc=1-k*.12}
    tee.style.transform=`translate(${tx}%,${ty}%) scale(${sc}) rotateY(${ry+mx*18}deg) rotateX(${-my*10}deg)`;
    finfos.forEach(f=>{const [a,b]=f.dataset.r.split(',').map(Number);f.classList.toggle('on',q>=a&&q<b)});
    feat.classList.toggle('more',q>.74);feat.style.background=q<.5?'#07142f':q<.74?'#0b5fd1':'#0a3c9a';
    $('#fbar').style.width=q*100+'%';
  }
  rollGal(now,Math.min(50,now-(loop.t||now)));loop.t=now;
  if(!RM)flyArara(now);
  requestAnimationFrame(loop);
}
route();
requestAnimationFrame(loop);
})();
