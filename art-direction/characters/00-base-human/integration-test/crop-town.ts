// Cuts West Bamfield out of the real map, so the test page doesn't load 45 MB.
import fs from "node:fs";
import { buildRegions } from "../../../../shared/map";
const X0 = 2304, Y0 = 832, N = 256; // whole chunks, so terrain meshing matches the game
const r = buildRegions().find((q) => q.id === "bamfield")!;
const tiles: number[] = [], elevation: number[] = [];
for (let y = Y0; y < Y0 + N; y++) for (let x = X0; x < X0 + N; x++) {
  tiles.push(r.map.tiles[y * r.map.width + x]);
  elevation.push(r.map.elevation[y * r.map.width + x]);
}
const inside = (o: { x: number; y: number }) => o.x >= X0 && o.y >= Y0 && o.x < X0 + N && o.y < Y0 + N;
const move = <T extends { x: number; y: number }>(o: T) => ({ ...o, x: o.x - X0, y: o.y - Y0 });
fs.writeFileSync(process.argv[2], JSON.stringify({
  width: N, height: N, tiles, elevation,
  buildings: r.buildings.filter(inside).map(move),
  trees: r.resourceNodes.filter((n) => n.kind === "tree" && inside(n)).map(move),
}));
