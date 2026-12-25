# Art bible

What Banfield looks like and why. Start here.

- `PIXEL_RULES.md`: how to draw a sprite
- `CHARACTER_SYSTEM.md`: bodies, sea-creature traits, clothes and upgrades
- `ART_DECISIONS.md`: what has been decided, and what is still open

## The idea

Banfield is a pixel-art 2.5D game set in Bamfield, on the outer coast of
Vancouver Island. The people who live there have grown partly into sea creatures
that match how they live. The look is chunky, warm and a bit odd: friendly
working-harbour folk first, creature second. Aim for a real person from the coast
with one strange thing about them.

## What makes it ours

- **Silhouette first.** Each character must be recognisable as a solid shape. One
  big shape idea each (shell, claw, board, wide hat) beats many small details.
- **Locals are muted, visitors are loud.** Locals use cold-water species and
  weathered colours: cedar, kelp, oilskin, rust. The summer person is a tropical
  fish in neon and white, so they stand out in any crowd. Keep saturated pink,
  cyan and lime for seasonal people, or that signal is lost.

## References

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
preview in `characters/index.html` shows how (`MOODS`, `light`, the reflection loop, the warm
edge facing the lamp). Light falls off in flat steps so that it stays pixel art.
Whether characters keep the dark outline is undecided; the page has a switch.

## Places, creatures and objects

They follow `PIXEL_RULES.md` and share the character scale:
a door is about 60 pixels tall. For places, use OpenStreetMap and open elevation
data only. Never copy Google Earth or Google Maps imagery, which is licensed.
