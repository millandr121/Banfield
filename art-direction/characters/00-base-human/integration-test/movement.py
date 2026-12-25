"""Plans and assembles the movement clip.

python3 movement.py plan <folder>   ->  <folder>/move.json, for capture.mjs
python3 movement.py join <folder>   ->  3-movement-EXPLORATORY.mp4 (needs ffmpeg)

capture.mjs also takes a pattern for the frame names, to render only some of them.
"""
import importlib.util, json, math, subprocess, sys
from pathlib import Path
H, W, FPS, SPEED = Path(__file__).parent, Path(sys.argv[2]), 24, 4.5     # the game's walking speed, tiles a second

def walk(pts):
    out = []
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        n = max(1, round(math.hypot(bx - ax, by - ay) / SPEED * FPS))
        out += [(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, math.atan2(by - ay, bx - ax)) for i in range(n)]
    return out

ROUND = walk([(130, 141), (128, 139.2), (118.6, 139.2), (117.2, 137.8), (117.2, 130.4), (118.6, 129), (127.2, 129), (128.6, 130.4), (128.6, 137), (126.5, 139.2), (124, 139.2)])
TURN = 7 * FPS
BANK = walk([(139.5, 140), (151, 140)])
clips = [("A walk right round the house, at the game's walking speed. No walk animation yet, so they glide.", len(ROUND)),
         ("Standing still while the camera circles. The view changes, and the light stays with the sun.", TURN),
         ("Down the bank. Front: following the drawn ground. Behind: the height the game uses now.", len(BANK))]
if sys.argv[1] == "plan":
    q = json.loads((H / "stills.json").read_text()); shots = {}; i = 0
    def add(s):
        global i
        shots[f"f{i:04d}"] = s; i += 1
    for k, (x, y, a) in enumerate(ROUND):
        add({"at": [x, y], "dt": 1 if k == 0 else 1 / FPS, "people": [{"x": x, "y": y, "dir": a}]})
    for k in range(TURN):
        add({"at": [131, 142.5], "yaw": 2 * math.pi * k / TURN, "people": [{"x": 131, "y": 142.5, "dir": math.pi / 2}]})
    for k, (x, y, a) in enumerate(BANK):
        add({"at": [x, y - 1.5], "dt": 1 if k == 0 else 1 / FPS, "people": [{"x": x, "y": y, "dir": a}, {"x": x, "y": y - 3.3, "dir": a, "stepped": True}]})
    q.update(shots=shots, quiet=True); (W / "move.json").write_text(json.dumps(q)); print(i, "frames")
else:
    from PIL import Image, ImageDraw
    s = importlib.util.spec_from_file_location("r3", H.parent / "round-3-exploratory" / "build.py")
    r3 = importlib.util.module_from_spec(s); s.loader.exec_module(r3)
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "800x640", "-r", str(FPS), "-i", "-",
        "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(H / "3-movement-EXPLORATORY.mp4")], stdin=subprocess.PIPE)
    i = 0
    for text, n in clips:
        for _ in range(n):
            f = Image.new("RGB", (800, 640), r3.r2.BG); f.paste(Image.open(W / f"f{i:04d}.png").convert("RGB").crop((200, 150, 1000, 750)), (0, 40))
            ImageDraw.Draw(f).text((12, 20), text, r3.INK, r3.font(15, True), anchor="lm"); p.stdin.write(f.tobytes()); i += 1
    p.stdin.close(); p.wait(); print(i, "frames joined")
