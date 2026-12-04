// Tools for shops: the strain checker, the menu check, and the five types for a menu board.
// Copyright (C) 2026 Yaku. Licensed under the GNU AGPL v3 or later, see LICENSE.
// The search lives in core/search.js, the data in core/data.js. Facts only: never effects, taste, strength or medical use.
import { fmt, esc, TYPES, TBG } from './core/vocab.js';
import { loadDex, loadLineage, recordHref, releaseLabel, CFG } from './core/data.js';
import { makeIndex, search as searchCore, parents as parentsCore, norm, lev } from './core/search.js';
/* examples on the page; the defaults are the demo data's invented names, a deployment passes its own */
const EX=Object.assign({
  board:[['Harbour Lantern','Hybrid'],['Coper Moth','Indica'],['Velvet Compass','Sativa'],['Quiet Orchard','Indica'],['Tin Kite','Sativa']],
  tryNames:['Harbour Lantern','Coper Moth','Velvet Compass','Tin Kite','Glass Meadow'],
  sample:`Harbour Lantern · Hybrid · $45
Coper Moth - Indica
Velvet Compass (Sativa)
Lantern Moth · Hybrid
Quiet Orchard - Sativa
Tin Kite | Sativa
Juniper Ferry
Glass Meadow - Hybrid
Paper Comet
Harbour Lantern`},CFG.shops||{});
(function(){
const $=id=>document.getElementById(id);
const HEX={4:['#2E9150'],2:['#2E9150','#3C86D6'],1:['#3C86D6'],3:['#3C86D6','#C99A12'],5:['#C99A12']},POS={4:0,2:1,1:2,3:3,5:4};
const STN=['indexed','candidate','wildflower'],STL=['Indexed: confirmed by evidence from independent places','Candidate: seen in real places, not confirmed yet','Wildflower: a name in use, not confirmed by the archive yet'];
let IX=null,D=[],LIN=null,DK=[],SLUGS=[],REL='the archive';let pendingAction=null;
/* the list, the lineage and the cases arrive the first time the page needs them (a field gets focus, a name is picked); the action that asked runs again once they are in */
let ensureP=null;function ensure(){return ensureP??=Promise.all([loadDex(),loadLineage()]).then(([x,lin])=>{D=x.D;SLUGS=x.slugs;LIN=lin;REL=releaseLabel(x.head);DK=CFG.cases||[];IX=makeIndex(D,DK);heroBoard();fiveTypes();if(pendingAction)pendingAction()})}
function search(q){if(IX)return searchCore(IX,q);ensure();return[]}
const parents=c=>parentsCore(LIN,D,c);
const sw=t=>`<i class="sw" style="background:${TBG[t]}"></i>`;
const kinds=c=>KINDS_LIST.filter((_,i)=>c.k&(1<<i));
const KINDS_LIST=['lab reports','registries','cups','shop menus','coffeeshops','medical','seed catalogues','genetic studies','reference works'];
const tname=t=>t?TYPES[t]:'Type not settled';
/* the facts, as a menu line and as one sentence; a fixed template, never a word about how it feels */
function menuLine(c,full,as){const p=parents(c).filter(x=>x.ok).slice(0,2);let l=c.n;if(as&&norm(as)!==norm(c.n))l+=` (also sold as ${as})`;if(c.t)l+=' · '+TYPES[c.t];if(full&&p.length===2)l+=' · '+p[0].n+' × '+p[1].n;return l}
function oneLiner(c){const p=parents(c).filter(x=>x.ok).slice(0,2),ty=c.t?TYPES[c.t].toLowerCase():null;let x;
  if(c.b===0)x=`${c.n} is ${ty?(/^[aeiou]/.test(ty)?'an ':'a ')+ty:'a'} strain${p.length===2?`, a cross of ${p[0].n} and ${p[1].n}`:''}, confirmed in ${c.u} independent place${c.u===1?'':'s'}.`;
  else if(c.b===1)x=`${c.n} is on record as a candidate${p.length===2?`, a cross of ${p[0].n} and ${p[1].n}`:''}: seen in ${c.u} place${c.u===1?'':'s'}${ty?`, most evidence pointing to ${ty}`:''}.`;
  else x=`${c.n} is a name in use that the Terpdex Archive cannot confirm yet.`;
  if(c.f&1)x+=' A landrace: a traditional population, kept unmixed by local farmers for many generations.';if(c.f&2)x+=' Has a CBD variant, kept on its card.';return x}
function warnings(c,m){const W=[],dup=(IX.byN.get(norm(c.n))||[]).length;
  if(dup>1)W.push(['Same name',`${dup} different records share this name. Check the parents with your supplier.`]);
  const cs=(DK).find(x=>x.n.toLowerCase()===c.n.toLowerCase()&&['filed','review','notyet'].includes(x.st));if(cs)W.push(['Under review',`${cs.m==='type'?'Its type':'This record'} is under review in the docket (case ${String(cs.no).padStart(4,'0')}). Until a ruling, the record stays as it is.`]);
  const up=(DK).find(x=>x.n.toLowerCase()===c.n.toLowerCase()&&x.st==='upheld'),pend=m&&m.kind==='alias'?IX.PEND.get(norm(m.as)):null;if(up&&up.no!==pend)W.push(['Changes 1 Nov',up.why.replace(/^Upheld: /,'')]);
  if(c.b===1)W.push(['Not confirmed',"A candidate: list it, but its type may still change."]);if(c.b===2)W.push(['Not confirmed',"A wildflower: the archive cannot confirm this strain yet. List the name as your supplier gives it."]);
  if(m&&m.kind==='alias'){const pn=IX.PEND.get(norm(m.as));W.push(['Alias',pn?`"${esc(m.as)}" becomes an official alias of ${esc(c.n)} on 1 November (case ${String(pn).padStart(4,'0')}). Using it is fine.`:`"${esc(m.as)}" is another name for ${esc(c.n)}. Using the alias is fine; customers searching the full name will find it here.`])}
  return W}
let SEL=-1,RES=[],CUR=null,FULL=true;
function list(){pendingAction=list;const q=$('shk-q').value;RES=search(q);SEL=RES.length?0:-1;
  $('shk-list').innerHTML=RES.slice(0,7).map((r,i)=>`<button type="button" data-i="${i}" class="${i===SEL?'on':''}"><i class="dot" style="background:${r.c.t?TBG[r.c.t]:'var(--line2)'}"></i><b>${esc(r.c.n)}</b>${r.kind!=='name'?`<em class="${r.kind}">${r.kind==='spelling'?'close':r.kind}</em>`:''}</button>`).join('')||(q.trim()?'<p class="shk-hint">No close match.</p>':'');
  if(RES.length)show(RES[0]);else if(q.trim().length>=3)none(q);else empty()}
function empty(){$('shk-r').innerHTML=`<div class="shr-none"><span class="px">Strain checker</span><h3>Type a name, see the facts.</h3><p>The official name, its type on five steps, its parents, where it stands in the archive, and a menu line ready to copy. Try one of the names on the left.</p></div>`}
function none(q){$('shk-r').innerHTML=`<div class="shr-none"><span class="shr-match">No match for <b>"${esc(q)}"</b></span><h3>Not in the archive yet.</h3><p>Check the spelling with your supplier. If it is right, send it in: it becomes a wildflower, and every shop and player who uses the name brings it closer to a review. Your shop is never named.</p><div class="shr-foot"><button type="button" class="shbtn" id="shr-send">Send this name in</button>${CFG.onSendName?'':'<span class="ckd" style="font:400 11px/1.3 var(--mono);color:var(--fg3)">demo · nothing is sent</span>'}</div></div>`;
  $('shr-send').onclick=()=>{if(CFG.onSendName)CFG.onSendName(q.trim());$('shr-send').textContent='Received · thank you';$('shr-send').disabled=true}}
function show(r){CUR=r;const c=r.c,p=parents(c).filter(x=>x.ok),as=r.as,ks=kinds(c),line=menuLine(c,FULL,r.kind==='alias'?as:null),hex=c.t?HEX[c.t]:[],W=warnings(c,r);
  const match=r.kind==='exact'?'Exact match':r.kind==='alias'?`"${esc(as)}" is an alias of`:r.kind==='spelling'?`Did you mean`:'Closest name';
  const ev=c.b===0?`${c.u} independent places`:c.b===1?`seen in ${c.u} place${c.u===1?'':'s'}, not confirmed`:'not confirmed yet';
  $('shk-r').innerHTML=`<div class="shr2">
    <span class="shr2-m ${r.kind}">${match}</span>
    <h3>${esc(c.n)}</h3>
    <div class="shr2-tags"><span class="tp" style="--a:${hex[0]||'var(--line2)'};--b:${hex[1]||hex[0]||'var(--line2)'}">${tname(c.t)}</span><span class="st">${STN[c.b]} · ${ev}</span></div>
    <div class="shr2-line"><div class="h"><span class="px">Your menu line</span><div class="ww-seg" id="shr-fmt"><button type="button" data-f="0" aria-pressed="${!FULL}">Short</button><button type="button" data-f="1" aria-pressed="${FULL}">With parents</button></div></div>
      <div class="b"><span class="sw2" style="background:${c.t?TBG[c.t]:'var(--line)'}"></span><code id="shr-ml">${esc(line)}</code><button type="button" class="shbtn" data-copy="ml">Copy</button></div>
      ${hex.length?`<div class="hx">type colour ${hex.map(h=>`<span><i style="background:${h}"></i>${h}</span>`).join('')}</div>`:''}</div>
    <dl class="shr2-f"><div><dt>Also sold as</dt><dd>${c.a.length?esc(c.a.slice(0,3).join(', '))+(c.a.length>3?` +${c.a.length-3}`:''):'<span class="miss">none on record</span>'}</dd></div>
      <div><dt>Parents</dt><dd>${p.length>=2?esc(p[0].n)+' × '+esc(p[1].n):'<span class="miss">not on record</span>'}</dd></div>
      <div><dt>Evidence</dt><dd>${c.b===0?`${c.u} places${ks.length?' · '+ks.slice(0,2).join(', '):''}`:'<span class="miss">not confirmed yet</span>'}</dd></div></dl>
    <div class="shr2-one"><div><span class="px">One line about it · facts only</span><p id="shr-one">${esc(oneLiner(c))}</p></div><button type="button" class="shlink" data-copy="one">Copy</button></div>
    ${W.length?`<ul class="shr2-n">${W.map(([h,t])=>`<li><b>${h}</b>${t}</li>`).join('')}</ul>`:''}
    <div class="shr2-ft">${recordHref(c,SLUGS)?'<button type="button" class="shlink" id="shr-full">Full record →</button>':'<span></span>'}<span>checked against ${esc(REL)}</span></div></div>`;
  if($('shr-full'))$('shr-full').onclick=()=>{location.href=recordHref(c,SLUGS)};
  $('shr-fmt').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;FULL=b.dataset.f==='1';show(CUR)}}
$('shk-q').addEventListener('input',list);
$('shk-q').addEventListener('keydown',e=>{if(!RES.length)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();SEL=(SEL+(e.key==='ArrowDown'?1:-1)+RES.length)%RES.length;document.querySelectorAll('#shk-list button').forEach((b,i)=>b.classList.toggle('on',i===SEL));show(RES[SEL])}else if(e.key==='Enter'){e.preventDefault();show(RES[Math.max(0,SEL)])}});
$('shk-list').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;SEL=+b.dataset.i;document.querySelectorAll('#shk-list button').forEach((x,i)=>x.classList.toggle('on',i===SEL));show(RES[SEL])});
$('shk-try').innerHTML='Try '+EX.tryNames.map(n=>`<button type="button" data-t="${n}">${n}</button>`).join('');
$('shk-try').addEventListener('click',e=>{const b=e.target.closest('[data-t]');if(!b)return;$('shk-q').value=b.dataset.t;list();$('shk-q').focus()});
document.addEventListener('click',e=>{const b=e.target.closest?.('#p-shops [data-copy]');if(!b)return;const k=b.dataset.copy,t=k==='ml'?$('shr-ml').textContent:k==='one'?$('shr-one').textContent:k==='menu'?corrected():'';try{navigator.clipboard.writeText(t)}catch(_){}const w=b.textContent;b.textContent='Copied';setTimeout(()=>b.textContent=w,1300)});
/* ---- menu check ---- */
const SAMPLE=EX.sample;
const TW=[[/^(indica|ind)\s*(dom(inant)?|lean(ing)?|heavy)$|^(hybrid)\s*[-,]?\s*indica\s*(dom(inant)?|lean(ing)?)?$|^indica\s*hybrid$/i,2],[/^(sativa|sat)\s*(dom(inant)?|lean(ing)?|heavy)$|^(hybrid)\s*[-,]?\s*sativa\s*(dom(inant)?|lean(ing)?)?$|^sativa\s*hybrid$/i,3],[/^(indica|ind|i)$/i,4],[/^(sativa|sat|s)$/i,5],[/^(hybrid|hyb|h)$/i,1]];
const typeOf=t=>{for(const [re,v] of TW)if(re.test(t.trim()))return v;return 0};
const priceish=t=>/^[$€£฿]?\s*\d+([.,]\d+)?\s*(g|gr|grams?|oz|8th|eighth|\/g|thb|usd|eur)?$/i.test(t.trim())||/^\d+\s*[$€£฿]$/.test(t.trim());
function parse(line){const raw=line.trim().replace(/^[-*•·\d.)\s]+(?=[A-Za-z#"'])/,'');if(!raw)return null;const parts=raw.split(/\s+[|·•\u2013\u2014-]\s+|\s*[|·•\u2013\u2014]\s*|\s*[,()\/\t]\s*|\s{2,}/).map(x=>x.trim()).filter(Boolean);
  let name=null,stated=0;for(const p of parts){const t=typeOf(p);if(t){stated=stated||t;continue}if(priceish(p))continue;if(!name)name=p}return name?{line:line.trim(),name,stated}:null}
let ROWS=[];
function check(){pendingAction=check;const lines=$('shm-t').value.split(/\n/).map(parse).filter(Boolean),seen=new Map();if(!IX){ensure();return}
  ROWS=lines.map(l=>{const r=search(l.name)[0],good=r&&['exact','alias','spelling'].includes(r.kind)?r:null,o={...l,r:good,v:'ok',note:''};
    if(!good){o.v='new';o.note='Not in the archive yet. Check the spelling, or send it in.';return o}
    const c=good.c;if(seen.has(c)){o.v='dup';o.note='Listed twice: same strain as line '+(seen.get(c)+1)+'.';return o}seen.set(c,lines.indexOf(l));
    const fixes=[];if(good.kind==='alias'){fixes.push(`"${l.name}" is an alias. Full name: ${c.n}.`);o.v='fix'}if(good.kind==='spelling'){fixes.push(`Spelling: ${c.n}.`);o.v='fix'}
    if(l.stated&&c.t&&l.stated!==c.t){const side=x=>POS[x]<2?-1:POS[x]>2?1:0;if(side(l.stated)!==side(c.t)&&side(l.stated)!==0&&side(c.t)!==0){fixes.push(`Type: you list ${TYPES[l.stated].toLowerCase()}, the evidence says ${TYPES[c.t].toLowerCase()}.`);o.v='fix'}else{fixes.push(`More precise: ${TYPES[c.t]}.`);if(o.v==='ok')o.v='ref'}}
    if(!l.stated&&c.t){fixes.push(`Add the type: ${TYPES[c.t]}.`);if(o.v==='ok')o.v='ref'}
    if(c.b>0){fixes.push(c.b===1?'A candidate: its type may still change.':'A wildflower: the archive cannot confirm it yet.');if(o.v==='ok')o.v='unc'}
    o.note=fixes.join(' ')||'Matches the archive.';return o});
  const n=k=>ROWS.filter(r=>r.v===k).length,V={ok:['Fine','ok'],fix:['Fix','fix'],ref:['More precise','ref'],unc:['Not confirmed','new'],new:['Not in archive','new'],dup:['Listed twice','dup']};
  const fine=n('ok');$('shp-in').hidden=true;const out=$('shm-out');out.hidden=false;
  out.innerHTML=`<div class="shp-top"><div class="shp-score"><b>${fine}<small>/${ROWS.length}</small></b><span>lines need nothing.<br>${ROWS.length-fine} could be better.</span></div>
      <div class="shp-f" id="shp-f"><button type="button" data-v="all" aria-pressed="true">All ${ROWS.length}</button>${['fix','ref','unc','new','dup','ok'].map(k=>n(k)?`<button type="button" data-v="${k}" aria-pressed="false"><i class="${V[k][1]}"></i>${V[k][0]} ${n(k)}</button>`:'').join('')}</div>
      <button type="button" class="shlink" id="shp-edit">Edit menu</button></div>
    <ol class="shp-doc" id="shp-doc">${ROWS.map((o,i)=>{const c=o.r&&o.r.c,changed=c&&(norm(c.n)!==norm(o.name)||(c.t&&o.stated!==c.t));
      return `<li class="v-${o.v}" data-v="${o.v}"><span class="pno">${String(i+1).padStart(2,'0')}</span><div class="pln">${changed||!c?`<s>${esc(o.line)}</s>`:''}${c?`<b>${esc(c.n)}</b>${c.t?`<span class="ptt" style="--a:${HEX[c.t][0]};--b:${(HEX[c.t][1]||HEX[c.t][0])}">${TYPES[c.t]}</span>`:'<span class="ptt none">type not settled</span>'}`:`<b class="un">${esc(o.name)}</b>`}</div><aside><span class="shv ${V[o.v][1]}">${V[o.v][0]}</span><span>${esc(o.note)}</span></aside></li>`}).join('')}</ol>
    <div class="shm-copy"><button type="button" class="shbtn" data-copy="menu">Copy the corrected menu</button><button type="button" class="shbtn shg" id="shm-csv">Copy as CSV</button><label><input type="checkbox" id="shm-ck" checked> add the line <span class="ckd">"Names and types checked against the Terpdex Archive · ${esc(REL)}"</span></label></div>`;
  $('shp-f').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;document.querySelectorAll('#shp-f button').forEach(x=>x.setAttribute('aria-pressed',x===b));document.querySelectorAll('#shp-doc li').forEach(li=>li.hidden=b.dataset.v!=='all'&&li.dataset.v!==b.dataset.v)};
  $('shp-edit').onclick=()=>{$('shp-in').hidden=false;out.hidden=true;$('shm-t').focus()};
  $('shm-csv').onclick=()=>{const q=v=>`"${String(v).replace(/"/g,'""')}"`,csv=['your line,archive name,type,status,verdict,note',...ROWS.map(o=>[o.line,o.r?o.r.c.n:'',o.r&&o.r.c.t?TYPES[o.r.c.t]:'',o.r?STN[o.r.c.b]:'',V[o.v][0],o.note].map(q).join(','))].join('\n');
    try{navigator.clipboard.writeText(csv)}catch(_){}const b=$('shm-csv');b.textContent='Copied · paste into a spreadsheet';setTimeout(()=>b.textContent='Copy as CSV',1800)}}
function corrected(){const out=[];const seen=new Set();for(const o of ROWS){if(o.v==='dup')continue;if(o.r){const c=o.r.c;if(seen.has(c))continue;seen.add(c);out.push(c.n+(c.t?' · '+TYPES[c.t]:''))}else out.push(o.name)}
  if($('shm-ck')&&$('shm-ck').checked)out.push('','Names and types checked against the Terpdex Archive · '+REL);return out.join('\n')}
$('shm-go').onclick=check;$('shm-sample').onclick=()=>{$('shm-t').value=SAMPLE;check()};
document.addEventListener('click',e=>{const a=e.target.closest?.('[data-shgo]');if(!a)return;e.preventDefault();$(a.dataset.shgo).scrollIntoView({behavior:'smooth',block:'start'});if(a.dataset.shgo==='sh-ck')setTimeout(()=>$('shk-q').focus({preventScroll:true}),500)});
/* the hero: a menu board that corrects itself, one line at a time */
/* the board's lines: what a menu says, and what the archive says */
function heroBoard(){const rows=EX.board.map(([w,st])=>{const r=search(w)[0];return {w,st,c:r&&r.c}}).filter(x=>x.c);
  $('shboard').innerHTML=`<div class="sb-h"><span>Today's menu</span><em>flower</em></div><ol>${rows.map((x,i)=>`<li data-i="${i}"><span class="sbn"><s>${esc(x.w)}</s><b>${esc(x.c.n)}</b></span><span class="sbt"><s>${x.st}</s><b style="--a:${HEX[x.c.t][0]};--b:${HEX[x.c.t][1]||HEX[x.c.t][0]}">${TYPES[x.c.t]}</b></span></li>`).join('')}</ol><div class="sb-f"><span class="pen"></span><span id="sb-n">checking…</span><em>Terpdex Archive · ${esc(REL)}</em></div>`;board()}
/* five types, not three: the real split of indexed records */
function fiveTypes(){const cnt=[0,0,0,0,0,0];let n=0;for(const c of D)if(c.b===0&&c.t){cnt[c.t]++;n++}if(!n)return;const pc=t=>Math.round(cnt[t]/n*100),h=pc(1)+pc(2)+pc(3);
  const seg=(t,label,w)=>`<div style="flex:${Math.max(w,1)} 1 0;min-width:${label.length>8?96:62}px;background:${TBG[t]}" title="${label}: ${Math.round(w)}%"><span>${label}</span><small>${Math.round(w)}%</small></div>`;
  $('shmap').innerHTML=`<h4>How the archive's ${fmt(n)} indexed strains split</h4><p>Most menus use three types. Almost ${h}% of indexed strains are hybrids, and most of those lean to one side. "Leaning" tells a customer which side, without saying anything about how it feels.</p>
    <div class="shrow"><span>Most menus</span><div class="shbar">${seg(4,'Indica',pc(4))}${seg(1,'Hybrid',h)}${seg(5,'Sativa',pc(5))}</div></div>
    <div class="shrow"><span>Terpdex</span><div class="shbar">${seg(4,'Indica',pc(4))}${seg(2,'Indica-leaning',pc(2))}${seg(1,'Hybrid',pc(1))}${seg(3,'Sativa-leaning',pc(3))}${seg(5,'Sativa',pc(5))}</div></div>
    <div class="note">Counted from ${esc(REL)} · indexed records with a confirmed type</div>`}
function legend(){const L=[[4,'Indica','The evidence points to the indica side.'],[2,'Hybrid, indica-leaning','A hybrid, closer to the indica side.'],[1,'Hybrid','A hybrid, between the two sides.'],[3,'Hybrid, sativa-leaning','A hybrid, closer to the sativa side.'],[5,'Sativa','The evidence points to the sativa side.']];
  $('shlegend').innerHTML=`<h4>The five types, for your menu board</h4><div class="shleg">${L.map(([t,n,d])=>`<div><i style="background:${TBG[t]}"></i><span><b>${n}</b><span>${d}</span></span><code>${HEX[t].join(' / ')}</code></div>`).join('')}</div><button type="button" class="shbtn shg" id="shleg-p">Print the legend</button>`;
  $('shleg-p').onclick=()=>{document.body.classList.add('shprint');window.print();setTimeout(()=>document.body.classList.remove('shprint'),500)}}
let BT=null;
function board(){
  const li=[...$('shboard').querySelectorAll('li')],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce){li.forEach(l=>l.classList.add('done'));$('sb-n').textContent=`${li.length} of ${li.length} checked`;return}
  let k=0;clearInterval(BT);BT=setInterval(()=>{if(!$('p-shops').classList.contains('on'))return;if(k<li.length){li[k].classList.add('done');k++;$('sb-n').textContent=`${k} of ${li.length} checked`}else if(k<li.length+3)k++;else{li.forEach(l=>l.classList.remove('done'));k=0;$('sb-n').textContent='checking…'}},1100)}
/* ---- five types, not three: the real split of indexed records ---- */
/* the section numbers get their icon like on the review board, once */
/* the hero board and the five types are in the HTML from the build; the board animates, the checker starts empty, the data loads on the first touch */
legend();empty();$('shk-n').textContent='…';ensure().then(()=>{$('shk-n').textContent=fmt(D.length)});
for(const id of ['shk-q','shm-t']){const el=$(id);if(el)el.addEventListener('focus',()=>{ensure()},{once:true})}
})();
