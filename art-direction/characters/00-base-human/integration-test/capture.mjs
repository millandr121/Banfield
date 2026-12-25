// Builds the test page from the game's own source and takes the pictures.
//   npm ci && node art-direction/characters/00-base-human/integration-test/capture.mjs <work-folder> <shots.json> [pattern: only these shots]
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../../.."), out = path.resolve(process.argv[2]);
const req = createRequire(import.meta.url), { build } = createRequire(req.resolve("vite"))("esbuild");
fs.mkdirSync(out, { recursive: true });
if (!fs.existsSync(`${out}/town.json`)) {
  await build({ entryPoints: [`${here}/crop-town.ts`], bundle: true, platform: "node", format: "cjs", outfile: `${out}/crop.cjs`, logLevel: "error" });
  execFileSync("node", ["--max-old-space-size=6000", `${out}/crop.cjs`, `${out}/town.json`], { stdio: "inherit" });
}
const atlas = fs.readFileSync(`${here}/../views-proposed/eight-directions-PROPOSED.png`).toString("base64");
await build({ entryPoints: [`${here}/test.ts`], bundle: true, format: "iife", outfile: `${out}/test.js`, logLevel: "error", nodePaths: [`${root}/node_modules`],
  define: { ATLAS: JSON.stringify(`data:image/png;base64,${atlas}`) } });
fs.writeFileSync(`${out}/index.html`, `<body style="margin:0"><div><canvas></canvas></div><script>const TOWN=${fs.readFileSync(`${out}/town.json`)}</script><script src="test.js"></script>`);
const { chromium } = req("playwright");
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
page.on("pageerror", (e) => console.log("page error:", e.message)); page.on("console", (m) => m.type() === "error" && console.log(m.text()));
await page.goto(`file://${out}/index.html`); await page.evaluate(() => T.ready());
const plan = JSON.parse(fs.readFileSync(process.argv[3]));
await page.evaluate((p) => { for (const q of p.crates ?? []) T.crate(...q); for (const q of p.posts ?? []) T.post(...q); }, plan);
const only = new RegExp(process.argv[4] ?? ".");
for (const [name, s] of Object.entries(plan.shots)) {
  if (!only.test(name)) continue;
  const { info, png } = await page.evaluate((q) => T.shot(q), s);
  fs.writeFileSync(`${out}/${name}.png`, Buffer.from(png.split(",")[1], "base64"));
  if (!plan.quiet) console.log(name, JSON.stringify(info));
}
await browser.close();
