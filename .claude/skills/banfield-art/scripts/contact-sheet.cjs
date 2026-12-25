#!/usr/bin/env node
// Renders characters from art-direction/characters/charkit.js to a PNG, so the art
// can be looked at without a browser. No dependencies.
//   node contact-sheet.cjs out.png                  all nine, tiers 1-3 + undressed
//   node contact-sheet.cjs out.png --builds         all nine in every build
//   node contact-sheet.cjs out.png --hair           every hair style, with and without a hat
//   node contact-sheet.cjs out.png --only pirate    one character, larger
//   node contact-sheet.cjs --export                 refresh every sheet.png, the palette list and
//                                                   the drawing guide in art-direction/
const fs = require("fs"), path = require("path"), zlib = require("zlib");
require(path.resolve(__dirname, "../../../../art-direction/characters/charkit.js"));
const K = globalThis.Charkit;

const crc = (b) => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
// rows: [id, look, opts][][]. S: how many PNG pixels per art pixel. deco draws extra pixels per cell.
function render(rows, S, out, deco) {
  const cols = Math.max(...rows.map((r) => r.length)), w = cols * K.W * S, h = rows.length * K.H * S, stride = w * 3 + 1;
  const img = Buffer.alloc(stride * h);
  const put = (i, j, x, y, c) => { for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) img.set(c, ((j * K.H + y) * S + a) * stride + 1 + ((i * K.W + x) * S + b) * 3); };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) img.set([143, 178, 172], y * stride + 1 + x * 3);
  rows.forEach((r, j) => r.forEach(([id, look, opts], i) => {
    if (deco) deco((x, y, c) => put(i, j, x, y, c));
    K.draw(id, look, opts).forEach((p, k) => p && put(i, j, k % K.W, Math.floor(k / K.W), p));
  }));
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 2, 0, 0, 0], 8);
  fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", zlib.deflateSync(img)), chunk("IEND", Buffer.alloc(0))]));
  console.log(`${out}: ${w}x${h}, ${rows.length} rows x ${cols} columns`);
}

const args = process.argv.slice(2);
if (args.includes("--export")) { exportAll(); process.exit(0); }
const out = args[0] && !args[0].startsWith("--") ? args[0] : "contact-sheet.png";
const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;
if (only && !K.CHARACTERS[only]) { console.error(`Unknown character "${only}". Use one of: ${K.ORDER.join(", ")}`); process.exit(1); }
const ids = only ? [only] : K.ORDER, naked = K.SLOTS.slice();

let rows;
if (args.includes("--hair")) rows = [[], ["hat"]].map((off) => K.HAIRS.map((hair) => [only || "fisher", { ...K.defaults(only || "fisher"), hair, beard: "none", off }]));
else {
  const variants = args.includes("--builds")
    ? Object.keys(K.BUILDS).flatMap((build) => [{ build }, { build, off: naked }])
    : [{ tier: 1 }, { tier: 2 }, { tier: 3 }, { off: naked }];
  rows = only ? [variants.map((v) => [only, { ...K.defaults(only), ...v }])] : variants.map((v) => ids.map((id) => [id, { ...K.defaults(id), ...v }]));
}
render(rows, only ? 6 : 3, out);

function exportAll() {
  const root = path.resolve(__dirname, "../../../../art-direction"), chars = path.join(root, "characters"), off = K.SLOTS.slice();
  const dirs = { pirate: "01-pirate", surfer: "02-surfer", researcher: "03-marine-researcher", hippie: "04-hippie", animal: "05-animal-lover", fisher: "06-fisherperson", forager: "07-forager", trades: "08-tradesperson", summer: "09-seasonal-resident" };
  const bare = { trait: false };
  render(Object.keys(K.SKINS).map((skin) => Object.keys(K.BUILDS).map((build) => ["surfer", { ...K.defaults("surfer"), hair: "shaved", hairCol: "brown", beard: "none", build, skin, off }, bare])), 3, path.join(chars, "00-base-human/sheet.png"));
  for (const id of K.ORDER) {
    if (!dirs[id]) throw new Error(`Add a folder for "${id}" to dirs in contact-sheet.cjs`);
    const d = K.defaults(id), looks = [{ off }, { tier: 1 }, { tier: 2 }, { tier: 3 }];
    render([looks, ...Object.keys(K.CHARACTERS[id].dyes).slice(1).map((dye) => looks.map((l) => ({ ...l, dye })))].map((r) => r.map((l) => [id, { ...d, ...l }])), 4, path.join(chars, dirs[id], "sheet.png"));
  }
  // Blank template: a base body over guide lines (head top, chin, waist, feet, centre).
  render([[["surfer", { ...K.defaults("surfer"), hair: "shaved", beard: "none", off }, bare]]], 1, path.join(root, "templates/sprite-guide-64x80.png"), (put) => {
    for (const y of [22, 36, 54, 75]) for (let x = 0; x < K.W; x++) put(x, y, [214, 90, 70]);
    for (let y = 0; y < K.H; y++) { put(31, y, [70, 120, 200]); put(32, y, [70, 120, 200]); }
  });
  const list = (o) => Object.entries(o).map(([k, v]) => `| ${k} | ${[].concat(v).map((c) => `\`${c}\``).join(" ")} |`).join("\n");
  const table = (t, o) => `## ${t}\n\n| Name | Base colour |\n|---|---|\n${list(o)}\n`;
  fs.writeFileSync(path.join(root, "palettes/PALETTES.md"), ["# Palettes\n\nGenerated from `characters/charkit.js` by `contact-sheet.cjs --export`. Change colours\nin the kit, not here. Each base colour becomes four tones (see `PIXEL_RULES.md`).\n",
    table("Skin", K.SKINS), table("Hair", K.HAIR_COLOURS), ...K.ORDER.map((id) => table(`${K.CHARACTERS[id].name} outfits`, K.CHARACTERS[id].dyes))].join("\n"));
}
