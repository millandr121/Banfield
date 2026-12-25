#!/usr/bin/env node
// Renders characters from docs/art/characters/charkit.js to a PNG, so the art
// can be looked at without a browser. No dependencies.
//   node contact-sheet.cjs out.png                  all nine, tiers 1-3 + undressed
//   node contact-sheet.cjs out.png --builds         all nine in every build
//   node contact-sheet.cjs out.png --hair           every hair style, with and without a hat
//   node contact-sheet.cjs out.png --only pirate    one character, larger
const fs = require("fs"), path = require("path"), zlib = require("zlib");
require(path.resolve(__dirname, "../../../../docs/art/characters/charkit.js"));
const K = globalThis.Charkit;

const args = process.argv.slice(2), out = args[0] && !args[0].startsWith("--") ? args[0] : "contact-sheet.png";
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
const S = only ? 6 : 3, cols = Math.max(...rows.map((r) => r.length)), w = cols * K.W * S, h = rows.length * K.H * S;
const img = Buffer.alloc((w * 3 + 1) * h);
for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) img.set([143, 178, 172], y * (w * 3 + 1) + 1 + x * 3);
rows.forEach((r, j) => r.forEach(([id, look], i) => K.draw(id, look).forEach((p, k) => {
  if (!p) return;
  const px = (i * K.W + (k % K.W)) * S, py = (j * K.H + Math.floor(k / K.W)) * S;
  for (let a = 0; a < S; a++) for (let b = 0; b < S; b++) img.set(p, (py + a) * (w * 3 + 1) + 1 + (px + b) * 3);
})));
const crc = (b) => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0); } return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head.set([8, 2, 0, 0, 0], 8);
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", zlib.deflateSync(img)), chunk("IEND", Buffer.alloc(0))]));
console.log(`${out}: ${w}x${h}, ${rows.length} rows x ${cols} columns`);
