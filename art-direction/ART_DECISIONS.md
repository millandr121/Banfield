# Art decisions

The authoritative record. Newest first. Only the owner's words make something approved.
Copy `templates/DECISION.md` for a new entry.

## Current phase

**Phase 1: base human.** The design is approved. Its other views are proposed and waiting for
review: `characters/00-base-human/views-proposed/`. The owner agrees they look like the same
person, but paused production approval until the character is proven inside the 3D world:
`characters/00-base-human/integration-test/`. No full animation system yet. No character archetypes until the owner
says so: "Let's build the underlying character properly before expanding the roster."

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

- **2026-12-25: Base human round 1, option D is the anatomical foundation.** "D is the clear
  winner from round 1... Keep D as the anatomical foundation." Chosen as a direction, not as
  a finished design. Sprite: `characters/00-base-human/round-1-exploratory/`.

- **2026-12-25: People are 40 pixels tall, as the working height.** "Let's establish 40
  pixels as our working character height." Smaller display sizes can be optimized later,
  "without redesigning the character's proportions".
- **2026-12-25: Base human round 3, treatment A is the foundation.** "Let's use that as our
  foundation."
- **2026-12-25: Facial hair is an interchangeable layer on one unchanged character**:
  clean-shaven, stubble, short beard, fuller beard. Face, head shape, proportions and
  identity stay the same. It is available to any character, whatever their gender.

- **2026-12-25: The base human reference is approved.** "Approved. Let's lock this in as the
  base human reference." Treatment A at 40 pixels with separate facial-hair layers, and "the
  consistency of the underlying character is particularly important". It is the foundation
  for all character development. `references/approved/base-human/`.

- **2026-12-25: This is a 3D world with 2D pixel-art characters**, "not a conventional 2D
  game".
- **2026-12-25: Mirroring must never reverse the light.** Left-facing views are lit from the
  same world direction as the others.

No environment, and no palette beyond this character's own colours, has been approved.

## Liked by the owner

Preserve the idea, in the new style and at the new level of detail.

- The fisherperson having a crab arm: "i like the fishman with a crab arm"
- A pirate who is "more straggly and weathered than an actual pirate", with perhaps an eye
  patch or a gold tooth
- A forager with spores and mushrooms growing on them
- A researcher with big gumboots, a beanie and perhaps a wool sweater
- Seasonal people who stand out from the locals

From base human round 1, option D:

- Natural human proportions, grounded posture, mature appearance, recognisable human
  silhouette, and some weight and presence. "Do not simplify D so aggressively that we lose
  these qualities."
- "Minimal does not mean generic, featureless or crude": silhouette, clothing, posture and
  colour still have to communicate identity.

From base human round 2 (neither is finally approved):

- C is "the primary visual foundation": its silhouette, atmosphere, restrained construction
  and overall pixel-art treatment.
- From D: subtle facial contours, mature human appearance, natural anatomy, and subtle
  clothing contours where useful. "Do not automatically borrow all of D's additional detail."
- People must stay recognisable as individuals at gameplay size. "I would rather retain 40
  occupied pixels and have recognizable characters than force 32 pixels and lose their
  humanity."

From base human round 3, treatment A:

- No visible mouth, and an "understated, mysterious quality"
- A face recognisable "through its underlying structure, nose, hair and silhouette"
- Idea for later, not to be built yet: characters could optionally grow facial hair over time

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
- Base human round 1, A: "too anonymous"
- Base human round 1, B: "too cartoonish"
- Base human round 1, C: "too lanky and visually outlined"
- Lowering the sprite height just because fewer pixels are easier to animate. Find the
  smallest size that keeps D's natural, mature quality, and show the trade-off.
- Beards that read as a ski mask, a black rectangle, a shadow or a dark blob. Seen in round
  2's height test in the smallest sprites. The owner called them 36 and 32 pixels, but the
  sheet's "Figure 11 x 32" and "Figure 10 x 28" labels were confusing, so they were probably
  the 32 and 28 pixel sprites.
- Making features visible by exaggerating them, enlarging eyes, adding a heavy outline or
  simply darkening the beard
- Facial detail added "simply because there's room for it"
- Facial hair that changes the face underneath or makes someone look like another person
- Repeated rounds of abstract mannequins with tiny anatomical differences

## Open

- **How literal can the liked creature features be?** The crab arm and the growing
  mushrooms were liked before the "subtle, not literal" rule. The owner should say whether
  they stay as visible features or soften into clothing, shape and colour.
- **How should the game keep one pixel size?** The present camera zooms smoothly in 3D. See
  `PIXEL_RULES.md`.
- Production approval of the views other than three-quarter front.
- The default camera distance and tilt, and how steep the camera may go. See the findings in
  `characters/00-base-human/integration-test/`.
- What happens when a house or tree hides the player.
- The world's palette.

## Superseded

- **Exploration 1, 2026-12-25:** nine detailed 64x80 characters with literal sea-creature
  parts (`characters/charkit.js`, `characters/index.html` and each `sheet.png`). Kept for
  history. Don't extend it or copy its style. It was never in the game.
