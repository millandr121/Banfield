# Base human: proposed reference

**Status: PROPOSED, NOT APPROVED.** Waiting for the owner's review.

![Proposed reference](base-reference-PROPOSED.png)

- One person: round 3's treatment A, pixel for pixel. 40 pixels tall on a 32 x 48 canvas.
- No visible mouth, with or without facial hair.
- Facial hair is a transparent layer placed on top: stubble, short beard or fuller beard.
  `build.py` stops with an error if any pixel outside the layer differs from the base.

| File | What it is |
|---|---|
| `base-human-*-PROPOSED.png` | The four finished looks, transparent |
| `layer-*-PROPOSED.png` | Each facial-hair layer alone, on the same canvas |
| `build.py` | The pixel grids. It uses round 3's grids and round 2's shore. |

Drawn so far: one facing and one pose. The shore is a mock-up, not a screenshot of the game.
