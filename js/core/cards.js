// A dex.json card becomes the object every script reads: i index, n name, b stage, t type, u independent places,
// r evidence rows, k kinds mask (coffeeshop menus folded into shop menus), f flags, g regions, a aliases, s search text.
// Copyright (C) 2026 Yaku. Licensed under the GNU AGPL v3 or later, see LICENSE.
export const toD=(cards)=>cards.map((c,i)=>({i,n:c[0],b:c[1],t:c[2],u:c[3],r:c[4],k:(c[5]&~16)|(c[5]&16?8:0),f:c[6],g:c[7],a:c[8]||[],s:(c[0]+' '+(c[8]||[]).join(' ')).toLowerCase()}));
