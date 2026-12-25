---
name: banfield-art
description: Art direction and pixel character kit for the Banfield game (Bamfield, BC). Use this for anything visual in the game - designing or changing characters, NPCs, outfits, clothing upgrades, hair, skin, sea-creature traits, creatures, items, buildings, props, palettes, sprites, mock-ups or UI art - even when the user only says something like "make a lighthouse keeper", "this looks off" or "draw the next tier". Read it before drawing so new art matches what exists.
---

# Banfield art

Banfield is a pixel-art 2.5D game set in Bamfield, on the outer coast of
Vancouver Island. The people who live there have grown partly into sea creatures
that match how they live. The look is chunky, warm and a bit odd: friendly
working-harbour folk first, creature second.

**Status:** the nine character designs are mock-ups for the owner to react to.
They are front view only and are not in the game yet. Don't wire them into
`client/` or draw other facings until the owner approves a design.

## Where things are

- `docs/art/characters/charkit.js` draws every character. It is the source of
  truth for palettes, builds, outfits and traits, so read values there.
- `docs/art/characters/index.html` is the interactive mock-up that uses it.
- `scripts/contact-sheet.cjs` (in this skill) renders the kit to a PNG. It needs
  only node.

## The owner's references

The owner named these as good references. Borrow the principles, never the assets.
These notes come from general knowledge of the games, not from a fresh study of
screenshots, so ask the owner what they like about each when it matters.

- **Kingdom: New Lands**: layered backdrops that slide at different speeds, water
  that mirrors the shore, and a mood that shifts with the time of day.
- **The Last Night**: pixel characters in a deep scene with strong light. Dark
  foregrounds, haze between layers, and lamps that pick out edges.
- **Thimbleweed Park**: big readable heads, clear personalities, ordinary people
  who are slightly strange, rich backgrounds.

In practice: draw characters in neutral light, then let the scene light them. The
preview in `index.html` shows how (`MOODS`, `light`, the reflection loop, the warm
edge facing the lamp). Light falls off in flat steps so that it stays pixel art.
Whether characters keep the dark outline is undecided; the page has a switch.

## Rules that hold the style together

1. **One grid.** A character sprite is 64x80 with feet on row 75, about 3.5 heads
   tall. Never scale, rotate or anti-alias part of a sprite: mixed pixel sizes are
   the fastest way for pixel art to look wrong. Zoom by whole numbers in game.
2. **Light from the upper left.** Each form gets a light left edge, a base, and a
   shadow on the right. `paint` does this; don't shade by hand against it.
3. **Four tones per colour.** `ramp(hex)` makes line, shadow, base and light.
   Shadows lean cool and lights lean warm. Give a material one base colour.
4. **Tinted outlines.** The outer line is a very dark version of the colour it
   surrounds, never pure black. Overlapping forms darken what is under them.
5. **Silhouette first.** Each character must be recognisable as a solid shape. One
   big shape idea each (shell, claw, board, wide hat) beats many small details.
6. **Locals are muted, visitors are loud.** Locals use cold-water species and
   weathered colours: cedar, kelp, oilskin, rust. The summer person is a tropical
   fish in neon and white, so they stand out in any crowd. Keep saturated pink,
   cyan and lime for seasonal people, or that signal is lost.

## Body, trait, clothes

These are three separate things, and the game design depends on that:

- **Body**: skin, hair, facial hair and one of four builds (lean, curvy, strong,
  round). Any build and hair can go with any character. Never tie them to gender.
- **Trait**: the sea-creature part. It is flesh, so it never comes off, and it
  must still read with the clothes off.
- **Clothes**: belong to that character and are upgraded, not swapped for random
  finds. There are five slots (hat, top, bottom, feet, item). Each comes off alone,
  so it can be handed to an NPC for mending or left dry on the dock for a swim.

With everything off, a character wears a plain grey base layer (shorts, or shorts
and a top). Players call this "naked", but always draw the base layer and no
anatomy. It is a public game, and children may play it.

## The nine

| id | Creature | Shape idea |
|---|---|---|
| `pirate` | Giant Pacific octopus | tentacle arm, eye patch, gold tooth, boat hook |
| `surfer` | Spiny dogfish | dorsal fin, tall board |
| `researcher` | Lanternfish | glowing lure, beanie, wool sweater, oversized shiny gumboots |
| `hippie` | Opalescent nudibranch | two horns, shoulder frills |
| `animal` | Sea otter | round ears, tail, rescue dog |
| `fisher` | Dungeness crab | big claw, long rod |
| `forager` | Lewis's moon snail | shell overgrown with mushrooms, drifting spores, feelers |
| `trades` | Gumboot chiton | armour-plated arms, hard hat |
| `summer` | Emperor angelfish | fin ears, neon stripes |

Notes from the owner: the crab arm is a keeper. The pirate is a straggly, weathered
beachcomber, not a costume pirate, so no gold trim, plumes or skull motifs. More
generally, aim for a real person from the coast with one strange thing about them.

For a new local, choose a species that really lives in or near Barkley Sound and
whose nature fits the job. Don't reuse a creature from the table.

## Clothing levels

- **Level 1, making do**: faded, patched, ill-fitting, sometimes missing a piece.
- **Level 2, working**: a complete, practical outfit. This is the default look.
- **Level 3, known for it**: adds a new outer shape (long coat, cloak, wide hat),
  trim and a better item. It should differ from level 2 in silhouette, not just in
  colour, because players see it from a distance.

Each character has three colourways of two colours each. Clothes should mostly use
those two, plus neutrals such as leather, brass, steel and bone.

## Adding or changing a character

1. Copy the closest entry in `CHARACTERS` and set `name`, `creature`, `trait`,
   `tiers`, `dyes` and `look`.
2. Draw the trait with the hooks `traitBack`, `traitLegs`, `traitSkin`, `traitArm`,
   `traitOver` and `traitHead`, plus `air` for loose particles such as spores. `draw()` shows the order they run in.
3. Draw clothes with the body-fitted helpers: `torso`, `legs`, `arms`, `open` for
   jackets, `boots`, `belt`. They follow the build, so one garment fits everyone.
   Fixed x positions only suit things near the centre line.
4. Hold items from `g.hand()`, which sits outside the arm. Items drawn on the
   arm's own centre get hidden behind it.
5. Set `hatY` to the row where the hat meets the hair, so hair doesn't poke through.
6. Render and look, every time. The code can be right and the drawing still wrong:

   ```bash
   S=.claude/skills/banfield-art/scripts/contact-sheet.cjs
   node $S tiers.png & node $S builds.png --builds & node $S hair.png --hair --only pirate & wait
   node $S big.png --only pirate
   ```

   Open the PNGs and check: is the trait obvious undressed? Does anything detach on
   `lean` or vanish on `round`? Does the face still read on the darkest skin? Is the
   item visible? Does level 3 look like an upgrade?

## Mistakes already made once

- A closed crab claw looked like a boxing glove. Pincers need a clear gap.
- A fin with parallel sides looked like a machete. Fins need a wide base, a swept
  tip and a hollow trailing edge.
- Fur close to the skin colour disappeared. Traits need contrast with every skin.
- A dark mouth vanished on deep skin, so there it goes warmer and lighter.

## Other art

Buildings, creatures and props follow the same rules and share the character scale:
a door is about 60 pixels tall. For places, use OpenStreetMap and open elevation
data only. Never copy Google Earth or Google Maps imagery, which is licensed.
