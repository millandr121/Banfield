"""Lays the captured pictures out as two labelled sheets.  python3 sheets.py <work-folder>"""
import importlib.util, sys
from pathlib import Path
from PIL import Image
H = Path(__file__).parent
s = importlib.util.spec_from_file_location("r3", H.parent / "round-3-exploratory" / "build.py")
r3 = importlib.util.module_from_spec(s); s.loader.exec_module(r3)
W = Path(sys.argv[1]); P = lambda n: Image.open(W / f"{n}.png").convert("RGB")
f, INK, SOFT = r3.font, r3.INK, r3.SOFT
EXP = "EXPLORATORY TEST. The game's real 3D ground, water, sun and camera. Buildings, trees and props are plain stand-ins at real map positions."

im, d = r3.page(1976, "The base human in the 3D town", EXP)
for i, (n, t) in enumerate((("a-house", "Front, side and back beside a house (the door is 2.05 tiles tall)"), ("b-tree", "Beside a tree and a crate"),
        ("c-boardwalk", "On the boardwalk, above the beach"), ("d-behind", "Standing behind crates, and in front of the house"),
        ("e-turned", "Camera turned round: the light swaps sides with the sun"), ("f-old", "Beside the game's present 3D figure"))):
    x, y = 14 + i % 2 * 812, 140 + i // 2 * 612
    d.text((x, y - 28), t, INK, f(18, True)); im.paste(P(n).crop((200, 170, 1000, 740)), (x, y))
im.save(H / "1-in-town-EXPLORATORY.png")

im, d = r3.page(1932, "What makes them stand in the world", EXP)
def row(y, title, items, half=97, n=2):
    d.text((14, y), title, INK, f(20, True))
    for i, (name, t, dy) in enumerate(items):
        a = P(name); c = a.crop((600 - half, 450 - half + dy, 600 + half, 450 + half + dy))
        x = 14 + i * 406
        im.paste(c.resize((half * 2 * n, half * 2 * n), 0), (x, y + 32)); d.text((x, y + 32 + half * 2 * n + 6), t, SOFT, f(16))
row(116, "On the ground (2x)", (("g1", "No shadow: floats a little", -4), ("g2", "Contact shadow: planted", -4), ("g3", "Slope, height the game uses now", -4), ("g4", "Slope, height of the drawn ground", -4)))
row(566, "Drawing the sprite (1x)", (("m1", "Flat card: right height, squashed", -40), ("m2", "Unsquashed: uneven pixels, too tall", -40), ("m3", "Whole pixels, 4x: crisp, too tall", -40), ("m4", "Whole pixels, 3x: crisp, fits the door", -40)), 194, 1)
row(1016, "Camera tilt (1x)", (("p1", "20 degrees", 0), ("p2", "30 degrees", 0), ("p3", "43 degrees, the default", 0), ("p4", "63 degrees", 0)), 194, 1)
row(1466, "Camera distance (1x)", (("z1", "7 tiles: 4x", 0), ("z2", "9 tiles, the default: 3x", 0), ("z3", "14 tiles: 2x", 0), ("z4", "26 tiles: 1x", 0)), 194, 1)
im.save(H / "2-details-EXPLORATORY.png")
