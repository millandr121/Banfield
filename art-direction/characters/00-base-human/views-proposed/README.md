# Base human: other views

**Status: PROPOSED, NOT APPROVED.** Waiting for the owner's review.

![Views](views-PROPOSED.png)

![Turnaround](turnaround-PROPOSED.gif)

- Five drawings: front, three-quarter front, side, three-quarter back and back. The
  three-quarter front is the approved sprite; `build.py` stops if it differs.
- Eight directions in all, as `shared/sprite.ts` expects. The three facing left are mirrored.
- Eyes, chin, cuffs, hem, boot tops and soles sit on the same pixel rows in every view.
- Facial hair has its own layer for each view. From the back it can't be seen.

## Open

- Mirroring moves the lit edge to the other side. The left-facing views could be relit by
  hand so that the light always comes from the same side.
- These are eye-level views. The game's camera looks down at about 43 degrees by default.
