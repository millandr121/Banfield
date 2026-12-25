#!/usr/bin/env python3
"""PROPOSED base reference, not approved. One person, four facial-hair options.

The person is round 3's treatment A, pixel for pixel. Facial hair is a separate
transparent layer placed on top, so the person underneath can't change.
python3 build.py  (needs Pillow)
"""
import importlib.util
from pathlib import Path
from PIL import Image, ImageChops

HERE = Path(__file__).parent
_s = importlib.util.spec_from_file_location("round3", HERE.parent / "round-3-exploratory" / "build.py")
r3 = importlib.util.module_from_spec(_s)
_s.loader.exec_module(r3)
r2, zoom, font, SOFT, INK = r3.r2, r3.zoom, r3.font, r3.SOFT, r3.INK

HAIR = {"N": "#a38977", "n": "#7b6455",                    # stubble: over lit and shaded skin
        "G": "#835a3f", "g": "#684733", "f": "#50392f"}    # beard: lit, shaded, underside

# Same columns and rows as the head grid. A dot leaves the person untouched.
LAYERS = {
    "Clean-shaven": "",
    "Stubble": """
................
................
................
................
................
................
................
.......nnNN.....
.......nnn......
""",
    "Short beard": """
................
................
................
................
................
................
......g.........
......g.GGG.....
......fgggG.....
""",
    "Fuller beard": """
................
................
................
................
................
................
......g.........
......ggGGG.....
......ggGGG.....
......fgGGg.....
.......ffg......
""",
}


def layer(grid):
    im = Image.new("RGBA", r3.CANVAS, (0, 0, 0, 0))
    for y, row in enumerate(r3.rows(grid)):
        for x, c in enumerate(row):
            if c != ".":
                im.putpixel((8 + x, r3.GROUND - 40 + y), r2.rgb(HAIR[c]) + (255,))
    return im


BASE = r3.person(r3.HEAD_A, r3.BODY_A, 40, 8)


def sheet(L, F):
    im, d = r3.page(1590, "Base human: proposed reference", "PROPOSED, NOT APPROVED. One person, 40 pixels tall on a 32 x 48 canvas. Only the facial-hair layer changes.")
    for i, (k, s) in enumerate(F.items()):
        x = 36 + i * 396
        d.text((x, 110), k, INK, font(24, True))
        im.paste(zoom(r3.shore(s), 4), (x, 180))
        r3.feet(im, s, 10, x + 90, 970)
        r3.feet(im, s, 4, x + 236, 970)
        r3.feet(im, s, 2, x + 306, 970)
        r3.feet(im, s, 1, x + 350, 970)
        for xx, t in ((236, "4x"), (306, "2x"), (350, "1x")):
            d.text((x + xx, 990), t, SOFT, font(15), anchor="mm")
        im.paste(r3.gridded(r3.head(s, 13), 26), (x, 1050))
        b = L[k].getbbox()
        if b:
            c = L[k].crop((8, r3.GROUND - 40 + 5, 22, r3.GROUND - 40 + 12))
            im.paste(r3.gridded(c, 12), (x, 1440))
            n = sum(1 for p in L[k].getchannel("A").tobytes() if p)
            d.text((x + 182, 1490), f"{n} pixels,", INK, font(16, True))
            d.text((x + 182, 1512), "placed on top", SOFT, font(16))
        else:
            d.text((x, 1490), "No layer: this is the base person", SOFT, font(16))
    for y, t in ((150, "At gameplay size, on the shore (4 screen pixels to 1)"),
                 (546, "Enlarged 10x, then at gameplay size, pulled back, and native"),
                 (1022, "Face, pixel by pixel"), (1412, "The facial-hair layer on its own")):
        d.text((36, y), t, SOFT, font(17))
    return im


if __name__ == "__main__":
    L = {k: layer(g) for k, g in LAYERS.items()}
    F = {k: Image.alpha_composite(BASE, v) for k, v in L.items()}
    r3a = Image.open(HERE.parent / "round-3-exploratory" / "base-human-r3-A-EXPLORATORY.png")
    assert ImageChops.difference(BASE, r3a).getbbox() is None and BASE.tobytes() == r3a.tobytes()
    for k, s in F.items():
        slug = k.lower().replace(" ", "-")
        # every pixel outside the layer must still be the base person
        changed = [i for i in range(s.width * s.height)
                   if s.tobytes()[i * 4:i * 4 + 4] != BASE.tobytes()[i * 4:i * 4 + 4]]
        inside = L[k].getchannel("A").tobytes()
        assert all(inside[i] for i in changed)
        assert r3.body(s).height == 40
        s.save(HERE / f"base-human-{slug}-PROPOSED.png")
        if changed:
            L[k].save(HERE / f"layer-{slug}-PROPOSED.png")
        print(k, r3.body(s).size, "pixels changed:", len(changed))
    sheet(L, F).save(HERE / "base-reference-PROPOSED.png")
