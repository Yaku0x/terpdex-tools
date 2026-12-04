// Tools for growers and breeders: the name check, the cross check, the path to indexed, and send evidence.
// Copyright (C) 2026 Yaku. Licensed under the GNU AGPL v3 or later, see LICENSE.
// The search lives in core/search.js, the data and the children map in core/data.js. Names, parents and evidence; never how to grow.
import { esc, TBG, TYPES, fmt } from './core/vocab.js';
import { loadDex, loadLineage, childrenOf, recordHref, releaseLabel, linkCount, CFG } from './core/data.js';
import { makeIndex, search as searchCore, parents as parentsCore, norm, lev } from './core/search.js';
const EX=Object.assign({
  nameTry:['Harbor Lanterns','Copper Mouth','Lantern Moth Supreme','Velvet Orchard'],
  crossTry:[['Harbor Lantern','Copper Moth'],['Velvet Compass','Quiet Orchard'],['Tin Kite','Moss Atlas']],
  pathTry:['Harbor Lantern','Paper Comet','Glass Meadow','Juniper Ferry']},CFG.growers||{});
/* "Send evidence": the deployment decides where it goes; without a handler the page says what would be sent */
document.addEventListener('click',(e)=>{const b=e.target.closest?.('[data-flag-open]');if(!b)return;e.preventDefault();const d=b.dataset,rec={name:d.flagName,slug:d.flagSlug,need:d.flagNeed,kind:d.flagKind};
  document.dispatchEvent(new CustomEvent('terpdex:evidence',{detail:rec}));if(CFG.onEvidence)CFG.onEvidence(rec);else{b.textContent='Demo · nothing is sent';b.disabled=true}});
