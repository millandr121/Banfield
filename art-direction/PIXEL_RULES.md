# Pixel rules

`characters/charkit.js` already follows these. `templates/sprite-guide-64x80.png`
shows the grid: head top at row 22, chin at 36, waist at 54, feet at 75.

1. **One grid.** A character sprite is 64x80 with feet on row 75, about 3.5 heads
   tall. Never scale, rotate or anti-alias part of a sprite: mixed pixel sizes are
   the fastest way for pixel art to look wrong. Zoom by whole numbers in game.
2. **Light from the upper left.** Each form gets a light left edge, a base, and a
   shadow on the right. `paint` does this; don't shade by hand against it.
3. **Four tones per colour.** `ramp(hex)` makes line, shadow, base and light.
   Shadows lean cool and lights lean warm. Give a material one base colour.
4. **Tinted outlines.** The outer line is a very dark version of the colour it
   surrounds, never pure black. Overlapping forms darken what is under them.

## Mistakes already made once

- A closed crab claw looked like a boxing glove. Pincers need a clear gap.
- A fin with parallel sides looked like a machete. Fins need a wide base, a swept
  tip and a hollow trailing edge.
- Fur close to the skin colour disappeared. Traits need contrast with every skin.
- A dark mouth vanished on deep skin, so there it goes warmer and lighter.
