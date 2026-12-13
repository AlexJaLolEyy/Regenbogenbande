# Regenbogenbande: product context

For design tools and agents (impeccable reads this file as `PRODUCT.md` at the repo root; `/impeccable init` should only fill gaps, not rewrite it). Visual rules live in `DESIGN.md` next to it.

## Platform
web (Next.js 16 app router, React 19, HeroUI v3.2.9, Tailwind 4, motion 15). Responsive: phone 390, tablet 834, desktop 1440. Light and dark theme, user-selectable accent colour.

## What it is
The private media archive of one friend group ("Regenbogenbande", German for "rainbow gang"; probably renamed "Afterglow"). It keeps the group's shared moments: video clips (games, trips, nights out), pictures, and quotes (things people said, shown as chat bubbles). Members upload, rate (1-5 stars), comment and mark who was in a moment. An owner curates which items are public.

## Who uses it
- **Members** (about 4-10 friends, desktop and phone): browse what is new, rewatch favourites, upload a clip right after a session, rate and comment. Visits are short and frequent; they know every face in the content.
- **Guests** (friends of friends, people the group shares a link with): see the public slice, mostly via a shared link to one clip or picture, sometimes the home page. They do not know the app.
- **Owner/admins** (1-2 people): manage users and invites, categories, publishing, look at statistics.

## Jobs, in order of importance
1. Find and play/view a specific moment fast (search, filter by category/person/date, sort by newest or rating).
2. See what is new since my last visit ("Unseen only", new dots).
3. Relive old moments by chance ("On this day", random/top rated).
4. Upload a clip/picture/quote with the right people and category in under a minute.
5. Rate and comment.
6. (Admin) keep the archive tidy and decide what is public.

## Brand personality
A well-made library with an in-joke. Structure is calm, precise and grown-up, like a good photo or film archive app; the warmth comes from the content itself (faces, places, chat bubbles), the rainbow logo, and casual copy in empty states and on the home page. The interface steps back so the media is the colour.
Three words: **quiet, exact, warm**. Warm content, neutral chrome: the sidebar, frame, forms and admin stay neutral; media, quotes, home, "On this day", empty states and copy carry the warmth.

## Aesthetic direction
- Neutral near-black dark theme (no blue cast), barely warm off-white light theme with cool "ice" grey fills (not beige).
- One user-chosen accent, used sparingly. Content provides the colour.
- Moderate radii (8 controls, 12 cards, 16 modals), 4 px grid, Geist Sans, weights 400-600.
- Flat surfaces separated by subtle tone steps; shadows only on floating layers; glass only over media.
- Motion is purposeful and smooth: short, transform/opacity only, no loops, respects reduced motion.

## References (direction, not copies)
Positive: Apple Photos and TV app (media first, chrome recedes), Linear and Vercel dashboard (calm neutral surfaces, precise type, restrained accent), Are.na (quiet archive feel).
Glow: neutral or sampled from the featured media, only on home and login; never colourful aurora.
Anti-references: generic SaaS landing pages, AI-generated dashboards (glows, aurora backgrounds, gradient text, glass on everything, emoji/sparkle UI, stat-tile heroes), Pinterest-style clutter of badges on images.

## Constraints
- HeroUI v3 is the component library; theme via CSS variables and BEM overrides, no v2 shims.
- Accessibility: WCAG 2.2 AA.
- Performance: list pages mobile LCP < 2.5 s; no animation may delay the LCP element.
- Private archive: most content is members-only; only public items may be indexed.
- Copy language: English UI (decided); content, categories and quotes are mostly German, written by members.
- Name: likely renamed to "Afterglow" (memories that still glow a little when you revisit them), new icon to come; no rainbow motifs in the UI meanwhile.

## Current state (Dec 2026)
Working app after a HeroUI v2 → v3 migration. Known design debts: beige light theme, nested containers on list pages (frame → panel → card), several badges on thumbnails, radii larger than intended (16/20 px), sub-12 px text, generic landing-style home page, glass utilities on plain surfaces. See `plans/design-pass.md` in the project files.
