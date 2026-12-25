#!/usr/bin/env python3
"""EXPLORATORY. Base human, round 1. Hand-placed pixel grids for options A to D.

Each letter below is one pixel. Running this file writes the transparent sprites
and the comparison sheet (needs Pillow):  python3 build.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).parent
CANVAS = (32, 48)   # the same for every option
GROUND = 46         # soles rest on the row above this one

# One restrained palette for all four, so that colour doesn't sway the comparison.
PAL = {
    "S": "#c39a7c", "s": "#8f6852",                    # skin, shaded skin
    "H": "#443a37", "h": "#2e2829",                    # hair
    "T": "#76847f", "t": "#525f61", "u": "#97a398",    # shirt: base, shade, light
    "P": "#565148", "p": "#3c3a39",                    # trousers
    "B": "#33302f", "b": "#242325",                    # shoes
    "O": "#1f2329",                                    # drawn outline
}

# A: anonymous. No face, no outline, two tones. The head is a bare notch of skin.
A = """
..HHHH..
..HHSS..
..HSSS..
..hSSS..
...sS...
..TTTT..
.TTTTTT.
.TTTTTt.
tTTTTTt.
tTTTTTtt
tTTTTTtt
tTTTTTtt
s.TTTt.s
..PPPp..
..PPPp..
..PPpp..
..PP.pp.
..PP.pp.
..PP.pp.
..BB.bb.
..BBBbbb
"""

# B: low and solid. Broad shirt, short legs, heavy shoes, hands at the pockets so
# that daylight shows inside each elbow, head sunk into the shoulders. Shade falls down one side; one pixel for an eye.
B = """
.....HHHH.....
....HHHHHH....
....HHHSSS....
....HHSSOS....
....hHSSSSS...
....hsSSSS....
.....sssS.....
...TTTTTTTt...
..uTTTTTTTtt..
.uTTTTTTTTTtt.
.TTTTTTTTTTtt.
TTTtTTTTTTTttt
TTt.TTTTTTt.tt
TTt.TTTTTTt.tt
TTTtTTTTTTtttt
.tTTTTTTTTttt.
...TTTTTTtt...
...tTTTTttt...
...PPPPPPpp...
...PPPPPppp...
...PPPP.ppp...
...PPPP.ppp...
...PPPP.ppp...
...PPPP.ppp...
..BBBBB.bbbb..
..BBBBBBbbbbb.
"""

# C: lanky. Narrow short body on long legs, a long arm, big shoes. The head pokes
# forward of the feet, and one tuft breaks the top. Fully outlined.
C = """
........OO......
......OOHOOO....
.....OHHHHHHO...
.....OHHHSSSO...
.....OHHSSOSO...
.....OhHSSSSO...
.....OhsSSSSO...
......OssSSO....
....OOOsSOO.....
...OTTTTTO......
..OTTTTTTtO.....
..OTTTTTTtO.....
..OTOTTTTtO.....
..OTOTTTTtO.....
..OTOTTTTtO.....
..OTOTTTttO.....
..OtOTTTttO.....
..OtOTTTttO.....
..OSOPPPppO.....
..OSOPPPppO.....
...OOPPPppO.....
....OPPPppO.....
....OPPOppO.....
....OPPOppO.....
....OPPOppO.....
....OPPOppO.....
....OPPOOppO....
....OPPO.OppO...
....OPPO.OppO...
....OPPO.OppO...
....OPPO.OppO...
....OBBOOObbOO..
....OBBBBObbbbO.
....OOOOOOOOOOO.
"""

# D: grounded. Natural proportions, about six and a half heads. Weight on the near
# leg, the other knee loose, one shoulder lower. Three soft tones, no outline.
D = """
......HHHH......
.....HHHHHH.....
.....HHHSSS.....
.....HHSSSS.....
.....hHSSsS.....
......sSSSSS....
......ssSSS.....
.......sS.......
.....TTsSTt.....
....TTTTTTTt....
...uTTTTTTTtt...
...uTTTTTTTtt...
..uTTTTTTTTtt...
..TTtTTTTTTttt..
..TTtTTTTTtttt..
..TTtTTTTTtttt..
..TTtTTTTTtttt..
..TTtTTTTTtttt..
..TTtTTTTttttt..
..TTtTTTTttttt..
..TTtTTTTttttt..
..tTtTTTTtt.tt..
..SS.PPPPpp.ss..
..Ss.PPPPPpp.s..
.....PPPPPpp....
.....PPPPPppp...
.....PPPPpppp...
.....PPPP.ppp...
.....PPPP.ppp...
.....PPPP.ppp...
.....PPP..ppp...
.....PPP..ppp...
.....PPP..ppp...
.....PPP..ppp...
.....PPP...ppp..
.....PPP...ppp..
.....PPP...ppp..
.....BBB...bbb..
.....BBBB..bbbb.
.....BBBBB.bbbb.
"""

# key: grid, short name, whole-number zoom that gives about the default in-game height
OPTIONS = {
    "A": (A, "Anonymous", "No face, no outline, two flat tones"),
    "B": (B, "Low and solid", "Broad, short legs, elbows out, one-pixel eye"),
    "C": (C, "Lanky", "Long legs, head poked forward, full outline"),
    "D": (D, "Grounded", "Natural build, weight on one leg, soft shade"),
}


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def sprite(grid):
    rows = grid.strip("\n").split("\n")
    w, im = max(map(len, rows)), Image.new("RGBA", CANVAS, (0, 0, 0, 0))
    x0, y0 = (CANVAS[0] - w) // 2, GROUND - len(rows)
    for y, row in enumerate(rows):
        for x, c in enumerate(row):
            if c != ".":
                im.putpixel((x0 + x, y0 + y), rgb(PAL[c]) + (255,))
    return im


def body(im):
    return im.crop(im.getbbox())


def zoom(im, n):
    return im.resize((im.width * n, im.height * n), Image.NEAREST)


def black(im):
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste((31, 35, 41, 255), mask=im.getchannel("A"))
    return out


# The camera shows a person about 165 px tall at default zoom in a window 900 px high
# (field of view 55 degrees, distance 9, person 1.72 tiles; see PIXEL_RULES.md).
GAME_H = 165


def sheet(sprites):
    BG, INK, SOFT, RULE = "#a8b1ac", "#1f2329", "#414b4b", "#8d9893"
    font = lambda s, b=False: ImageFont.truetype(f"/usr/share/fonts/opentype/inter/Inter-{'Bold' if b else 'Regular'}.otf", s)
    L, COL, W = 210, 340, 210 + 340 * 4 + 20
    im = Image.new("RGB", (W, 1320), BG)
    d = ImageDraw.Draw(im)
    d.text((36, 28), "Base human, round 1", INK, font(34, True))
    d.text((36, 74), "EXPLORATORY. Nothing here is approved. Same view, pose, clothing, palette and 32 x 48 canvas.", SOFT, font(18))
    rows = [(116, "In the game", ["Default zoom, in a", "window 900 pixels", "tall. All stand the", "same height, so pixel", "size differs."]),
            (440, "Enlarged", ["Every pixel is", "shown 10 times", "larger, so sizes", "compare directly."]),
            (980, "Native size", ["1 to 1. View this", "image at 100% to", "judge it."]),
            (1100, "Silhouette", ["4 times larger,", "filled in."])]
    for y, name, lines in rows:
        d.line((36, y, W - 36, y), RULE, 2)
        d.text((36, y + 16), name, INK, font(20, True))
        for i, t in enumerate(lines):
            d.text((36, y + 46 + i * 21), t, SOFT, font(16))
    for i, (k, (grid, name, note)) in enumerate(OPTIONS.items()):
        s = body(sprites[k])
        cx = L + COL * i + COL // 2

        def put(img, bottom):
            im.paste(img, (cx - img.width // 2, bottom - img.height), img)
        d.text((cx, 146), k, INK, font(40, True), anchor="mm")
        d.text((cx, 182), name, INK, font(20, True), anchor="mm")
        n = round(GAME_H / s.height)
        put(zoom(s, n), 384)
        d.text((cx, 410), f"1 art pixel = {n} screen pixels", SOFT, font(16), anchor="mm")
        put(zoom(s, 10), 886)
        d.text((cx, 914), f"{s.width} x {s.height} pixels", INK, font(18, True), anchor="mm")
        d.text((cx, 944), note, SOFT, font(15), anchor="mm")
        put(s, 1062)
        put(zoom(black(s), 4), 1290)
    return im


if __name__ == "__main__":
    sprites = {k: sprite(v[0]) for k, v in OPTIONS.items()}
    for k, s in sprites.items():
        s.save(HERE / f"base-human-r1-{k}-EXPLORATORY.png")
        print(k, "body", body(s).size, "canvas", s.size, "colours", len(s.getcolors()) - 1)
    sheet(sprites).save(HERE / "comparison-sheet-EXPLORATORY.png")
