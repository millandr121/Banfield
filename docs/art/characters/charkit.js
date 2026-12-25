// Banfield character kit: draws every main character as layered pixel art.
// Plain script: sets globalThis.Charkit, in a browser or in node.
//
// Coordinates: x is relative to the body's centre line (right side 0, 1, 2...,
// left side -1, -2, -3...), y is absolute with 0 at the top of the sprite.
// Light always comes from the upper left.
(function (root) {
  const W = 64, H = 80, CX = 32;

  // ---------- colour ----------
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const COOL = [30, 26, 66], WARM = [255, 240, 196];
  const cache = {};
  // One base colour in, four tones out: line, shadow, base, light.
  // Shadows lean cool and lights lean warm, so nothing just goes grey.
  function ramp(h) {
    if (Array.isArray(h)) return h;
    const b = hex(h);
    return (cache[h] ||= [mix(b, COOL, 0.68), mix(b, COOL, 0.3), b, mix(b, WARM, 0.32)]);
  }

  // ---------- choices ----------
  const SKINS = { porcelain: "#f3cfb4", sand: "#dfa67c", honey: "#c58552", umber: "#96592f", walnut: "#784729", ebony: "#573226" };
  const HAIR_COLOURS = { black: "#2b2530", brown: "#5e3a26", auburn: "#94432a", blond: "#d2a650", silver: "#a9b0b5", kelp: "#5d7a35", teal: "#2f8f92", coral: "#e0664f" };
  const HAIRS = ["crop", "long", "curly", "bun", "locs", "shaved"];
  const BEARDS = ["none", "moustache", "full"];
  // torso: half-width at given rows. leg: width of one leg. arm: arm width.
  const BUILDS = {
    lean: { torso: { 38: 5, 40: 6, 45: 6, 49: 5, 54: 6 }, leg: { 54: 6, 60: 5, 72: 4 }, arm: 3 },
    curvy: { torso: { 38: 4, 40: 6, 44: 7, 49: 5, 54: 8 }, leg: { 54: 8, 59: 7, 66: 5, 72: 4 }, arm: 3 },
    strong: { torso: { 38: 6, 40: 9, 45: 9, 50: 7, 54: 7 }, leg: { 54: 7, 60: 7, 66: 5, 72: 5 }, arm: 5 },
    round: { torso: { 38: 6, 40: 8, 45: 9, 50: 10, 54: 9 }, leg: { 54: 9, 60: 7, 72: 5 }, arm: 4 },
  };
  const SLOTS = ["hat", "top", "bottom", "feet", "item"];

  function at(keys, y) {
    const k = Object.keys(keys).map(Number);
    if (y <= k[0]) return keys[k[0]];
    for (let i = 1; i < k.length; i++) if (y <= k[i]) {
      const t = (y - k[i - 1]) / (k[i] - k[i - 1]);
      return Math.round(keys[k[i - 1]] + (keys[k[i]] - keys[k[i - 1]]) * t);
    }
    return keys[k[k.length - 1]];
  }

  // ---------- painter ----------
  function painter(build) {
    const px = new Array(W * H).fill(null);
    const B = BUILDS[build];
    const idx = (x, y) => (x + CX < 0 || x + CX >= W || y < 0 || y >= H ? -1 : y * W + x + CX);
    const g = { px, B, build };
    g.get = (x, y) => px[idx(x, y)];
    g.dot = (x, y, c) => { const i = idx(x, y); if (i >= 0) px[i] = typeof c === "string" ? hex(c) : c; };
    g.sym = (x, y, c) => { g.dot(x, y, c); g.dot(-1 - x, y, c); };
    // spans: [y, x0, x1][]. col: hex, ramp, or (x, y) => hex | ramp.
    // Every form is lit the same way, and darkens what it overlaps by one pixel.
    g.paint = (spans, col, o = {}) => {
      const inside = new Set();
      for (const [y, a, b] of spans) for (let x = a; x <= b; x++) inside.add(y * 1000 + x);
      if (o.line !== false) for (const k of inside) {
        const y = Math.floor((k + 500) / 1000), x = k - y * 1000;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (inside.has((y + dy) * 1000 + x + dx)) continue;
          const p = g.get(x + dx, y + dy);
          if (p) g.dot(x + dx, y + dy, mix(p, COOL, 0.42));
        }
      }
      for (const [y, a, b] of spans) for (let x = a; x <= b; x++) {
        if (o.minY && y < o.minY) continue;
        const c = typeof col === "function" ? col(x, y) : col;
        if (!c) continue;
        const r = ramp(c), n = b - a + 1, u = (x - a + 0.5) / n;
        let t = 2;
        if (!o.flat) {
          if (n >= 3 && u > 0.7) t = 1;
          else if (n >= 4 && u < 0.24) t = 3;
          if (o.top && y === spans[0][0]) t = 3;
          if (o.foot && y >= spans[spans.length - 1][0] - 1) t = 1;
        }
        g.dot(x, y, r[t]);
      }
    };
    const rows = (y0, y1, f) => { const s = []; for (let y = y0; y <= y1; y++) s.push([y, ...f(y)]); return s; };
    g.rows = rows;
    g.box = (x0, y0, x1, y1, c, o) => g.paint(rows(y0, y1, () => [x0, x1]), c, o);
    g.ell = (cx, cy, rx, ry, c, o) => g.paint(rows(Math.ceil(cy - ry), Math.floor(cy + ry), (y) => {
      const w = rx * Math.sqrt(Math.max(0, 1 - ((y - cy) / (ry + 0.4)) ** 2));
      return [Math.round(cx - w), Math.round(cx + w)];
    }), c, o);
    g.stamp = (x, y, art, pal) => art.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) g.dot(x + i, y + j, pal[ch]); }));
    // ---- body-fitted forms: clothing uses these, so it fits every build ----
    g.torsoW = (y) => at(B.torso, y);
    g.torso = (y0, y1, c, grow = 0, o) => g.paint(rows(y0, y1, (y) => [-g.torsoW(y) - grow, g.torsoW(y) - 1 + grow]), c, o);
    g.legSpan = (y, grow = 0) => { const i = y < 57 ? 0 : 1; return [Math.max(0, i - (grow > 1 ? 1 : 0)), i + at(B.leg, y) - 1 + grow - (y < 57 ? 0 : 1)]; };
    const both = (f) => { f(-1); f(1); };
    const side = (s, [a, b]) => (s > 0 ? [a, b] : [-1 - b, -1 - a]);
    g.legs = (y0, y1, c, grow = 0, o) => both((s) => g.paint(rows(y0, y1, (y) => side(s, g.legSpan(y, grow))), c, o));
    g.flare = (y0, y1, c, by, o) => both((s) => g.paint(rows(y0, y1, (y) => { const [a, b] = g.legSpan(y, 1); return side(s, [a, b + Math.round((by * (y - y0)) / (y1 - y0))]); }), c, o));
    g.feet = (y0, c, grow = 0, o) => both((s) => g.paint(rows(y0, 75, (y) => { const [a, b] = g.legSpan(72, grow); return side(s, [a, b + (y > 73 ? 1 : 0)]); }), c, o));
    const hip = Math.max(at(B.torso, 50), at(B.torso, 54));
    g.armSpan = (s, y, grow = 0) => {
      const t = Math.min(1, Math.max(0, (y - 39) / 14)), a = Math.round(at(B.torso, 40) - 1 + (hip + 1 - at(B.torso, 40) + 1) * t);
      const w = B.arm - (B.arm > 4 && y > 50 ? 1 : 0), top = y === 39 ? 1 : 0;
      return side(s, [a - (grow > 1 ? 1 : 0), a + w - 1 + grow - top]);
    };
    g.arm = (s, y0, y1, c, grow = 0, o) => g.paint(rows(y0, y1, (y) => g.armSpan(s, y, grow)), c, o);
    g.arms = (y0, y1, c, grow = 0, o) => both((s) => g.arm(s, y0, y1, c, grow, o));
    // Items are held just outside the arm, on the viewer's left, so the body
    // never hides them. The fist is drawn over the item afterwards.
    g.hand = () => [g.armSpan(-1, 55)[0] - 2, 56];
    g.fist = () => { const [x] = g.hand(), c = g.get(x + 3, 56); if (c) g.box(x - 1, 55, x + 3, 57, [mix(c, COOL, 0.6), mix(c, COOL, 0.25), c, mix(c, WARM, 0.25)]); };
    // Dark line around the finished figure, tinted by what it surrounds.
    g.outline = () => {
      const src = px.slice();
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (src[y * W + x]) continue;
        for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
          const X = x + dx, Y = y + dy;
          if (X < 0 || Y < 0 || X >= W || Y >= H || !src[Y * W + X]) continue;
          px[y * W + x] = mix(src[Y * W + X], [18, 16, 38], 0.78);
          break;
        }
      }
    };
    return g;
  }

  // ---------- head and hair ----------
  const SKULL = [4, 5, 6, 7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4, 3];
  function head(g, L, blink) {
    const sk = ramp(L.skin), hc = ramp(L.hairCol);
    g.paint(SKULL.map((w, i) => [22 + i, -w, w - 1]), sk);
    g.sym(7, 29, sk[1]); g.sym(7, 30, sk[1]); g.sym(7, 31, sk[0]);
    for (const x of [-5, 3]) {
      if (blink) { g.dot(x, 31, sk[0]); g.dot(x + 1, 31, sk[0]); continue; }
      g.dot(x, 29, "#1d1a2b"); g.dot(x + 1, 29, "#1d1a2b");
      g.dot(x, 30, "#ffffff"); g.dot(x + 1, 30, "#1d1a2b");
      g.dot(x, 31, L.eye || "#2c4a5a"); g.dot(x + 1, 31, "#1d1a2b");
    }
    for (const x of [-6, -5, -4, 3, 4, 5]) g.dot(x, 27, hc[1]);
    g.dot(-1, 32, sk[1]); g.dot(0, 32, sk[1]); g.dot(0, 31, sk[1]);
    // On deep skin a darker mouth vanishes, so it goes warmer and lighter.
    const deep = sk[2][0] < 130, lip = deep ? mix(sk[2], [214, 112, 100], 0.42) : mix(sk[1], [150, 40, 50], 0.45);
    for (const x of [-2, -1, 0, 1]) g.dot(x, 34, lip);
    g.dot(2, 33, lip);
    const blush = mix(sk[2], [226, 92, 84], 0.28);
    g.dot(-6, 32, blush); g.dot(-5, 32, blush); g.dot(4, 32, blush); g.dot(5, 32, blush);
  }
  function beard(g, L) {
    const h = ramp(L.hairCol);
    if (L.beard === "moustache") { for (let x = -3; x < 3; x++) g.dot(x, 33, h[x > 0 ? 1 : 2]); g.dot(-4, 34, h[2]); g.dot(3, 34, h[1]); }
    if (L.beard === "full") {
      g.paint([[31, -7, -7], [32, -7, -6], [33, -7, -3], [34, -7, -4], [35, -6, 5], [36, -6, 5], [37, -5, 4], [38, -4, 3], [39, -2, 1]], h, { line: false });
      g.paint([[31, 6, 6], [32, 5, 6], [33, -3, 6], [34, 3, 6]], h[1] && ((x) => [0, h[1], h[x > 2 ? 1 : 2], h[2]]), { line: false });
    }
  }
  function hairBack(g, L) {
    const h = ramp(L.hairCol), dk = [h[0], h[0], h[1], h[1]];
    if (L.hair === "long") g.paint(g.rows(24, 47, (y) => { const w = y < 30 ? 9 : y < 42 ? 10 : 10 - (y - 41); return [-w, w - 1]; }), dk);
    if (L.hair === "locs") g.paint(g.rows(24, 46, (y) => { const w = y < 28 ? 9 : 10; return [-w, w - 1]; }), (x, y) => ((x + 40) % 3 === 0 ? [h[0], h[0], h[0], h[0]] : y > 43 && (x + 40) % 2 ? null : [h[0], h[1], h[1], h[2]]), { flat: false });
    if (L.hair === "curly") g.ell(-0.5, 28, 11, 9, dk);
  }
  function hairFront(g, L, minY) {
    const h = ramp(L.hairCol), o = { minY }, sk = ramp(L.skin);
    const cap = [[20, -4, 3], [21, -6, 5], [22, -7, 6], [23, -8, 7], [24, -8, 7]];
    const shine = () => { if (!minY) for (const [x, y] of [[-5, 22], [-4, 22], [-3, 22], [-6, 23], [-5, 23]]) g.dot(x, y, h[3]); };
    if (L.hair === "shaved") {
      const m = mix(sk[2], h[2], 0.45), d = mix(sk[1], h[1], 0.45);
      if (!minY) g.paint([[22, -4, 3], [23, -5, 4], [24, -6, 5], [25, -7, 6]], [d, d, m, mix(m, sk[3], 0.4)], { line: false });
      return;
    }
    if (L.hair === "crop") { g.paint([...cap, [25, -8, 4], [26, -8, 1]], h, o); g.paint([[25, 5, 7], [26, 6, 7], [27, 7, 7], [28, 7, 7]], [h[0], h[1], h[1], h[1]], { ...o, line: false }); g.paint([[27, -8, -7], [28, -8, -8]], h, { line: false }); shine(); }
    if (L.hair === "long") {
      g.paint([...cap, [25, -8, -1], [26, -8, -3]], h, o); g.paint([[25, 1, 7], [26, 3, 7]], [h[0], h[1], h[2], h[2]], { ...o, line: false });
      g.paint(g.rows(27, 43, (y) => [y > 40 ? -9 : -10, y < 34 ? -8 : -7]), h); g.paint(g.rows(27, 43, (y) => [y < 34 ? 7 : 6, y > 40 ? 8 : 9]), [h[0], h[1], h[1], h[2]]); shine();
    }
    if (L.hair === "curly") {
      for (const [x, y, r] of [[7, 26, 3], [9, 30, 2], [4, 21, 4], [-9, 26, 3], [-10, 30, 2], [-6, 21, 4], [-1, 19, 4]]) if (!minY || y > minY) g.ell(x, y, r, r - 0.5, h, o);
      for (const [x, y] of [[-5, 25], [-1, 24], [3, 25]]) g.ell(x, y, 2.4, 1.6, h, { ...o, line: false });
      if (!minY) for (const [x, y] of [[-7, 20], [-2, 17], [3, 19], [-5, 24], [-10, 25]]) { g.dot(x, y, h[3]); g.dot(x + 1, y, h[3]); }
    }
    if (L.hair === "bun") { if (!minY) g.ell(-0.5, 17.5, 3.6, 3, h); g.paint([...cap, [25, -8, 7]], h, o); g.paint([[26, -8, -6], [27, -8, -7]], h, { line: false }); g.paint([[26, 5, 7], [27, 6, 7]], [h[0], h[1], h[1], h[1]], { line: false }); shine(); }
    if (L.hair === "locs") {
      g.paint([...cap, [25, -8, 7]], (x) => ((x + 40) % 3 === 0 ? [h[0], h[0], h[1], h[1]] : h), o);
      for (const x of [-10, -8, 7, 9]) g.paint(g.rows(25, 42 + (x % 3), () => [x - 1 + (x > 0 ? 0 : 1), x + (x > 0 ? 0 : 1)]), (_, y) => (y % 5 === 4 ? [h[0], h[0], h[1], h[1]] : h));
    }
  }

  // ---------- shared clothing pieces ----------
  const BRASS = "#d9a441", STEEL = "#aeb9c0", LEATHER = "#6b4329", WOOD = "#8f6238", BONE = "#efe6d2", RUBBER = "#33413f";
  const patch = (g, x, y, c) => { const r = ramp(c); g.box(x, y, x + 2, y + 2, r, { line: false, flat: true }); g.dot(x - 1, y, r[0]); g.dot(x + 3, y + 2, r[0]); g.dot(x, y + 3, r[0]); };
  const ragged = (c, y1) => (x, y) => (y >= y1 && (x + 40) % 3 === 0 ? null : c);
  const belt = (g, c, y = 53, buckle = BRASS) => { g.torso(y, y + 1, c, 1); if (buckle) g.box(-2, y, 1, y + 1, buckle, { flat: true, line: false }); };
  const collar = (g, c) => { const r = ramp(c); for (const [x, y] of [[3, 38], [4, 38], [2, 39], [3, 39], [1, 40], [2, 40]]) { g.dot(-1 - x, y, r[3]); g.dot(x, y, r[2]); } };
  const vNeck = (g, d = 3) => { const s = ramp(g.L.skin); for (let i = 0; i < d; i++) for (let x = -d + i; x < d - i; x++) g.dot(x, 38 + i, s[i ? 2 : 1]); };
  // An open front: left and right halves of a jacket, following the body.
  const open = (g, y0, y1, c, gap, grow = 2) => {
    g.paint(g.rows(y0, y1, (y) => [-g.torsoW(Math.min(y, 54)) - grow, -gap - 1]), c);
    g.paint(g.rows(y0, y1, (y) => [gap, g.torsoW(Math.min(y, 54)) - 1 + grow]), c);
  };
  const pole = (g, x, y0, y1, c) => { const r = ramp(c); for (let y = y0; y <= y1; y++) { g.dot(x, y, r[3]); g.dot(x + 1, y, r[1]); } };
  const boots = (g, y, c, cuff) => { g.legs(y, 72, c, 1); g.feet(73, c, 1, { foot: true }); if (cuff) g.legs(y, y + 1, cuff, 2); };

  // ---------- the nine ----------
  // Each has: trait (body, never comes off), and clothes by slot for tier 1-3.
  const CHARACTERS = {
    pirate: {
      name: "Pirate", creature: "Giant Pacific octopus", trait: "One arm is a tentacle, suckers and all",
      tiers: ["Shipwrecked", "Deckhand", "Captain"],
      dyes: { oxblood: ["#8c2a34", "#d8c9a4"], tar: ["#2c4a68", "#d6d3c4"], kelp: ["#59692f", "#e2cf98"] },
      look: { skin: "honey", hair: "locs", hairCol: "black", beard: "full", build: "strong" },
      limb: "tentacle",
      traitArm(g) {
        const c = ramp("#b5453c"), [a] = g.armSpan(1, 47), w = g.B.arm + 1;
        const wob = [0, 0, 0, 0, 1, 1, 2, 2, 2, 2, 1, 1, 0, -1, -1, 0, 1, 3];
        g.paint(wob.map((d, i) => [47 + i, a + d, a + d + Math.max(1, w - Math.floor(i / 4))]), c);
        g.paint([[63, a + 4, a + 6], [62, a + 6, a + 7], [61, a + 6, a + 7]], c, { line: false });
        for (let i = 1; i < 16; i += 3) { g.dot(a + wob[i], 47 + i, "#f6cdb0"); g.dot(a + wob[i], 48 + i, "#e09a84"); }
      },
      traitSkin(g) { for (const [x, y] of [[-6, 40], [-4, 42], [-6, 43]]) g.dot(x, y, "#c65a4c"); },
      item(g, t) {
        const [x] = g.hand(-1), s = ramp(t > 1 ? "#c3ced3" : "#8d8f86");
        const n = t === 1 ? 14 : 24;
        for (let i = 0; i < n; i++) { const b = x - 2 - Math.round((i / 10) ** 2 * 1.1); g.dot(b, 53 - i, s[3]); g.dot(b + 1, 53 - i, s[2]); if (i < n - 3) g.dot(b + 2, 53 - i, s[1]); }
        g.box(x - 4, 53, x + 2, 54, t > 2 ? BRASS : LEATHER); pole(g, x, 55, 60, LEATHER);
      },
      bottom(g, t, [a]) {
        const c = t === 1 ? "#7b6a52" : "#4a3b38";
        g.legs(54, t === 1 ? 65 : 68, t === 1 ? ragged(c, 65) : c, 1); if (t === 1) patch(g, -5, 60, "#a3906c");
      },
      feet(g, t) { if (t > 1) boots(g, 64, t > 2 ? "#33272a" : LEATHER, t > 2 ? "#6b4a3a" : null); if (t === 3) g.box(-5, 73, -4, 74, BRASS, { flat: true, line: false }); if (t === 1) g.legs(70, 71, "#cbb98f", 1); },
      top(g, t, [a, b]) {
        const st = (x, y) => (y % 4 < 2 ? BONE : a);
        g.torso(39, 54, t === 1 ? (x, y) => (y >= 54 && (x + 40) % 3 === 0 ? null : st(x, y)) : t === 2 ? st : BONE, 1); vNeck(g, 4);
        if (t === 2) { open(g, 39, 53, "#5a4334", 4, 1); }
        if (t > 1) { g.torso(51, 53, t === 2 ? a : b, 1); g.box(3, 53, 5, 59, t === 2 ? a : b); }
        if (t === 3) {
          open(g, 39, 65, a, 4);
          for (let y = 41; y < 65; y++) { g.dot(-6, y, BRASS); g.dot(5, y, "#b07f2e"); }
          for (const y of [43, 47, 51]) { g.dot(-8, y, "#ffe39a"); g.dot(7, y, "#ffe39a"); }
        }
      },
      sleeves(g, t, [a]) {
        const st = (x, y) => (y % 4 < 2 ? BONE : a);
        if (t < 3) { g.arm(-1, 39, 49, st, 1); g.arm(1, 39, 46, st, 1); return; }
        g.arms(39, 46, a, 1); g.arm(-1, 47, 52, a, 1); g.arm(-1, 51, 53, BRASS, 2); g.arm(1, 45, 47, BRASS, 2);
        g.arms(39, 40, BRASS, 2);
      },
      hat(g, t, [a, b]) {
        if (t < 3) { g.paint([[20, -5, 4], [21, -7, 6], [22, -8, 7], [23, -8, 7], [24, -8, 7], [25, -8, 7]], a); for (const [x, y] of [[-5, 22], [-1, 23], [3, 22], [5, 24], [-3, 24]]) g.dot(x, y, BONE); g.paint([[25, 7, 10], [26, 8, 11], [27, 9, 11], [28, 10, 11]], a); return; }
        const c = "#2f2833";
        g.paint([[15, -5, 4], [16, -7, 6], [17, -7, 6], [18, -8, 7], [19, -8, 7], [20, -8, 7]], c);
        g.paint([[19, -14, -12], [20, -14, -9], [21, -14, 13], [22, -13, 12], [23, -11, 10], [24, -8, 7]], c); g.paint([[19, 11, 13], [20, 8, 13]], c, { line: false });
        for (let x = -13; x < 13; x++) g.dot(x, x < -8 || x > 7 ? 21 : 22, BRASS);
        g.ell(-0.5, 18, 2, 1.6, BONE); g.dot(-1, 18, "#8d7a5c"); g.dot(0, 17, "#8d7a5c");
        g.paint([[9, 10, 13], [10, 8, 13], [11, 7, 12], [12, 6, 11], [13, 6, 10], [14, 6, 9], [15, 6, 8], [16, 6, 7]], a);
      },
      hatY: 25,
    },
    surfer: {
      name: "Surfer", creature: "Pacific spiny dogfish", trait: "Dorsal fin, forearm fins, rib gills",
      tiers: ["Hand-me-down suit", "Winter suit", "Local legend"],
      dyes: { lagoon: ["#1f7f8c", "#f2b63c"], coral: ["#d2523f", "#f5e6c8"], moss: ["#5c7a3a", "#f0a35c"] },
      look: { skin: "sand", hair: "long", hairCol: "blond", beard: "none", build: "lean" },
      traitBack(g) { const x = g.torsoW(40) + g.B.arm - 3; g.paint(g.rows(27, 46, (y) => [y > 41 ? x + (y - 41) * 2 : x, x + Math.round(12 * ((y - 27) / 19) ** 0.75)]), (i, y) => (i > x + 12 * ((y - 27) / 19) ** 0.75 - 2 ? "#a9bcc4" : "#718893")); },
      traitSkin(g) { const w = g.torsoW(46), d = "#7d4a45"; for (const y of [44, 46, 48]) { g.dot(w - 2, y, d); g.dot(w - 3, y, d); g.dot(-w + 1, y, d); g.dot(-w + 2, y, d); } },
      traitArm(g) {
        for (const s of [-1, 1]) {
          g.arm(s, 47, 57, "#7e939c", 0); const [a, b] = g.armSpan(s, 50), e = s > 0 ? b + 1 : a - 1;
          g.paint([[47, e, e], [48, s > 0 ? e : e - 1, s > 0 ? e + 1 : e], [49, s > 0 ? e : e - 2, s > 0 ? e + 2 : e], [50, s > 0 ? e : e - 1, s > 0 ? e + 1 : e]], "#5f7682");
          g.dot(a + 1, 52, "#dfe8ea"); g.dot(b - 1, 49, "#dfe8ea");
        }
      },
      itemBack(g, t, [a, b]) {
        const x = -21, y0 = t === 1 ? 22 : t === 2 ? 14 : 6, half = t === 3 ? 6 : 5, mid = (y0 + 75) / 2, ry = (75 - y0) / 2;
        const base = t === 1 ? "#d9d3bd" : t === 2 ? "#f4f1e6" : b;
        g.paint(g.rows(y0, 75, (y) => { const w = Math.max(1, Math.round(half * (1 - Math.abs((y - mid) / (ry + 1)) ** 3.2))); return [x - w, x + w - 1]; }), (px, y) => {
          if (px === x) return t === 1 ? "#b8ae92" : "#8f6238";
          if (t === 1) return y > 58 && y < 63 ? "#a9b7b0" : base;
          if (t === 2) return y > 24 && y < 33 ? a : base;
          return y < 26 || (y > 30 && y < 33) ? a : y > 60 ? a : base;
        });
        if (t === 3) { g.ell(x, 44, 3, 3, "#f4f1e6"); g.dot(x, 44, a); g.dot(x - 1, 43, a); g.dot(x + 1, 45, a); }
      },
      bottom(g, t, [a]) { const n = "#2a3238"; g.legs(54, t === 1 ? 62 : 72, (x, y) => (t > 1 && y > 60 && y < 63 ? a : n), 0); if (t === 1) { patch(g, 3, 57, "#4d5c62"); g.legs(62, 62, a, 0, { line: false }); } },
      feet(g, t, [a]) { if (t > 1) { g.feet(71, "#20262b", 0, { foot: true }); if (t === 3) g.legs(71, 71, a, 0, { line: false }); } },
      top(g, t, [a, b]) {
        const n = "#2a3238"; g.torso(38, 54, (x, y) => (y < 45 ? a : n), 0); if (t > 1) g.box(-2, 36, 1, 38, n);
        if (t === 1) { patch(g, -4, 48, "#4d5c62"); vNeck(g, 2); } else { for (let y = 39; y < 50; y++) g.dot(0, y, "#cdd6d8"); g.torso(45, 45, b, 0, { line: false }); }
        if (t === 3) { open(g, 39, 66, "#3c4a52", 5, 3); for (let y = 40; y < 66; y++) { g.dot(-6, y, b); g.dot(5, y, b); } g.box(-9, 55, -8, 58, "#2b363d"); g.box(7, 55, 8, 58, "#2b363d"); }
      },
      sleeves(g, t, [a, b]) { const n = "#2a3238"; g.arms(39, t === 1 ? 44 : 46, n, 0); if (t === 1) g.arms(44, 44, a, 0, { line: false }); if (t === 3) { g.arms(39, 47, "#3c4a52", 2); g.arms(47, 48, b, 2); } },
      hat(g, t, [a, b]) { if (t === 1) return; if (t === 2) { g.paint([[19, -5, 4], [20, -7, 6], [21, -8, 7], [22, -8, 7], [23, -8, 7]], a); g.box(-9, 24, 8, 26, b); return; } g.paint([[19, -5, 4], [20, -7, 6], [21, -8, 7], [22, -8, 7], [23, -8, 7], [24, -8, 7]], (x, y) => (y < 21 ? b : a)); g.box(-9, 25, 8, 26, "#f4f1e6"); g.ell(-0.5, 17, 2, 1.7, "#f4f1e6"); },
      hatY: 25, noHat: [1],
    },
    researcher: {
      name: "Marine researcher", creature: "Deep-sea lanternfish", trait: "A glowing lure and lights down the arms",
      tiers: ["Grad student", "Field tech", "Expedition lead"],
      dyes: { signal: ["#e8b52e", "#2f6f7d"], ice: ["#4c9bb0", "#e4604a"], plum: ["#7a4a78", "#8fd0c4"] },
      look: { skin: "walnut", hair: "bun", hairCol: "black", beard: "none", build: "curvy" },
      traitArm(g) { for (const s of [-1, 1]) for (const y of [48, 51, 54]) { const [a, b] = g.armSpan(s, y), m = Math.floor((a + b) / 2); g.dot(m, y, "#a8fff0"); g.dot(m, y + 1, "#2fb3a8"); } },
      traitSkin(g) { for (const y of [42, 45, 48]) { g.sym(3, y, "#8ff5e4"); } },
      traitHead(g) {
        for (const x of [-6, 5]) { g.dot(x, 33, "#8ff5e4"); } g.dot(-5, 34, "#8ff5e4"); g.dot(4, 34, "#8ff5e4");
        const c = "#3b5560"; for (const [x, y] of [[1, 22], [1, 21], [1, 20], [1, 19], [2, 18], [2, 17], [3, 16], [4, 15], [5, 14], [6, 14], [7, 14], [8, 15]]) g.dot(x, y, c);
        g.ell(9, 17, 1.6, 1.6, ["#1f8f86", "#4fe0cc", "#a8fff0", "#ffffff"]);
      },
      item(g, t, [a, b]) {
        const [x] = g.hand(-1);
        if (t < 3) { g.box(x - 8, 48, x - 1, 58, WOOD); g.box(x - 7, 50, x - 2, 57, "#fbf8ee", { flat: true, line: false }); g.box(x - 6, 47, x - 3, 48, STEEL); for (const y of [51, 53, 55]) for (let i = 6; i > 2 + (y % 3); i--) g.dot(x - i, y, "#7d93a0"); return; }
        g.box(x - 6, 47, x + 1, 48, STEEL); g.box(x - 7, 49, x + 2, 61, ["#174a50", "#2b8e92", "#58c4c0", "#c5fff5"]); g.box(x - 7, 61, x + 2, 62, STEEL);
        for (const [i, j] of [[-4, 57], [-1, 53], [-5, 52]]) { g.dot(x + i, j, "#fff6c9"); g.dot(x + i, j + 1, "#f6b26b"); }
      },
      bottom(g, t, [a, b]) { g.legs(54, 72, t === 1 ? "#5b6672" : t === 2 ? "#3a4a52" : a, 1); if (t === 2) { g.box(5, 59, 7, 62, "#2b373e"); } if (t === 3) g.legs(64, 65, "#eef6f2", 1, { line: false }); if (t === 1) patch(g, -5, 60, "#7f8b96"); },
      feet(g, t, [a, b]) { boots(g, t === 1 ? 68 : 65, t === 3 ? "#27343a" : RUBBER, t === 1 ? null : b); },
      top(g, t, [a, b]) {
        if (t === 1) { g.torso(39, 55, b, 1); g.torso(54, 55, mix(hex(b), COOL, 0.25) && ramp(b)[1] && [ramp(b)[0], ramp(b)[1], ramp(b)[1], ramp(b)[2]], 1, { line: false }); g.box(-4, 49, 3, 52, b); g.dot(-2, 41, BONE); g.dot(-2, 42, BONE); g.dot(1, 41, BONE); g.dot(1, 42, BONE); g.dot(1, 43, BONE); g.paint([[37, -5, 4], [38, -5, 4]], b); return; }
        if (t === 2) { g.torso(39, 54, "#dfe6e2", 1); collar(g, "#dfe6e2"); open(g, 39, 55, a, 2, 1); g.box(-6, 50, -4, 53, a); g.box(3, 50, 5, 53, a); g.box(3, 43, 5, 45, a); g.box(-6, 43, -5, 45, "#f6f4ea"); return; }
        g.torso(38, 56, a, 2); g.paint([[36, -6, 5], [37, -7, 6], [38, -7, 6]], a); g.torso(46, 47, "#eef6f2", 2, { line: false }); for (let y = 38; y < 56; y++) g.dot(0, y, b);
        g.box(-7, 41, -5, 43, b); belt(g, "#27343a", 54, STEEL); g.box(4, 53, 6, 57, "#27343a");
      },
      sleeves(g, t, [a, b]) { if (t === 1) g.arms(39, 52, b, 1); if (t === 2) g.arms(39, 46, "#dfe6e2", 1); if (t === 3) { g.arms(39, 47, a, 1); g.arms(44, 45, "#eef6f2", 1, { line: false }); } },
      face(g, t) { const c = "#e6dcc2"; for (const x of [-6, 2]) { for (let i = 0; i < 4; i++) { g.dot(x + i, 28, c); g.dot(x + i, 32, c); } for (let y = 29; y < 32; y++) { if (x < 0) g.dot(x, y, c); else g.dot(x + 3, y, c); } } g.dot(-2, 29, c); g.dot(-1, 29, c); g.dot(0, 29, c); g.dot(1, 29, c); },
      hat(g, t, [a, b]) { if (t === 1) return; if (t === 2) { g.paint([[18, -5, 4], [19, -7, 6], [20, -8, 7], [21, -8, 7], [22, -8, 7], [23, -8, 7], [24, -9, 8]], b); g.box(-9, 24, 8, 25, b); return; } g.paint([[18, -5, 4], [19, -7, 6], [20, -8, 7], [21, -9, 8], [22, -9, 8], [23, -9, 8], [24, -9, 8]], a); g.box(-9, 24, 8, 25, "#27343a"); g.box(-3, 22, 0, 25, "#f3fdf8", { flat: true }); },
      hatY: 24, noHat: [1],
    },
    hippie: {
      name: "Hippie", creature: "Opalescent nudibranch", trait: "Flame-tipped frills on the shoulders and two horns",
      tiers: ["Barefoot", "Tie-dyed", "Festival elder"],
      dyes: { sunset: ["#e2723c", "#8a4fa0"], tide: ["#2f9c95", "#e8c34a"], berry: ["#c5487c", "#5fa8d0"] },
      look: { skin: "porcelain", hair: "long", hairCol: "auburn", beard: "none", build: "lean" },
      frill(g) {
        const w = g.torsoW(40) + g.B.arm - 1;
        for (const s of [-1, 1]) for (const [i, h] of [[0, 6], [2, 8], [4, 5]]) {
          const o = Math.max(w - 2, 9) + i, x = s > 0 ? o : -1 - o;
          for (let k = 0; k < h; k++) { const c = k > h - 3 ? "#fff3d6" : k > h - 5 ? "#f0813a" : k > 1 ? "#4fa9d8" : "#7fd0e6"; const xx = x + s * Math.floor(k / 3); g.dot(xx, 41 - k, c); g.dot(xx + s, 41 - k, ramp(c)[1]); }
        }
      },
      traitBack(g) { this.frill(g); },
      traitSkin(g) { for (let y = 40; y < 52; y++) { g.dot(-1, y, "#6fc4e2"); if (y % 3 === 0) g.dot(0, y, "#f0813a"); } },
      traitArm(g) { this.frill(g); g.arms(56, 57, "#7fd0e6", 0); },
      traitHead(g) { for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const x = s > 0 ? 3 + Math.floor(k / 2) : -4 - Math.floor(k / 2); g.dot(x, 20 - k, k > 3 ? "#f0813a" : k % 2 ? "#7fd0e6" : "#4fa9d8"); g.dot(x + s, 20 - k, k > 3 ? "#c95d28" : "#3a86b4"); } },
      item(g, t) {
        const [x] = g.hand(-1); pole(g, x, 44, 60, WOOD); g.box(x - 1, 41, x + 2, 44, LEATHER); g.dot(x - 2, 42, BONE); g.dot(x + 3, 42, BONE);
        const c = t === 1 ? "#a67a48" : "#d08c3e"; g.ell(x, 61, 3, 2.6, c); g.ell(x, 67, 4.6, 4.2, c); g.ell(x, 65, 1.2, 1.2, "#3a2622", { flat: true, line: false });
        for (let y = 45; y < 69; y++) g.dot(x, y, "#f7efd8"); g.box(x - 2, 69, x + 2, 69, "#3a2622", { flat: true, line: false });
        if (t === 3) for (const [i, j] of [[-3, 66], [3, 68], [-2, 70]]) g.dot(x + i, j, "#fff3d6");
      },
      bottom(g, t, [a, b]) { const j = t === 3 ? b : "#54779a"; g.legs(54, 62, j, 1); g.flare(62, 74, (x, y) => (t > 1 && y > 72 ? a : t === 3 && y > 66 && (x + y + 40) % 4 === 0 ? "#fff3d6" : j), 3); patch(g, 3, 60, t === 1 ? "#c9b27a" : a); if (t === 1) patch(g, -6, 66, "#b5684a"); },
      feet(g, t) { if (t === 3) { g.feet(75, LEATHER, 0); } },
      top(g, t, [a, b]) {
        if (t === 1) { g.torso(41, 52, ragged("#cfc3a2", 52), 0); for (const x of [2, 3]) { g.sym(x, 39, "#cfc3a2"); g.sym(x, 40, "#cfc3a2"); } return; }
        const dye = (x, y) => { const r = Math.round(Math.hypot(x + 0.5, (y - 46) * 0.9) + Math.atan2(y - 46, x) * 1.2); return [BONE, a, b, "#f1cf5a"][((r >> 1) + 8) % 4]; };
        g.torso(39, 55, dye, 1); vNeck(g, 2);
        if (t === 3) { open(g, 39, 53, "#8a5a36", 4, 1); for (let x = -g.torsoW(54) - 1; x <= g.torsoW(54); x++) if ((x < -4 || x > 3) && (x + 40) % 2) for (let y = 54; y < 59; y++) g.dot(x, y, y > 57 ? "#d9a46a" : "#a87245"); for (const [x, y] of [[-6, 44], [5, 44], [-6, 49], [5, 49]]) { g.dot(x, y, "#fff3d6"); g.dot(x, y + 1, a); } }
        const beads = [[-4, 39], [-3, 41], [-2, 42], [-1, 43], [0, 43], [1, 42], [2, 41], [3, 39]]; beads.forEach(([x, y], i) => g.dot(x, y, i % 2 ? "#fff3d6" : "#4b2f2a"));
      },
      sleeves(g, t, [a, b]) { if (t > 1) { const c = (x, y) => [a, b, "#f1cf5a"][Math.floor((y - 39) / 2) % 3]; g.arms(39, t === 2 ? 45 : 50, c, 1); } g.arm(-1, 53, 53, t === 1 ? LEATHER : a, 0); },
      hat(g, t, [a, b]) { g.box(-8, 25, 7, 26, t === 1 ? LEATHER : b); if (t === 2) for (let x = -7; x < 7; x += 3) g.dot(x, 25, "#f1cf5a"); if (t === 3) for (const [x, c] of [[-7, a], [-3, "#fff3d6"], [1, "#f1cf5a"], [5, a]]) { g.ell(x, 25, 1.4, 1.4, c); g.dot(x, 25, "#8a4b2a"); } },
      hatY: 0,
    },
    animal: {
      name: "Animal lover", creature: "Sea otter", trait: "Round ears, whiskers, furry arms and a tail",
      tiers: ["Stray finder", "Shelter helper", "Wildlife rescuer"],
      dyes: { heather: ["#7c6aa0", "#f0c4a0"], fern: ["#4f8056", "#f2d27a"], rose: ["#c8606a", "#f1e2cf"] },
      look: { skin: "umber", hair: "curly", hairCol: "auburn", beard: "none", build: "round" },
      traitBack(g) { const w = g.torsoW(54); g.paint(g.rows(56, 73, (y) => { const c = w + 3 + Math.round(Math.sin((y - 56) / 5) * 3); return [c - 2, c + (y > 70 ? 1 : 2)]; }), "#84766a"); },
      traitArm(g) { for (const s of [-1, 1]) { g.arm(s, 47, 57, "#84766a", 0); const [a, b] = g.armSpan(s, 47); for (let x = a; x <= b; x += 2) g.dot(x, 46, "#84766a"); g.arm(s, 57, 57, "#4a4340", 0, { line: false }); } },
      traitSkin(g) { g.paint([[41, -3, 2], [42, -4, 3], [43, -3, 2], [44, -2, 1]], "#c79a72", { line: false }); },
      traitHead(g) {
        for (const x of [-8, 7]) { g.ell(x, 21, 2.6, 2.3, "#84766a"); g.dot(x, 21, "#d8b3a0"); g.dot(x, 22, "#d8a583"); }
        g.dot(-1, 31, "#3a2524"); g.dot(0, 31, "#3a2524"); g.dot(-1, 32, "#3a2524"); g.dot(0, 32, "#3a2524");
        for (const [x, y] of [[-8, 32], [-9, 31], [-8, 34], [-9, 34], [7, 32], [8, 31], [7, 34], [8, 34]]) g.dot(x, y, "#f7efe2");
      },
      itemBack(g, t, [a]) {
        const P = { k: "#2b2530", b: "#b87b45", d: "#8c5730", w: "#f6ecd9", n: "#1d1a2b", r: a, y: BRASS, p: "#e58a86" };
        g.stamp(-30, 59, ["..dd....dd....", ".dbdbbbbdbd...", ".dbbbbbbbbd...", "..bnbbbnbb....", "..bbwwwbbb....", "..bwwnwwbb....", "...wwpwwb.....", "...rrrrrr.....", "...bbybbbb....", "...bwwbbbbb..d", "...bwwbbbbbb.b", "...bwwbbdbbbbb", "...bwbb.dbbbb.", "...bwbb.dbbdb.", "...bb.b.dbbd..", "..ww.ww.wwww.."], P);
        if (t === 3) g.stamp(-27, 66, ["rrrrrr", ".rwrr.", ".wwwr.", "..wr.."], P);
      },
      bottom(g, t, [a, b]) { const c = t === 1 ? "#59606e" : t === 2 ? "#466a92" : "#4b4a44"; g.legs(54, 72, c, 1); if (t === 1) patch(g, 3, 61, b); if (t === 3) { g.box(5, 58, 8, 62, "#3a3934"); g.legs(63, 65, "#3a3934", 1); } },
      bottomOver(g, t) { if (t !== 2) return; const c = "#466a92"; g.torso(50, 55, c, 1); g.box(-5, 43, 4, 50, c); g.box(-3, 45, 2, 48, "#5b82ad"); for (const y of [39, 40, 41, 42]) { g.box(-6, y, -5, y, c, { line: false }); g.box(4, y, 5, y, c, { line: false }); } g.dot(-5, 43, BRASS); g.dot(4, 43, BRASS); },
      feet(g, t, [a]) { if (t === 1) g.feet(72, "#8a6a4a", 1, { foot: true }); else boots(g, 66, t === 2 ? a : "#3a2f2c", t === 2 ? "#f6ecd9" : null); },
      top(g, t, [a, b]) {
        if (t === 1) { g.torso(39, 56, (x, y) => (y > 41 && y < 45 && (x + 40 + (y % 2)) % 4 < 2 ? b : a), 2); g.torso(55, 56, ramp(a)[1] && [ramp(a)[0], ramp(a)[1], ramp(a)[1], ramp(a)[2]], 2, { line: false }); g.paint([[37, -5, 4], [38, -5, 4]], a); return; }
        g.torso(39, 54, (x, y) => (t === 2 && y % 4 > 1 ? b : t === 2 ? "#fbf4e6" : "#fbf4e6"), 1); vNeck(g, 2); if (t === 2) return;
        g.torso(39, 57, a, 2); g.paint([[36, -6, 5], [37, -6, 5], [38, -6, 5]], b); for (let y = 39; y < 57; y++) g.dot(0, y, "#f6ecd9"); g.torso(48, 49, "#f6f2dc", 2, { line: false });
        for (const [x, y] of [[4, 43], [5, 43], [4, 44], [5, 44], [3, 41], [4, 40], [6, 40], [7, 41]]) g.dot(x, y, "#ffffff");
        for (let i = 0; i < 15; i++) { g.dot(-8 + i, 40 + i, LEATHER); g.dot(-7 + i, 40 + i, "#8a5a36"); } g.box(6, 53, 12, 60, "#8a5a36"); g.box(6, 53, 12, 55, "#a87245"); g.box(8, 57, 10, 57, "#ffffff", { flat: true, line: false }); g.dot(9, 56, "#ffffff"); g.dot(9, 58, "#ffffff");
      },
      sleeves(g, t, [a, b]) { if (t === 1) g.arms(39, 49, a, 2); if (t === 2) g.arms(39, 44, (x, y) => (y % 4 > 1 ? b : "#fbf4e6"), 1); if (t === 3) { g.arms(39, 47, a, 1); g.arms(46, 47, b, 1); } },
      hat(g, t, [a, b]) { if (t === 1) return; if (t === 2) { g.paint([[24, -8, 7], [25, -8, 7]], a); return; } g.paint([[17, -4, 3], [18, -6, 5], [19, -7, 6], [20, -8, 7], [21, -8, 7], [22, -8, 7]], a); g.box(-9, 23, 8, 25, b); },
      hatY: 24, noHat: [1], hatKeepsHair: [2],
    },
    fisher: {
      name: "Fisherperson", creature: "Dungeness crab", trait: "A crab claw for a hand, shell on the shoulder",
      tiers: ["Dock hand", "Deck boss", "Skipper"],
      dyes: { buoy: ["#e8702a", "#2f5673"], oilskin: ["#eab92f", "#3f5a4a"], salmon: ["#d9604f", "#4d5a63"] },
      look: { skin: "sand", hair: "crop", hairCol: "silver", beard: "full", build: "round" },
      traitArm(g) {
        const c = "#93485a", [a, b] = g.armSpan(1, 49), m = Math.round((a + b) / 2); g.arm(1, 46, 52, c, 1); g.arm(1, 46, 46, "#e3b0a0", 1, { line: false });
        
        const P = { a: "#d78f8c", b: c, d: "#64304a", w: "#fbeed6", k: "#4a1f22" };
        g.stamp(m - 4, 51, ["...kkkkkk...", "..kaaabbbk..", ".kaabbbbbbk.", "kaabbabbbbdk", "kabbbbbabbdk", "kabbbbbbbbdk", "kabbkkkbbbdk", "kabk..kabbdk", "kabk..kwbbdk", "kabwk..kbbdk", "kkabk.kwbbdk", ".kwwk.kbbdk.", "..kk.kwwdk..", ".....kkkk..."], P);
      },
      traitOver(g) { const w = g.torsoW(40); g.ell(w + 1, 40, g.B.arm - 0.4, 2.4, "#93485a"); for (let i = 0; i < 3; i++) { g.dot(w - 1 + i * 2, 37, "#f0cdb8"); g.dot(w - 1 + i * 2, 39, "#c97a80"); } },
      traitSkin(g) { for (const [x, y] of [[-5, 42], [-4, 44], [4, 47], [5, 45]]) g.dot(x, y, "#c0673f"); },
      item(g, t) {
        const [x] = g.hand(-1), r = ramp(t === 1 ? "#9a7a4a" : t === 2 ? "#4b5a62" : "#7a2f34");
        for (let y = 3; y < 66; y++) { const b = x - Math.round(((60 - y) / 60) ** 2 * 6); g.dot(b, y, r[3]); if (y > 20) g.dot(b + 1, y, r[1]); }
        g.box(x - 1, 58, x + 1, 66, t === 1 ? LEATHER : "#2b2530"); if (t > 1) { g.ell(x + 3, 52, 1.8, 1.8, t > 2 ? BRASS : STEEL); }
        const lx = x - 6; for (let y = 4; y < 38; y++) g.dot(lx - 1, y, "#dfe8ea");
        const f = { a: "#7fa0ac", d: "#4f6f7c", w: "#eef3ee", n: "#1d1a2b", p: "#d9806a" };
        g.stamp(lx - 3, 37, ["..a..", ".naa.", ".aad.", "waadd", "waadd", "waadd", "wpadd", ".waad", ".wad.", "..a..", ".ddd.", "dd.dd"].slice(0, 12), f);
      },
      bottom(g, t, [a, b]) { const c = t === 1 ? "#6a6250" : a; g.legs(54, 72, c, t === 1 ? 1 : 1); if (t === 1) { patch(g, -7, 60, "#8f866c"); patch(g, 3, 63, b); } },
      bottomOver(g, t, [a]) { if (t === 1) { for (let y = 39; y < 54; y++) { g.dot(-6, y, "#8a3a34"); g.dot(5, y, "#8a3a34"); } return; } g.torso(48, 55, a, 1); g.box(-6, 43, 5, 48, a); for (const x of [-7, -6, 5, 6]) for (let y = 39; y < 43; y++) g.dot(x, y, "#33413f"); g.dot(-6, 43, STEEL); g.dot(5, 43, STEEL); g.box(-3, 45, 2, 49, ramp(a)[1] && a); },
      feet(g, t, [a, b]) { boots(g, 65, t === 1 ? "#6d5a3c" : RUBBER, t === 1 ? null : "#e9e4d2"); },
      top(g, t, [a, b]) {
        const knit = (x, y) => (t === 1 ? "#8f9a94" : b);
        g.torso(39, 55, knit, 1); g.paint([[36, -5, 4], [37, -5, 4], [38, -5, 4]], knit(0, 0)); const d = ramp(knit(0, 0));
        for (let y = 41; y < 54; y++) for (const x of [-4, 3]) g.dot(x + (y % 4 < 2 ? 0 : 1), y, d[1]); if (t === 1) patch(g, 3, 48, "#b5a078");
      },
      topOver(g, t, [a, b]) { if (t < 3) return; open(g, 39, 66, a, 3, 3); for (let y = 40; y < 66; y++) { g.dot(-4, y, ramp(a)[3]); } for (const y of [43, 48, 53]) { g.box(-4, y, 3, y, "#33413f", { flat: true, line: false }); g.dot(-4, y, BRASS); g.dot(3, y, BRASS); } g.paint([[36, -7, 6], [37, -7, 6], [38, -6, 5]], a); },
      sleeves(g, t, [a, b]) { const c = t === 1 ? "#8f9a94" : t === 2 ? b : a; g.arm(-1, 39, t === 1 ? 50 : 53, c, t === 3 ? 2 : 1); g.arm(1, 39, 46, c, t === 3 ? 2 : 1); if (t === 3) g.arm(-1, 52, 53, "#33413f", 2); },
      hat(g, t, [a, b]) {
        if (t < 3) { g.paint([[18, -4, 3], [19, -6, 5], [20, -7, 6], [21, -8, 7], [22, -8, 7]], t === 1 ? "#5b6a62" : a); g.box(-9, 23, 8, 25, t === 1 ? "#5b6a62" : a); return; }
        g.paint([[16, -4, 3], [17, -6, 5], [18, -7, 6], [19, -8, 7], [20, -8, 7], [21, -8, 7], [22, -8, 7]], a); g.paint([[23, -10, 9], [24, -12, 11], [25, -13, 12]], a); g.paint([[26, -14, -10], [27, -14, -11], [28, -13, -11]], a); g.paint([[26, 9, 13], [27, 10, 13], [28, 10, 12]], [ramp(a)[0], ramp(a)[1], ramp(a)[1], ramp(a)[2]]); g.box(-2, 19, 1, 21, "#33413f"); g.dot(-1, 20, BRASS); g.dot(0, 20, BRASS);
      },
      hatY: 24,
    },
    forager: {
      name: "Forager", creature: "Lewis's moon snail", trait: "A spiral shell on the back and two soft feelers",
      tiers: ["Trail wanderer", "Basket keeper", "Moss warden"],
      dyes: { moss: ["#5d7a34", "#c98a3c"], bark: ["#7d5236", "#d9b25a"], lichen: ["#7f9a86", "#c65a3c"] },
      look: { skin: "honey", hair: "crop", hairCol: "brown", beard: "moustache", build: "curvy" },
      traitBack(g) {
        const x = 12, y = 42; g.ell(x, y, 11, 11.5, "#cdb189"); g.paint([], "#000000");
        const r = ramp("#a9825a"); for (let i = 0; i < 90; i++) { const a = i / 7.5, d = 10.4 - i * 0.105; g.dot(Math.round(x + 1 + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), r[i % 9 < 7 ? 1 : 2]); }
        for (const [i, j] of [[14, 33], [15, 33], [18, 36], [11, 32]]) g.dot(i, j, "#f7ead0");
      },
      traitSkin(g) { for (const [x, y] of [[-5, 42], [4, 41], [-4, 49], [3, 50], [5, 46]]) g.dot(x, y, "#e2c39c"); },
      traitArm(g) { g.arms(54, 57, "#d9b896", 0); },
      traitHead(g, hat) { const y0 = hat ? 24 : 21; for (const s of [-1, 1]) { for (let k = 0; k < 7; k++) { const x = s > 0 ? 7 + Math.floor(k / 2) : -8 - Math.floor(k / 2); g.dot(x, y0 - k, "#e2c39c"); g.dot(x + s, y0 - k, "#b58f69"); } const e = s > 0 ? 11 : -12; g.ell(e, y0 - 8, 1.2, 1.2, "#e2c39c"); g.dot(e, y0 - 8, "#1d1a2b"); } },
      item(g, t) {
        const [x] = g.hand(-1), c = t === 1 ? "#a08a5c" : "#c08a4a";
        if (t === 1) { g.ell(x - 1, 61, 5, 4.6, c); g.box(x - 2, 56, x, 57, LEATHER); g.dot(x - 3, 60, "#7d6a42"); g.dot(x + 1, 63, "#7d6a42"); return; }
        for (let a = 0; a <= 20; a++) { const q = (a / 20) * Math.PI; g.dot(Math.round(x - 1 + Math.cos(q) * 6), Math.round(62 - Math.sin(q) * 7), "#8a5a30"); }
        const cap = (i, j, col, spot) => { g.box(i, j + 2, i + 1, j + 4, BONE); g.paint([[j, i - 1, i + 2], [j + 1, i - 2, i + 3]], col); if (spot) g.dot(i, j, "#fff6e4"); };
        cap(x - 5, 58, "#e8a23a"); cap(x + 2, 57, "#c4442f", true); if (t === 3) cap(x - 2, 55, "#e8a23a");
        g.paint(g.rows(62, 69, (y) => { const w = y < 66 ? 7 : 6; return [x - w - 1, x + w - 1]; }), (i, y) => ((i + 40 + (y >> 1) * 2) % 4 < 2 ? c : "#9a6a34")); g.box(x - 9, 61, x + 7, 62, "#d9a662");
      },
      bottom(g, t, [a, b]) { const c = t === 1 ? "#6a6f78" : t === 2 ? "#6b573d" : "#4a4634"; g.legs(54, 72, c, 1); g.legs(61, 63, ramp(c)[1] && [ramp(c)[0], ramp(c)[1], ramp(c)[1], ramp(c)[2]], 1, { line: false }); if (t === 1) patch(g, 3, 60, b); },
      feet(g, t, [a, b]) { boots(g, 67, "#5d3f2a", t === 1 ? null : t === 2 ? b : "#7f9a4a"); g.feet(75, "#2f2320", 1, { flat: true, line: false }); },
      top(g, t, [a, b]) {
        const plaid = (x, y) => ((x + 40) % 5 === 0 || y % 5 === 0 ? ramp(b)[1] && "#3d3a34" : (x + 40) % 5 < 3 && y % 5 < 3 ? b : "#a8623a");
        g.torso(39, 55, plaid, 1); collar(g, b); for (const y of [42, 46, 50]) g.dot(0, y, BONE);
        if (t === 2) { open(g, 39, 57, a, 4, 2); g.box(-8, 50, -6, 54, a); g.box(5, 50, 7, 54, a); belt(g, LEATHER, 55); }
        if (t === 3) {
          belt(g, LEATHER, 53); const w = (y) => g.torsoW(Math.min(y, 54)) + 3 + Math.round((y - 39) / 7);
          const moss = (x, y) => ((x * 7 + y * 13 + 400) % 11 < 2 ? ramp(a)[3] && "#8fae4a" : a);
          g.paint(g.rows(39, 67, (y) => [-w(y), y < 46 ? -3 : -6]), (x, y) => (y > 65 && (x + 40) % 3 === 0 ? null : moss(x, y))); g.paint(g.rows(39, 67, (y) => [y < 46 ? 2 : 5, w(y) - 1]), (x, y) => (y > 65 && (x + 40) % 3 === 0 ? null : moss(x, y)));
        }
      },
      sleeves(g, t, [a, b]) { if (t < 3) g.arms(39, t === 1 ? 49 : 53, t === 1 ? (x, y) => (y % 5 === 0 ? "#3d3a34" : y % 5 < 3 ? b : "#a8623a") : a, 1); else { g.arms(48, 53, b, 0); g.paint([[37, -8, 7], [38, -10, 9], [39, -12, 11], [40, -13, 12], [41, -13, -4], [42, -13, -6]], (x, y) => ((x * 5 + y * 3 + 400) % 7 < 2 ? "#a9c25c" : a)); g.paint([[41, 3, 12], [42, 5, 12]], a, { line: false }); g.ell(-0.5, 40, 1.6, 1.6, "#e8a23a"); } },
      hat(g, t, [a, b]) {
        if (t === 1) { g.paint([[19, -5, 4], [20, -7, 6], [21, -8, 7], [22, -8, 7]], a); g.box(-9, 23, 8, 24, a); return; }
        if (t === 2) { g.paint([[17, -5, 4], [18, -6, 5], [19, -7, 6], [20, -7, 6], [21, -7, 6]], "#8a7048"); g.box(-7, 21, 6, 22, b); g.paint([[23, -12, 11], [24, -12, 11]], "#8a7048"); return; }
        const c = "#c4502f"; g.paint([[11, -3, 2], [12, -6, 5], [13, -8, 7], [14, -10, 9], [15, -11, 10], [16, -12, 11], [17, -13, 12], [18, -14, 13], [19, -14, 13], [20, -14, 13]], c); g.paint([[21, -13, 12], [22, -9, 8], [23, -8, 7]], (x) => ((x + 40) % 2 ? "#e9d8b8" : "#c9b28c"));
        for (const [x, y, r] of [[-6, 15, 1.4], [2, 13, 1.2], [7, 17, 1.4], [-2, 18, 1.2], [-11, 19, 0.8]]) g.ell(x, y, r, r, "#f8edda", { line: false });
      },
      hatY: 24,
    },
    trades: {
      name: "Tradesperson", creature: "Gumboot chiton", trait: "Overlapping armour plates down both arms",
      tiers: ["Apprentice", "Journeyperson", "Master builder"],
      dyes: { canvas: ["#b5813f", "#e56a2c"], denim: ["#4a6a8c", "#e8c22e"], rust: ["#9a4a34", "#7fb0b0"] },
      look: { skin: "ebony", hair: "shaved", hairCol: "black", beard: "moustache", build: "strong" },
      plates(g, y0, y1) { for (const s of [-1, 1]) for (let y = y0; y <= y1; y += 3) { g.arm(s, y, Math.min(y + 2, 55), (x, yy) => (yy === y ? "#e0a487" : "#a35d4e"), 0); } },
      traitArm(g) { this.plates(g, 44, 53); },
      traitOver(g) { const w = g.torsoW(40); for (const s of [-1, 1]) for (const [y, d] of [[42, 0], [40, 0], [38, 1]]) { const a = w - 2, b = w + g.B.arm - 1 - d; g.paint([[y, ...(s > 0 ? [a, b] : [-1 - b, -1 - a])], [y + 1, ...(s > 0 ? [a, b] : [-1 - b, -1 - a])]], (x, yy) => (yy === y ? "#e0a487" : "#a35d4e")); } },
      traitSkin(g) { for (const y of [41, 44, 47, 50]) for (const x of [-1, 0]) g.dot(x, y, "#a8655a"); },
      item(g, t, [a, b]) {
        const [x] = g.hand(-1);
        if (t < 3) { pole(g, x, 46, 62, WOOD); g.box(x - 4, 42, x + 4, 46, t === 1 ? "#83898b" : STEEL); g.paint([[42, x + 5, x + 6], [43, x + 5, x + 7], [44, x + 5, x + 6]], STEEL); return; }
        pole(g, x, 36, 66, "#7a4a2a"); g.box(x - 6, 30, x + 5, 37, STEEL); g.box(x - 6, 30, x - 5, 37, "#d9e2e4", { flat: true, line: false }); g.box(x - 1, 29, x + 2, 38, BRASS); g.box(x - 1, 62, x + 2, 66, b);
      },
      bottom(g, t, [a, b]) { const c = t === 1 ? "#566a80" : a; g.legs(54, 72, c, 1); if (t === 1) { patch(g, 3, 61, "#8094a8"); patch(g, -7, 57, "#8094a8"); } if (t === 2) { for (const y of [56, 57, 58, 59, 60]) g.sym(6, y, ramp(c)[0]); } if (t === 3) { g.legs(60, 65, "#33302f", 1); g.legs(61, 63, "#5a5654", 0); } },
      feet(g, t) { boots(g, 69, t === 1 ? "#8a6238" : "#7a4f2a", null); g.feet(75, "#2f2320", 1, { flat: true, line: false }); if (t > 1) for (const y of [70, 72]) g.sym(3, y, "#f0d9a0"); if (t === 3) g.box(-6, 73, -3, 74, STEEL, { line: false }); },
      top(g, t, [a, b]) {
        const c = t === 1 ? "#c9c5b8" : t === 2 ? "#5d6b70" : "#3f4a50"; g.torso(39, 54, c, 1); vNeck(g, 2); if (t === 1) { patch(g, -6, 47, "#a9a595"); g.dot(4, 50, "#7a7668"); g.dot(3, 49, "#7a7668"); }
        if (t === 2) { collar(g, c); for (const y of [42, 46]) g.dot(0, y, BONE); }
        if (t === 3) { open(g, 39, 54, b, 2, 1); g.torso(46, 47, "#f3f2dc", 1, { line: false }); for (let y = 39; y < 54; y++) { g.dot(-6, y, "#f3f2dc"); g.dot(5, y, "#f3f2dc"); } }
        if (t > 1) { g.torso(53, 55, LEATHER, 2); g.box(-2, 53, 1, 55, STEEL, { flat: true }); g.box(5, 55, 9, 61, "#8a5a36"); g.box(5, 55, 9, 56, "#a87245", { line: false }); g.box(-9, 55, -6, 60, "#8a5a36"); pole(g, 7, 51, 54, b); g.dot(6, 53, STEEL); g.dot(6, 54, STEEL); if (t === 3) { g.ell(-4, 58, 2, 2, "#e8c22e"); g.dot(-4, 58, "#33302f"); } }
      },
      sleeves(g, t) { g.arms(39, 43, t === 1 ? "#c9c5b8" : t === 2 ? "#5d6b70" : "#3f4a50", 1); },
      hat(g, t, [a, b]) {
        if (t === 1) { g.paint([[19, -5, 4], [20, -7, 6], [21, -8, 7], [22, -8, 7], [23, -8, 7]], a); g.paint([[24, -8, 9], [25, -5, 11]], a); return; }
        const c = t === 2 ? "#f0c93a" : "#f4f1e6"; g.paint([[16, -4, 3], [17, -6, 5], [18, -7, 6], [19, -8, 7], [20, -8, 7], [21, -8, 7], [22, -8, 7], [23, -8, 7]], c); g.box(-10, 24, 9, 25, c); for (let y = 16; y < 23; y++) { g.dot(-1, y, ramp(c)[3]); g.dot(0, y, ramp(c)[1]); }
        if (t === 3) { g.box(-6, 20, -4, 21, b, { flat: true, line: false }); g.box(3, 19, 5, 21, "#2f8f92", { flat: true, line: false }); for (const x of [-8, 7]) g.ell(x, 28, 1.6, 2.6, b); }
      },
      hatY: 25,
    },
    summer: {
      name: "Summer person", creature: "Emperor angelfish", trait: "A tropical fish, far from home: neon stripes and fin ears",
      tiers: ["Day tripper", "Cottage guest", "Yacht season"],
      dyes: { flamingo: ["#ff5fa2", "#22d3d8"], lime: ["#b6e335", "#ff7a4d"], pool: ["#24b8f0", "#ffe14a"] },
      look: { skin: "porcelain", hair: "crop", hairCol: "blond", beard: "none", build: "round" },
      stripe: (x, y) => (Math.floor((y + 40) / 2) % 2 ? "#ffd21f" : "#2456e0"),
      traitArm(g) { g.arms(46, 57, this.stripe, 0); },
      traitLegs(g) { g.legs(62, 71, this.stripe, 0); },
      traitSkin(g) { g.torso(47, 52, (x, y) => (y % 2 ? null : Math.abs(x + 0.5) > g.torsoW(y) - 4 ? this.stripe(x, y * 2) : null), 0, { line: false }); },
      traitHead(g) { for (const s of [-1, 1]) { const f = (a, b) => (s > 0 ? [a, b] : [-1 - b, -1 - a]); g.paint([[26, ...f(9, 12)], [27, ...f(8, 13)], [28, ...f(7, 13)], [29, ...f(7, 12)], [30, ...f(7, 12)], [31, ...f(7, 10)], [32, ...f(7, 9)]], (x, y) => (y % 2 ? "#2456e0" : "#ffd21f")); } g.sym(5, 33, "#2456e0"); g.sym(4, 34, "#2456e0"); },
      item(g, t, [a, b]) {
        const [x] = g.hand(-1);
        if (t === 1) { g.box(x - 8, 60, x + 4, 69, a); g.box(x - 8, 58, x + 4, 60, "#ffffff"); for (const i of [-6, 2]) g.box(x + i, 55, x + i, 58, "#ffffff"); g.box(x - 6, 54, x + 2, 55, "#ffffff"); return; }
        if (t === 2) { for (let q = 0; q < 1; q++) { g.ell(x - 4, 60, 9, 9, (i, y) => { const d = Math.hypot(i - (x - 4), y - 60); return d < 4.2 ? null : Math.atan2(y - 60, i - x + 4) * 4 % 2 > 0 ? "#ffffff" : a; }, { line: false }); } return; }
        g.paint(g.rows(46, 56, (y) => { const w = y < 50 ? 4 : 3; return [x - w, x + w - 1]; }), (i, y) => (y < 49 ? "#fff6e0" : "#ffa23a")); for (let i = 0; i < 8; i++) g.dot(x + 1 + Math.floor(i / 3), 46 - i, b); g.paint([[41, x - 5, x - 2], [42, x - 6, x - 1], [43, x - 5, x - 2]], a); for (let y = 44; y < 47; y++) g.dot(x - 3, y, WOOD);
      },
      bottom(g, t, [a, b]) { g.legs(54, 61, t === 1 ? (x, y) => ((x + 40) % 6 < 3 !== y % 6 < 3 ? "#e8dcb8" : "#c8b98c") : t === 2 ? b : "#ffffff", 1); if (t === 3) g.legs(61, 61, a, 1, { line: false }); },
      feet(g, t, [a, b]) { if (t < 3) { g.legs(t === 1 ? 66 : 73, 72, "#ffffff", 0); g.feet(73, "#ffffff", 0); g.feet(75, a, 1); g.sym(2, 73, a); g.sym(3, 74, a); if (t === 2) g.feet(73, b, 0), g.feet(75, "#ffffff", 0); } else { g.feet(72, "#ffffff", 0); g.feet(74, "#8a5a36", 1); } },
      top(g, t, [a, b]) {
        if (t === 1) { g.torso(39, 55, a, 1); vNeck(g, 2); g.box(-5, 43, 4, 49, "#ffffff", { flat: true, line: false }); g.paint([[44, 1, 2], [45, -1, 2], [46, -4, 3], [47, -3, 2]], b, { flat: true, line: false }); return; }
        if (t === 2) { const print = (x, y) => { const k = (x * 3 + y * 5 + 400) % 17; return k < 3 ? "#ffffff" : k < 5 ? "#ffe14a" : a; }; g.torso(39, 55, "#ffffff", 1); vNeck(g, 4); open(g, 39, 57, print, 3, 2); collar(g, a); g.box(-4, 47, 3, 52, "#2b2b36"); g.ell(-0.5, 49.5, 1.7, 1.7, "#9fd8f0"); for (let i = 0; i < 6; i++) { g.dot(-7 + Math.floor(i / 2), 41 + i, "#2b2b36"); g.dot(6 - Math.floor(i / 2), 41 + i, "#2b2b36"); } return; }
        g.torso(39, 55, a, 1); collar(g, "#ffffff"); vNeck(g, 2); open(g, 39, 58, "#fbfbff", 4, 2); for (const y of [50, 54]) g.dot(4, y, BRASS); g.box(5, 43, 7, 44, b, { flat: true, line: false });
      },
      sleeves(g, t, [a, b]) { if (t === 1) g.arms(39, 44, a, 1); if (t === 2) g.arms(39, 45, (x, y) => { const k = (x * 3 + y * 5 + 400) % 17; return k < 3 ? "#ffffff" : k < 5 ? "#ffe14a" : a; }, 2); if (t === 3) { g.arms(39, 45, "#fbfbff", 2); g.torso(39, 40, b, 3); g.box(-4, 41, -2, 48, b); g.box(1, 41, 3, 46, b); } },
      face(g, t, [a]) { if (t === 1) { g.box(-1, 31, 0, 32, "#ffffff", { flat: true, line: false }); return; } g.box(-7, 28, -2, 31, "#231f36", { flat: true }); g.box(1, 28, 6, 31, "#231f36", { flat: true }); g.box(-2, 28, 1, 28, a, { flat: true, line: false }); g.dot(-6, 29, "#8fe6f5"); g.dot(-5, 29, "#8fe6f5"); g.dot(2, 29, "#8fe6f5"); g.dot(3, 29, "#8fe6f5"); },
      hat(g, t, [a, b]) {
        if (t === 1) { g.paint([[25, -12, 11], [26, -11, 5]], b); g.box(-9, 24, 8, 25, a); return; }
        const s = t === 2 ? "#f0d48a" : "#fffaf0", w = t === 2 ? 15 : 12; g.paint([[16, -5, 4], [17, -6, 5], [18, -7, 6], [19, -7, 6], [20, -7, 6], [21, -7, 6]], s); g.box(-8, 21, 7, 23, a); g.paint([[23, -w + 2, w - 3], [24, -w, w - 1], [25, -w, w - 1]], s);
      },
      hatY: 25, hatKeepsHair: [1],
    },
  };

  // ---------- compose ----------
  const ORDER = Object.keys(CHARACTERS);
  function defaults(id) { const c = CHARACTERS[id]; return { ...c.look, tier: 2, dye: Object.keys(c.dyes)[0], base: "band", off: [] }; }
  // look: see defaults(). opts.frame 1 is the breathing frame, opts.blink closes the eyes.
  function draw(id, look, opts = {}) {
    const c = CHARACTERS[id], t = look.tier, d = c.dyes[look.dye] || Object.values(c.dyes)[0];
    const L = { ...look, skin: SKINS[look.skin], hairCol: HAIR_COLOURS[look.hairCol] }, g = painter(look.build);
    g.L = L;
    const on = (s) => !(look.off || []).includes(s), hat = on("hat") && !(c.noHat || []).includes(t);
    const run = (n, ...a) => c[n] && c[n](g, ...a), wear = (s, n = s) => on(s) && run(n, t, d);
    const cover = hat && c.hatY && !(c.hatKeepsHair || []).includes(t) ? c.hatY : 0;
    wear("item", "itemBack");
    run("traitBack"); hairBack(g, L);
    g.legs(54, 72, L.skin); g.feet(73, L.skin); run("traitLegs");
    g.box(-3, 35, 2, 39, [ramp(L.skin)[0], ramp(L.skin)[1], ramp(L.skin)[1], ramp(L.skin)[1]]);
    g.torso(38, 54, L.skin);
    { const s = ramp(L.skin); for (const x of [-4, -3, 2, 3]) g.dot(x, 40, s[1]); g.dot(-1, 51, s[1]); }
    run("traitSkin");
    const under = "#5b6472"; g.torso(51, 54, under, 0); g.legs(54, 58, under, 0, { line: false });
    if (look.base === "band") g.torso(42, 45, under, 0);
    wear("bottom"); wear("feet"); wear("top"); wear("bottom", "bottomOver"); wear("top", "topOver");
    wear("item");
    g.arms(39, 57, L.skin); run("traitArm"); if (on("item") && c.grip !== false) g.fist(); wear("top", "sleeves"); run("traitOver");
    head(g, L, opts.blink); beard(g, L); if (on("hat")) run("face", t, d);
    hairFront(g, L, cover); if (hat) run("hat", t, d); run("traitHead", hat && !!cover);
    // Breathing: everything above the waist settles by one pixel.
    if (opts.frame === 1) for (let y = 48; y > 0; y--) for (let x = 0; x < W; x++) g.px[y * W + x] = g.px[(y - 1) * W + x];
    g.outline();
    return g.px;
  }
  // RGBA bytes for ImageData or a PNG encoder.
  function rgba(px) { const o = new Uint8ClampedArray(W * H * 4); px.forEach((p, i) => { if (p) o.set([p[0], p[1], p[2], 255], i * 4); }); return o; }

  const api = { W, H, SKINS, HAIR_COLOURS, HAIRS, BEARDS, BUILDS, SLOTS, CHARACTERS, ORDER, defaults, draw, rgba, ramp };
  root.Charkit = api;
})(globalThis);
