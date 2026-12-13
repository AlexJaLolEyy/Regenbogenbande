# Design decisions (filled from the /lab picks)

Alex's picks are recorded below (Dec 13). Originally: pick a letter per line (screenshots and recordings are in `design/lab/`, named `NN-section`). If a line stays empty, the DESIGN.md default (A) is used. Phase 2 of `plans/design-pass.md` reads this file.

1. Palette: B for light and dark, marked preferred (Alex, Dec 13, final). No pure white/black. C (cool) and D (stone) are selectable light alternatives in Settings.
2. Radius: A default, C available as "Soft" in Settings (Alex, Dec 13, final).
3. Video tile: C (Alex, Dec 13, final): keep today's tile structure (badge, footer rows). DP-9 reduced to trimming; glass becomes an opaque token fill (see DP-5).
4. Tile hover: A (Alex, Dec 13): brighten 4% plus title underline, no lift or zoom.
5. List entrance: C (Alex, Dec 13)
6. Route and content change: B (Alex, Dec 13, final). Per-card stagger for lists: short (about 30 ms per card, capped), skipped under reduced motion.
7. Overlays: A (Alex, Dec 13): HeroUI defaults
8. Lightbox open: A (Alex, Dec 13): shared-element zoom from the tile
9a. Nav indicator movement: A (Alex, Dec 13)
9b. Nav pill shape: A (Alex, Dec 13)
9c. Theme switch placement: A (Alex, Dec 13, final): account menu.
10. Skeleton: A (Alex, Dec 13): pulse
11. Picture grid: A masonry (Alex, Dec 13, final). On filter change re-layout with a quick fade, no position animation.
12. Accents: keep all (Alex, Dec 13, final). Default stays neutral; violet must never be the default.
13. Home glow: A (Alex, Dec 13): none (home is restructured anyway)

Not on the lab (separate answers):
- List header order (title first or filter first): title first (default) — Alex: _
- Home page (T10) questions: still open.
