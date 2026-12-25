# Integration test: the base human in the 3D town

**Status: EXPLORATORY.** It answers one question: does the 2D character work inside the 3D
world? No game code or approved art was changed.

![In the town](1-in-town-EXPLORATORY.png)
![Details](2-details-EXPLORATORY.png)

Movement: [3-movement-EXPLORATORY.mp4](3-movement-EXPLORATORY.mp4)

## What is real and what isn't

- **Real:** the game's own `Renderer3D`, imported unmodified: ground, water, sun, fog and
  camera, with West Bamfield's map data.
- **Stand-ins:** buildings, trees, crates and posts. The 3D game doesn't draw any yet. The
  buildings and trees use real positions, and the buildings their real footprints.
- The sprite and its contact shadow exist only on this test page.

## Findings

1. **It works, with conditions.** Depth, scale and grounding hold up at the default camera.
2. **Size.** Looking down 43 degrees shortens every 3D object but not a sprite. To match a
   door, the person must be about 120 screen pixels tall in a window 900 high: 3 screen
   pixels to 1. The earlier sheets used 4, which is right at a distance of about 7 tiles.
3. **Whole pixels.** Snapping to whole screen pixels keeps the art crisp. Size then changes in
   steps as the camera zooms or tilts.
4. **Contact shadow.** It is needed. Without one the person floats.
5. **Ground height.** The game places people at the nearest tile's height, but draws sloping
   ground. In the test area they differ by more than one art pixel in 61% of places and more
   than four in 26% (`measure-ground.py`). It affects the present 3D figure too.
6. **Light.** The sun is fixed in the world. When the camera turns so that the sun is on the
   right, the test uses the mirrored set of sprites, so the light side stays correct.
7. **Steep camera.** At 63 degrees, eye-level art stops matching the ground. 20 to 43 works.
8. **Hidden people.** Houses and trees can cover the person completely at the default camera.

## Running it

After `npm ci`, from the repository root, with any empty work folder:

    node art-direction/characters/00-base-human/integration-test/capture.mjs <folder> art-direction/characters/00-base-human/integration-test/stills.json
    python3 art-direction/characters/00-base-human/integration-test/sheets.py <folder>

`movement.py` explains how to make the clip. It needs Playwright, Pillow and ffmpeg.
