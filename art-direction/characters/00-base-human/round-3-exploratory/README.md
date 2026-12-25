# Base human, round 3

**Status: ROUND 3, EXPLORATORY. Nothing here is approved.** Waiting for the owner's feedback.

**The one problem:** getting round 2 D's human face with round 2 C's economical, atmospheric
construction, so that individual people stay recognisable.

![Three treatments](1-treatments-R3-EXPLORATORY.png)
![Faces and beards](2-faces-R3-EXPLORATORY.png)
![Heights](3-heights-R3-EXPLORATORY.png)

| | Treatment, 40 pixels tall on a 32 x 48 canvas | Colours | Patches of colour |
|---|---|---|---|
| A | Round 2's C, refined | 18 | 37 |
| B | C's shape and shade with D's face and softer folds | 19 | 43 |
| C | Fewest pixels: the face stays, the clothes go nearly flat | 12 | 21 |

What the beard test suggests (findings, not rules):

- The beard is warmer and lighter than the hair, so the two don't merge into a mask.
- Cheek skin stays visible above it, and the nose sits clear of it.
- One muted lip pixel is enough to show a mouth.
- A darker lower edge gives the jaw or the end of the beard.

What the height test shows: at 36 pixels the face survives unchanged, and hair and body give
up the space. At 32 either the head is too large for the body, or the face shrinks and the
four faces become hard to tell apart.

Every head and height is its own pixel grid in `build.py`; nothing is scaled down. The shore
comes from round 2 and is a mock-up, not a screenshot of the game.
