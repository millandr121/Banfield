# Art decisions

The authoritative record. Newest first. Only the owner's words make something approved.
Copy `templates/DECISION.md` for a new entry.

## Current phase

**Phase 1: base human.** Round 1 (options A to D) is exploratory and waiting for the
owner's feedback: `characters/00-base-human/round-1-exploratory/`. Hair customization,
clothing progression and occupations don't start until the owner approves a base human.

## Approved

- **2026-12-25: Minimal pixel art, with Kingdom: New Lands as the primary inspiration.**
  This replaces both the low-poly character direction and the detailed style of
  exploration 1.
- **2026-12-25: The `coastal-art-director` skill governs all artwork**, with this
  repository as the authority.
- **2026-12-25: Identity comes from silhouette, posture, clothing, hair, equipment, colour,
  materials and weathering**, ahead of facial detail.
- **2026-12-25: Coastal organism influences are subtle** and emerge through shape, colour
  and construction.
- **2026-12-25: Clothes belong to a character and are upgraded.** They can come off for
  mending or swimming. This replaces wearing random found clothing.
- **2026-12-25: Art lives in `art-direction/` and `assets/`**, in the owner's folder
  structure. Game code stays in `client/`, `server/` and `shared/`.

No character, palette, environment or sprite size has been approved.

## Liked by the owner

Preserve the idea, in the new style and at the new level of detail.

- The fisherperson having a crab arm: "i like the fishman with a crab arm"
- A pirate who is "more straggly and weathered than an actual pirate", with perhaps an eye
  patch or a gold tooth
- A forager with spores and mushrooms growing on them
- A researcher with big gumboots, a beanie and perhaps a wool sweater
- Seasonal people who stand out from the locals

## Rejected

Don't bring these back.

- Detailed 64 to 128 pixel tall RPG characters
- Generic fantasy RPG artwork, excessive fantasy armour, generic medieval clothing
- Chibi mobile-game characters
- Overly cute farming simulator aesthetics
- Painterly illustration pretending to be pixel art
- Noisy, overly detailed sprites
- Anime characters, and large expressive cartoon eyes
- Inconsistent pixel sizes
- Gimmicky, literal creature costumes

## Open

- **How literal can the liked creature features be?** The crab arm and the growing
  mushrooms were liked before the "subtle, not literal" rule. The owner should say whether
  they stay as visible features or soften into clothing, shape and colour.
- **How should the game keep one pixel size?** The present camera zooms smoothly in 3D. See
  `PIXEL_RULES.md`.
- Sprite size, facings, palette and outline style.

## Superseded

- **Exploration 1, 2026-12-25:** nine detailed 64x80 characters with literal sea-creature
  parts (`characters/charkit.js`, `characters/index.html` and each `sheet.png`). Kept for
  history. Don't extend it or copy its style. It was never in the game.
