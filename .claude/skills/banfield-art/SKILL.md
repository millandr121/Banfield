---
name: banfield-art
description: Art direction and pixel character kit for the Banfield game (Bamfield, BC). Use this for anything visual in the game - designing or changing characters, NPCs, outfits, clothing upgrades, hair, skin, sea-creature traits, creatures, items, buildings, props, palettes, sprites, mock-ups or UI art - even when the user only says something like "make a lighthouse keeper", "this looks off" or "draw the next tier". Read it before drawing so new art matches what exists.
---

# Banfield art

The rules live in `art-direction/` at the repo root, so that people and Claude read
the same ones. Read these before drawing:

- `ART_BIBLE.md`: the look, the setting and the references. Always.
- `ART_DECISIONS.md`: what the owner has decided, and what is open. Always.
- `PIXEL_RULES.md`: grid, light, colour and outlines. When drawing anything.
- `CHARACTER_SYSTEM.md`: bodies, traits, clothes and levels. For people and NPCs.
- `characters/NN-name/README.md`: notes and a picture of that character.

**Status:** the nine characters are front-view mock-ups. Don't wire a design into
`client/` or draw its other facings until `ART_DECISIONS.md` says it is approved.

When the owner makes a choice about the art, add it to `ART_DECISIONS.md` in the same
change. Don't list your own ideas as decided: put them under working assumptions.

## Adding or changing a character

`art-direction/characters/charkit.js` draws every character and is the source of truth.
For a new one, first fill in `art-direction/templates/CHARACTER_BRIEF.md`.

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

   (Send trial renders to a temporary folder, not the repo.) Open the PNGs and check: is the trait obvious undressed? Does anything detach on
   `lean` or vanish on `round`? Does the face still read on the darkest skin? Is the
   item visible? Does level 3 look like an upgrade?
7. Refresh the committed sheets and palettes with `node $S --export`. A new character
   also needs its folder added to `dirs` in that script.

## Where finished art goes

Approved art goes in `assets/`. The game still loads `client/src/assets/`, so don't
move those files without changing the code that reads them.
