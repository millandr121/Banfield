# Pixel rules

## Set by the owner

- One consistent pixel size, with every pixel placed on purpose.
- Small characters with minimal detail. Not 64 to 128 pixels tall.
- Silhouette, posture and clothing shape come before facial detail. No large eyes.
- People are 40 pixels tall (working height, 2026-12-25). Don't shrink or re-proportion them.
- The base human is drawn on a 32 x 48 canvas, with no outline and light from the upper left.
- No visible mouth on the base human. Don't add facial detail because there is room.
- Restrained palettes.
- No painterly rendering, noise or needless detail.
- Characters are always judged at actual gameplay size, then enlarged.

## Not decided yet

Frame counts, the world's palette, and the final set of facings.
Each is a choice for the owner. The values used in exploration 1 (64x80 canvas, 54-pixel
body, four tones, dark outline) are superseded: don't carry them over by default.

## How the game displays characters today

Inspected 2026-12-25 on branch `claude/happy-noether-8i15T`. Check it again before relying
on it.

- **The world is real-time 3D** (three.js, `client/src/render3d/`), with a transparent 2D
  canvas on top for the interface.
- **The camera orbits a full 360 degrees** around the player and tilts from near the
  horizon to nearly overhead (`camera.ts`). Kingdom is a fixed side view, so its approach
  can't be copied directly: our characters can be seen from any side and from above.
- **Zoom is smooth and in perspective.** Distance runs from 3.5 to 42 tiles, 9 by default,
  with a 55 degree field of view. In a window 900 pixels tall, a person (about 1.7 tiles)
  is roughly 165 screen pixels tall by default, 420 fully zoomed in and 35 zoomed out.
- **On screen a sprite must be shorter than that.** The default camera looks down 43 degrees,
  which shortens 3D objects by about a quarter. To match them, a person is about 120 pixels
  tall, so 3 screen pixels to 1, not the 4 used on sheets before the integration test.
- **So pixel size isn't constant now.** A sprite placed in this scene would change pixel
  size with every zoom step and with distance.
- **The scene is smoothed** (`antialias: true`), which softens hard pixel edges.
- **Characters are low-poly 3D figures** built from boxes on one shared skeleton, moved by
  code (`character.ts`): idle, walk, run, jump, fall and swim. They take four or five
  colours for skin, hair, shirt, trousers and shoes.
- **A pixel sprite format already exists** (`shared/sprite.ts`): layers that can be
  recoloured, 8 facings and named animation clips. Its default size is 20x26, and the
  sprite editor writes it. The 3D world doesn't draw these sprites at present.
- **Customization data** (`Appearance` in `shared/protocol.ts`) holds skin, hair, shirt,
  trousers and hat colours, three hair lengths, three builds and worn items.

## What that means for the art

To keep one pixel size, the game would need a different way of drawing the world, such as
rendering the whole scene at low resolution, using fixed zoom steps, or limiting the
camera. Each one changes how the game feels, so it is the owner's decision. It is listed as
open in `ART_DECISIONS.md`, and no code changes until it is settled.
