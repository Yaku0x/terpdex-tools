// The archive's vocabulary and small helpers: status and type names, the type swatches, the evidence kinds,
// number and escape helpers, the type spectrum.
// Copyright (C) 2026 Yaku. Licensed under the GNU AGPL v3 or later, see LICENSE.
export const STATUS=['Indexed','Candidate','Wildflower'];
export const STATUS_WHY=['Indexed. Physically seen, recorded in at least two independent places, type known.','Candidate. Looks real. Waiting for a final call from the archive team.','Wildflower. A trace of evidence, or none yet. Every player log and every upload helps.'];
export const TYPES=['Unknown','Hybrid','Hybrid + Indica','Hybrid + Sativa','Indica','Sativa'];
export const TBG=['var(--t-u)','var(--t-h)','linear-gradient(90deg,var(--t-i) 50%,var(--t-h) 50%)','linear-gradient(90deg,var(--t-h) 50%,var(--t-s) 50%)','var(--t-i)','var(--t-s)'];   /* as in the game: leaning hybrids are one swatch split in half */
export const TABBR=['?','H','HI','HS','I','S'];
export const STC=['var(--st-i)','var(--st-c)','var(--st-w)'];
export const TPOS=[-1,2,1,3,0,4];   /* place on the indica to sativa spectrum */
export const SPEC=[4,2,1,3,5];        /* type codes in spectrum order */
export const KIND=['Lab reports','Official registries','Competition results','Shop and dispensary menus','Culture','Medical programmes','Seed catalogues','Genetic studies','Reference works'];
export const KI=[0,1,2,3,5,6,7,8,4];   /* nine kinds: coffeeshop menus are part of menus; bit 4 is now Culture */
export const KSHORT=['lab','registry','cup','shop menu','culture','medical','seed','genome','reference'];
export const FLAGS=[['Landrace',1],['Has a CBD variant',2],['Physically seen',4]];
export const v=n=>`var(${n})`;
export const fmt=n=>n.toLocaleString('en-GB');
export const bits=m=>{let c=0;for(;m;m&=m-1)c++;return c};
export const sq=t=>`<span class="spec" title="${TYPES[t]}">${[0,1,2,3,4].map(i=>`<i${i===TPOS[t]?` style="background:${TBG[t]}"`:''}></i>`).join('')}</span>`;
export const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* the evidence seal's three groups of kinds: name, colour, the kind indexes in the group */
export const KGRP=[['Physically seen','var(--sig)',[0,1,2,3,5]],['Science','var(--ev-sci)',[7]],['On paper','var(--ev-pap)',[6,8]],['Culture','var(--ev-cul)',[4]]];
/* what each kind means, the evidence seal's hover */
export const KTIP=['A lab tested a sample sold under this name. It shows the plant was really there; chemistry never decides the type.','An official register (a government or plant variety list) names it.','It was entered in, or placed at, a cannabis contest.','Shops, dispensaries and coffeeshops sold it under this name. Shops in one market count together as one voice.','Magazines, music and slang mention it: the name lived in culture.','A medical cannabis programme lists or supplies it.','A seed seller lists it. That shows the name exists; a catalogue never decides the type.','A genetic or scientific study included it.','Books and other reference works describe it.'];
export const KLAB=['Lab','Registry','Cup','Menu','Culture','Medical','Seeds','Genetics','Reference'];
