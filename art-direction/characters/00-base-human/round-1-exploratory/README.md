# Base human, round 1

**Status: EXPLORATORY. Nothing here is approved.** Waiting for the owner's feedback.

**The one problem:** how minimal the base human should be, and with what height,
proportions, posture and outline.

![Comparison sheet](comparison-sheet-EXPLORATORY.png)

| | Size in pixels | What makes it different | Cost or risk |
|---|---|---|---|
| A | 8 x 21 | No face or outline, two flat tones, small head | Little room to show who someone is |
| B | 14 x 26 | Broad body, short legs, elbows out, one-pixel eye | Closest to a cartoon |
| C | 13 x 34 | Narrow, long legs, head forward, full dark outline | The outline takes up pixels and separates it from the scene |
| D | 13 x 40 | Natural build, weight on one leg, three soft tones, no outline | Most pixels to draw for every facing and frame |

Each is a transparent PNG on the same 32 x 48 canvas, seen from a three-quarter side view.
`build.py` holds the pixel grids and redraws everything.

The "in the game" row is calculated from the camera (a person is about 165 screen pixels
tall at default zoom in a window 900 pixels high). It is not a screenshot of the game.
