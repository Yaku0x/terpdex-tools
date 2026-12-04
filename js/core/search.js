// The name search shared by every tool. makeIndex(D, cases) once; search(IX, q) gives up to eight hits: exact,
// alias (aliases ruled on in the docket count too, when cases are given), close spellings, then names that start
// with or contain the text. parents(LIN, D, c) reads the lineage.
// Copyright (C) 2026 Yaku. Licensed under the GNU AGPL v3 or later, see LICENSE.
export const norm=x=>x.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g,'');
export const rank=c=>c.b*1e6-c.u*1e3-c.r;
export function lev(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];let mn=i;for(let j=1;j<=b.length;j++){q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));mn=Math.min(mn,q[j])}if(mn>max)return max+1;p=q}return p[b.length]}
/* exact name, then alias, then a close spelling, then names that start with or contain what was typed */
export function makeIndex(D,cases){const byN=new Map(),byA=new Map(),all=[],PEND=new Map();
  for(const c of D){const k=norm(c.n);if(!k)continue;all.push([k,c]);(byN.get(k)||byN.set(k,[]).get(k)).push(c);for(const a of c.a){const ak=norm(a);if(ak&&!byA.has(ak))byA.set(ak,c)}}
  /* aliases the docket has ruled on: shipped and upheld ones count */
  for(const k of (cases||[]))if(k.m==='alias'&&(k.st==='upheld'||k.st==='shipped')){const m=/"([^"]+)"/.exec(k.claim||'');const c=D.find(x=>x.n.toLowerCase()===k.n.toLowerCase());if(m&&c){const ak=norm(m[1]);if(!byA.has(ak))byA.set(ak,c);if(k.st==='upheld')PEND.set(ak,k.no)}}
  return {byN,byA,all,PEND}}
export function search(IX,q){if(!IX)return[];const k=norm(q);if(!k)return[];const out=[],seen=new Set(),add=(c,kind,extra)=>{if(seen.has(c))return;seen.add(c);out.push({c,kind,...extra})};
  (IX.byN.get(k)||[]).slice().sort((a,b)=>rank(a)-rank(b)).forEach(c=>add(c,'exact'));
  const al=IX.byA.get(k);if(al)add(al,'alias',{as:q.trim()});
  if(!out.length&&k.length>=4){const max=k.length<7?1:2,f=[];for(const [n,c] of IX.all){if(Math.abs(n.length-k.length)>max)continue;const d=lev(k,n,max);if(d<=max)f.push([d,c])}
    f.sort((a,b)=>a[0]-b[0]||rank(a[1])-rank(b[1])).slice(0,4).forEach(([,c])=>add(c,'spelling',{as:q.trim()}))}
  const pre=[],sub=[];for(const [n,c] of IX.all){if(seen.has(c))continue;if(n.startsWith(k))pre.push(c);else if(k.length>=3&&n.includes(k))sub.push(c);if(pre.length>60)break}
  pre.sort((a,b)=>rank(a)-rank(b)).slice(0,8-out.length).forEach(c=>add(c,'name'));if(out.length<8)sub.sort((a,b)=>rank(a)-rank(b)).slice(0,8-out.length).forEach(c=>add(c,'name'));
  return out.slice(0,8)}
export function parents(LIN,D,c){const L=LIN?LIN.p[c.i]:null;if(!L)return[];return L.map(([ref,st])=>({n:typeof ref==='number'?D[ref].n:ref,c:typeof ref==='number'?D[ref]:null,ok:st===0||st===1}))}