(function(){
const $=id=>document.getElementById(id),STN=['indexed','candidate','wildflower'];
const sec=$('p-growers'),N={total:'…',links:'…'};
/* the list, the lineage and the cases arrive on the first touch; a click that came too early happens again once they are in */
let IX=null,D=[],LIN=null,CH=null,DK=[],SLUGS=[],REL='the archive',ensureP=null;
function ensure(){return ensureP??=Promise.all([loadDex(),loadLineage()]).then(([x,lin])=>{D=x.D;SLUGS=x.slugs;LIN=lin;REL=releaseLabel(x.head);CH=childrenOf(LIN);DK=CFG.cases||[];IX=makeIndex(D,DK);N.total=fmt(D.length);N.links=fmt(linkCount(LIN));$('grboard').innerHTML=heroBoard();nameCheck();if(!P.a||!P.b)cross();if($('grp-q').value.trim())plist()})}
const SHX={index:()=>!!IX,search:q=>IX?searchCore(IX,q):(ensure(),[]),parents:c=>parentsCore(LIN,D,c),norm,lev,get IX(){return IX}};const X=()=>SHX;
sec.addEventListener('focusin',()=>{ensure()},{once:true});
sec.addEventListener('click',e=>{if(IX)return;const b=e.target.closest('[data-xx],[data-gi2],[data-pi],[data-n],[data-gi]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();ensure().then(()=>b.click())},true);
const rank=c=>c.b*1e6-c.u*1e3-c.r;
const tagEl=(c,cls='')=>`<button type="button" class="gx-tag ${cls}" data-gi="${c.i}"><span class="hole"></span><b>${esc(c.n)}</b><span class="ty"><i style="background:${c.t?TBG[c.t]:'var(--line2)'}"></i>${c.t?TYPES[c.t]:'type not settled'}</span><em>${STN[c.b]}</em></button>`;
const packEl=c=>`<button type="button" class="gx-mini" data-gi="${c.i}"><span class="st" style="background:${c.t?TBG[c.t]:'var(--line2)'}"></span><b>${esc(c.n)}</b><em>${STN[c.b]}</em></button>`;
document.addEventListener('click',e=>{const b=e.target.closest?.('#p-growers [data-gi]');if(!b)return;const h=recordHref(D[+b.dataset.gi],SLUGS);if(h)location.href=h});
/* ---- 01 name check: the packet gets a stamp ---- */
function nameCheck(){const q=$('grn-q').value.trim(),x=X();if(!x)return;const k=x.norm(q),IX=x.IX,st=$('grn-stamp');if(k.length>=2&&!IX)return;
  if(k.length<2){st.hidden=true;$('grn-cross').textContent='parent × parent';$('grn-out').innerHTML=`<div class="gx-note"><span class="px">How it works</span><p>Write the name on the packet. We look for the exact name, the name used as an alias, close spellings that menus and customers could mix up, and names it builds on.</p><p class="sm">Only the archive's ${N.total} names. Trademarks and other lists are not ours to judge.</p></div>`;return}
  const exact=(IX.byN.get(k)||[]).slice().sort((a,b)=>rank(a)-rank(b)),alias=IX.byA.get(k),max=k.length<7?1:2,close=[],fam=[];
  for(const [n,c] of IX.all){if(n===k)continue;if(Math.abs(n.length-k.length)<=max&&x.lev(k,n,max)<=max)close.push(c);else if(n.length>=4&&k.length>=4&&(k.startsWith(n)||n.startsWith(k)))fam.push(c)}
  close.sort((a,b)=>rank(a)-rank(b));fam.sort((a,b)=>rank(a)-rank(b));
  let v,cls,txt,shelf=[];
  if(exact.length){v='Taken';cls='bad';txt=`A strain with this exact name is on record${exact.length>1?`, ${exact.length} times`:''}.`;shelf=exact}
  else if(alias){v='Taken';cls='bad';txt=`"${esc(q)}" is already used as another name for ${esc(alias.n)}.`;shelf=[alias]}
  else if(close.length){v='Too close';cls='warn';txt=`Close to ${close.length} name${close.length>1?'s':''} on record. Menus and customers could mix them up.`;shelf=close}
  else{v='Free';cls='ok';txt='No strain on record uses this name or a close spelling of it.'}
  st.hidden=false;st.className='stamp '+cls;st.textContent=v;
  const first=shelf[0],par=first?x.parents(first).filter(p=>p.ok):[];$('grn-cross').textContent=first&&par.length>=2?`on record: ${par[0].n} × ${par[1].n}`:'parent × parent';
  $('grn-out').innerHTML=`<div class="gx-verdict ${cls}"><b>${v==='Free'?'Free in the archive':v==='Too close'?'Too close to names on record':'Already on record'}</b><p>${txt}</p></div>
    ${shelf.length?`<div class="gx-shelf"><span class="px">Already on the shelf</span><div>${shelf.slice(0,6).map(packEl).join('')}</div></div>`:''}
    ${fam.length&&!exact.length?`<div class="gx-shelf"><span class="px">It builds on</span><div>${fam.slice(0,4).map(packEl).join('')}</div><p class="sm">Fine for a descendant, confusing if it is not one.</p></div>`:''}
    <p class="sm">Free here does not mean free everywhere. Once it is grown and sold under this name, send it in: it starts as a wildflower.</p>`}
let nt;$('grn-q').addEventListener('input',()=>{clearTimeout(nt);nt=setTimeout(nameCheck,120)});
$('grn-try').innerHTML='<span>Try</span>'+EX.nameTry.map(n=>`<button type="button" data-n="${n}">${n}</button>`).join('');
$('grn-try').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;$('grn-q').value=b.dataset.n;nameCheck()};
/* ---- 02 the cross: a pedigree chart ---- */
const P={a:null,b:null};
function kids(c){return [...new Set((CH?CH[c.i]||[]:[]).filter(k=>!k[2]).map(k=>k[0]))].map(i=>D[i])}
function sugg(w){const q=$('grx-'+w).value,x=X();if(!x)return;const R=x.search(q).slice(0,5);$('grx-s'+w).innerHTML=q.trim()&&!P[w]?R.map(r=>`<button type="button" data-w="${w}" data-gi2="${r.c.i}"><i style="background:${r.c.t?TBG[r.c.t]:'var(--line2)'}"></i>${esc(r.c.n)}<em>${kids(r.c).length} children</em></button>`).join(''):''}
['a','b'].forEach(w=>{$('grx-'+w).addEventListener('input',()=>{P[w]=null;sugg(w);cross()});$('grx-'+w).addEventListener('keydown',e=>{if(e.key==='Enter'){const f=$('grx-s'+w).querySelector('button');if(f)f.click()}})});
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-gi2]');if(!b)return;const w=b.dataset.w;P[w]=D[+b.dataset.gi2];$('grx-'+w).value=P[w].n;$('grx-s'+w).innerHTML='';cross()});
function chart(a,b,both,total){return `<div class="gx-tree"><div class="gx-join"><span>${esc(a.n)}</span><i>×</i><span>${esc(b.n)}</span></div><div class="gx-kids">${both.length?both.slice(0,8).map(c=>tagEl(c)).join(''):`<div class="gx-tag empty"><span class="hole"></span><b>Not on record</b><span class="ty">yours could be the first documented one</span></div>`}</div>${total>Math.min(8,both.length)?`<p class="sm">and ${total-Math.min(8,both.length)} more on record</p>`:''}</div>`}
function cross(){const o=$('grx-out');if(!P.a||!P.b){o.innerHTML=`<div class="gx-note c"><p>Write a parent on each tag and pick it from the list. We look through ${N.links} parent links for strains from both, in either order.</p><div class="gx-try"><span>Try</span>${EX.crossTry.map(([a,b])=>`<button type="button" data-xx="${esc(a)}|${esc(b)}">${esc(a)} × ${esc(b)}</button>`).join('')}</div></div>`;return}
  const ka=kids(P.a),kb=kids(P.b),both=ka.filter(c=>kb.includes(c)).sort((a,b)=>rank(a)-rank(b)),oa=ka.filter(c=>!both.includes(c)).sort((a,b)=>rank(a)-rank(b)),ob=kb.filter(c=>!both.includes(c)).sort((a,b)=>rank(a)-rank(b));
  o.innerHTML=`<div class="gx-verdict ${both.length?'info':'ok'}"><b>${both.length?`Documented: ${both.length} strain${both.length>1?'s':''} from this cross`:'Not documented yet'}</b><p>${both.length?'Strains on record with both parents, in either order.':'No strain in the archive comes from these two. That does not mean nobody made it; it means nobody documented it where the archive reads.'}</p></div>
    ${chart(P.a,P.b,both,both.length)}
    <div class="gx-fam"><div><span class="px">Also from ${esc(P.a.n)} · ${oa.length}</span><div>${oa.slice(0,8).map(packEl).join('')||'<p class="sm">no other children on record</p>'}</div></div><div><span class="px">Also from ${esc(P.b.n)} · ${ob.length}</span><div>${ob.slice(0,8).map(packEl).join('')||'<p class="sm">no other children on record</p>'}</div></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-xx]');if(!b)return;const [a,c]=b.dataset.xx.split('|'),x=X();P.a=x.search(a)[0].c;P.b=x.search(c)[0].c;$('grx-a').value=P.a.n;$('grx-b').value=P.b.n;$('grx-sa').innerHTML=$('grx-sb').innerHTML='';cross()});
/* ---- 03 path to indexed: a plant that grows up the archive ---- */
const PX=(rs)=>`<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${rs.map(([x,y,w,h,c])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`).join('')}</svg>`;
const L='var(--gx-leaf)',S='var(--gx-stem)',F='var(--sig)',SO='var(--gx-soil)';
const STAGE=[PX([[0,13,16,3,SO],[6,10,4,3,'var(--gx-seed)'],[7,9,2,1,'var(--gx-seed)']]),PX([[0,13,16,3,SO],[7,8,2,5,S],[4,6,3,2,L],[9,5,3,2,L]]),PX([[0,13,16,3,SO],[7,5,2,8,S],[3,7,4,2,L],[9,6,4,2,L],[5,3,3,2,L],[8,2,3,2,L]]),PX([[0,13,16,3,SO],[7,3,2,10,S],[2,8,5,2,L],[9,8,5,2,L],[3,5,4,2,L],[9,5,4,2,L],[6,1,4,2,L]]),PX([[0,13,16,3,SO],[7,4,2,9,S],[2,9,5,2,L],[9,9,5,2,L],[3,6,4,2,L],[9,6,4,2,L],[5,0,6,4,F],[6,4,4,1,F]])];
let GR=[];
function plist(){const q=$('grp-q').value,x=X();if(!x)return;GR=x.search(q).slice(0,5);$('grp-list').innerHTML=GR.map((r,i)=>`<button type="button" data-pi="${i}" class="${i===0?'on':''}"><i style="background:${r.c.t?TBG[r.c.t]:'var(--line2)'}"></i>${esc(r.c.n)}<em>${STN[r.c.b]}</em></button>`).join('');
  if(GR.length)path(GR[0].c);else if(q.trim().length>=3)$('grp-out').innerHTML=`<div class="gx-track">${STAGE.map((s,i)=>`<div class="gx-st ${i===0?'next':''}"><span class="ic">${s}</span><b>${['Name on record','Seen in a real place','Two independent places','Type confirmed','Parents on record'][i]}</b></div>`).join('')}</div><div class="gx-verdict mid"><b>Not in the archive yet</b><p>Once it is grown and sold under this name, send it in: it starts as a wildflower, the first stage.</p></div>`;else pempty()}
function pempty(){$('grp-out').innerHTML=`<div class="gx-track">${STAGE.map((s,i)=>`<div class="gx-st"><span class="ic">${s}</span><b>${['Name on record','Seen in a real place','Two independent places','Type confirmed','Parents on record'][i]}</b></div>`).join('')}</div><div class="gx-note"><p>Five stages from a name to an indexed strain. Type your strain's name to see how far it has grown, and what would help it grow next.</p></div>`}
$('grp-q').addEventListener('input',plist);
$('grp-list').addEventListener('click',e=>{const b=e.target.closest('[data-pi]');if(!b)return;document.querySelectorAll('#grp-list button').forEach(x=>x.classList.toggle('on',x===b));path(GR[+b.dataset.pi].c)});
$('grp-try').innerHTML='<span>Try</span>'+EX.pathTry.map(n=>`<button type="button" data-n="${n}">${n}</button>`).join('');
$('grp-try').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;$('grp-q').value=b.dataset.n;plist()};
function path(c){const x=X(),par=x.parents(c),steps=[['Name on record','It is in the archive.',true],['Seen in a real place','A shop, a seed catalogue or a lab has it.',!!(c.f&4)||c.u>=1],['Two independent places','Two places that do not copy each other.',c.u>=2],['Type confirmed','The evidence agrees on its type.',c.b===0&&!!c.t],['Parents on record','Who it comes from.',par.length>0]],done=steps.filter(s=>s[2]).length,nx=steps.findIndex(s=>!s[2]);
  const help=[];if(!(c.f&4)&&c.u<1)help.push(['A first real place','A shop menu, a seed pack or a catalogue page with this name.','first','origin']);else if(c.u<2)help.push(['A second independent place','A menu, catalogue or lab report from a place that did not copy the first.','place','origin']);
  if(!(c.b===0&&c.t))help.push(['Type evidence','A lab report settles a type fastest; a registry or two catalogues also count.','type','type']);if(!par.length)help.push(['Its parents','A seed pack or catalogue that names them, or your breeding notes.','parents','lin']);
  const cs=(DK).filter(k=>k.n.toLowerCase()===c.n.toLowerCase());
  $('grp-out').innerHTML=`<div class="gx-track">${steps.map(([t,d,ok],i)=>`<div class="gx-st ${ok?'ok':i===nx?'next':''}"><span class="ic">${STAGE[i]}</span><b>${t}</b><span>${d}</span></div>`).join('')}</div>
    <div class="gx-verdict ${c.b===0?'ok':c.b===1?'warn':'mid'}"><b>${esc(c.n)} · ${c.b===0?'indexed':c.b===1?'a candidate':'a wildflower'} · ${done} of 5</b><p>${c.b===0?'Fully grown in the archive. A lab report still strengthens it, and new places keep it current.':'Still growing. Here is what would help it up the next stage.'}</p></div>
    ${help.length?`<div class="gx-help">${help.map(([t,d,need,kind])=>`<div class="gx-e gx-small"><span class="flap"></span><b>${t}</b><p>${d}</p><button type="button" class="shlink" data-flag-open="evidence" data-flag-slug="${esc(SLUGS[c.i]||'')}" data-flag-name="${esc(c.n)}" data-flag-need="${need}" data-flag-kind="${kind}">Send evidence →</button></div>`).join('')}</div>`:''}
    ${cs.length?`<p class="sm">In the docket: ${cs.map(k=>`case ${String(k.no).padStart(4,'0')} (${k.st==='upheld'?'upheld':k.st==='review'?'in review':k.st})`).join(', ')}.</p>`:''}
    <div class="shr2-ft">${recordHref(c,SLUGS)?`<button type="button" class="shlink" data-gi="${c.i}">Full record →</button>`:'<span></span>'}<span>checked against ${esc(REL)}</span></div>`}
/* ---- the hero: the most documented cross, as a pedigree card ---- */
function heroBoard(){const pairs=new Map();
  for(const [ch,ps] of Object.entries(LIN.p)){const nums=ps.filter(p=>typeof p[0]==='number'&&!p[2]).map(p=>p[0]);if(nums.length<2)continue;const k=nums.slice(0,2).sort((a,b)=>a-b).join('|');(pairs.get(k)||pairs.set(k,[]).get(k)).push(+ch)}
  const best=[...pairs].filter(([k])=>k.split('|').every(i=>D[+i].b===0)).sort((a,b)=>b[1].length-a[1].length)[0];if(!best)return '';const [a,b]=best[0].split('|').map(i=>D[+i]),ch=best[1].map(i=>D[i]).sort((x,y)=>rank(x)-rank(y));
  return `<div class="gx-ph"><span class="px">From the pedigree book</span><em>the most documented cross on record</em></div>${chart(a,b,ch.slice(0,4),ch.length)}<div class="gx-pf">${ch.length} strains from this cross · ${N.links} parent links · ${esc(REL)}</div>`}
/* the hero's pedigree card is in the HTML from the build; the three tools start in their empty states, the data loads on the first touch */
nameCheck();cross();pempty();ensure();
})();
