# Terpdex tools

Free tools for cannabis shops, growers and breeders, from the [Terpdex](https://terpdex.app) open archive.

The archive records which strain names are real and what is documented about them: names, aliases, types, parents and the evidence behind each. It never says anything about effects, taste, strength or medical use, and it never names a shop, a grower or a source. These tools put that record to work.

> **Status:** in active development. The archive is planned to open to the public in 2027. The tools work today against a small demo dataset of invented names.

## The tools

**For shops** (`shops.html`)
- **Strain checker:** type the name on the label. You get the official name, its type on five steps, its parents, where it stands in the archive, and a menu line ready to copy. Nicknames, aliases and misspellings all resolve.
- **Menu check:** paste a whole menu, one strain per line. Prices, weights and your own type labels can stay. You get every line back proofread: spelling, aliases, duplicates and types, plus the corrected menu as text or CSV.
- **Five types, not three:** the indica, hybrid and sativa split as the archive actually records it, with a printable legend for a menu board.

**For growers and breeders** (`growers.html`)
- **Name check:** is a name taken, used as an alias, or so close to one on record that menus and customers would mix them up?
- **Has this cross been made?** Pick two parents and see every strain on record from that cross, in either order.
- **Path to indexed:** see where a strain stands, from a name to an indexed record, and which evidence would move it up.
- **Send evidence:** what counts as evidence, and what each piece proves.

## Run it

No build step and no dependencies. Serve the folder with any static file server:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening the HTML files straight from disk will not work, because browsers block module scripts and data requests from `file://`.

## Data

All data access goes through one file, `js/core/data.js`. By default it reads the demo dataset in `demo/`. **Every name in the demo is invented.** It is not archive data and does not describe real strains.

A page can point the tools elsewhere by setting `window.TERPDEX_TOOLS` before its script loads:

```html
<script>
  window.TERPDEX_TOOLS = {
    data: 'https://example.org/data/',            // serves dex.json and lineage.json
    recordHref: (card, slugs) => `/strain/${slugs[card.i]}`, // or leave out to hide "Full record"
    onSendName: (name) => { /* a shop sends in a name not on record */ },
    onEvidence: ({ name, slug, need, kind }) => { /* "Send evidence" was pressed */ },
  };
</script>
```

`demo/dex.json` and `demo/lineage.json` document the shape the tools expect. The Terpdex Archive itself does not offer bulk downloads; on terpdex.org the tools will answer one lookup at a time from its server, and only `data.js` changes for that.

## What is not here

The archive's data, its evidence and its gate rules (how a name becomes a candidate or an indexed strain) are not part of this repository. The method is described in plain words on terpdex.org. This repository is the tools only.

## Contributing

Issues and pull requests are welcome: bugs, accessibility, menu formats the menu check does not read yet, translations. Keep to the archive's line: facts only, never effects or strength, never naming a person, shop or source.

## License

Copyright (C) 2026 Yaku.

Licensed under the [GNU Affero General Public License v3.0](LICENSE) or later. You may use, change and share these tools. If you change them and offer them to others, including as a website or web service, you must publish your changed source under the same license.

Fonts are loaded from Google Fonts under their own licenses (SIL Open Font License).
