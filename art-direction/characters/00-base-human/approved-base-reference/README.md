# Base human: approved reference

**Status: APPROVED DESIGN, 2026-12-25.** "Approved. Let's lock this in as the base human
reference." Don't change it without the owner's permission. Not production-ready yet.

![Approved reference](base-reference-APPROVED.png)

- One person: round 3's treatment A, pixel for pixel. 40 pixels tall on a 32 x 48 canvas.
- No visible mouth, with or without facial hair.
- Facial hair is a transparent layer placed on top: stubble, short beard or fuller beard.
  `build.py` stops with an error if any pixel outside the layer differs from the base.

| File | What it is |
|---|---|
| `base-human-*-APPROVED.png` | The four finished looks, transparent |
| `layer-*-APPROVED.png` | Each facial-hair layer alone, on the same canvas |
| `build.py` | The pixel grids. It uses round 3's grids and round 2's shore. |

One facing (three-quarter front) and one pose. The other views are in `../views-proposed/`. The shore is a mock-up, not a screenshot of the game.
