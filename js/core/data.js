// Where the tools get their data, and the only file that knows.
// Copyright (C) 2026 Yaku. Licensed under the GNU AGPL v3 or later, see LICENSE.
//
// A page sets window.TERPDEX_TOOLS before its script loads to point the tools somewhere else:
//   data           base URL that serves dex.json and lineage.json (default: the demo data in this repo)
//   recordHref     (card, slugs) => URL of a full record, or null to hide the "Full record" buttons
//   releaseLabel   text shown as "checked against ..." (default: built from the data's release)
//   cases          optional docket cases (see README), default none
//   onSendName     (name) => void, called when a shop sends in a name that is not on record
//   onEvidence     ({ name, slug, need, kind }) => void, called by "Send evidence"
// The Terpdex Archive itself will answer one lookup at a time from its server; when it does, only this file changes.
import { toD } from './cards.js';

export const CFG = Object.assign({ data: new URL('../../demo/', import.meta.url).href, recordHref: null, releaseLabel: null, cases: [] }, globalThis.TERPDEX_TOOLS || {});

let dexP = null, linP = null;
export function loadDex() {
  return (dexP ??= fetch(new URL('dex.json', CFG.data)).then((r) => r.json()).then((j) => ({ D: toD(j.cards), slugs: j.slugs || [], head: j })));
}
export function loadLineage() {
  return (linP ??= fetch(new URL('lineage.json', CFG.data)).then((r) => r.json()));
}
// A record's address, or null when this deployment has no record pages.
export const recordHref = (c, slugs) => (CFG.recordHref ? CFG.recordHref(c, slugs) : null);
// "checked against ..." under every result.
export const releaseLabel = (head) => CFG.releaseLabel || (head && head.release != null ? `Release ${head.release}${head.build ? ' · ' + head.build : ''}` : 'the archive');
// The children of every record: ref -> [[child index, status, kind], ...].
export function childrenOf(LIN){const CH={};for(const [c,ps] of Object.entries(LIN.p))for(const [ref,st,kd] of ps)if(typeof ref==='number')(CH[ref]=CH[ref]||[]).push([+c,st,kd]);return CH}
// How many parent links the lineage holds, for the page copy.
export const linkCount = (LIN) => Object.values(LIN.p).reduce((n, ps) => n + ps.length, 0);
