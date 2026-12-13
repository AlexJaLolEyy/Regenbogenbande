# Regenbogenbande design system

Status: **in force, 2026-12-13**. Built from Alex's full guidelines. Where a value is marked **(lab)**, the picks Alex made on the lab page (`/lab`) are recorded in `DECISIONS.md` and win over the default here.
This file replaces the earlier "Project Lava" design notes. `PRODUCT.md` has the product context, `DECISIONS.md` the final picks.

---

## 1. What this app is (read first)

Regenbogenbande is the **private archive of one friend group**: clips from games and trips, photos, and the things people said in Discord calls. A handful of members upload and rate; guests see a curated public slice.

So the product is a **media library, not a SaaS dashboard**. The content (thumbnails, photos, chat bubbles) is the colour and the personality; the interface around it stays quiet, neutral and exact, like a good photo app or a film archive. Admin, analytics and settings are secondary tools and look like calm utility screens.

Personality in one line: **a well-made library with an in-joke**. Precise and grown-up in structure, warm and casual in copy and small moments (empty states, "on this day", the rainbow logo).

**Warm content, neutral chrome** (Alex, Dec 12): the topic is memories, fun and shared history, so the app should feel a little warm, but professionalism wins in the frame. Rule of thumb:
- Neutral: sidebar, frame, filter bar, tables, forms, admin, settings, analytics.
- Warm: the media itself, quote bubbles, home page, "On this day", empty states and copy, the rainbow logo, light theme's barely warm white.
- Warmth comes from content, words and small moments, never from tinting the chrome beige or adding decoration.

Keywords: clean, modern, premium, minimal, intuitive, quiet around loud content.

### The AI look we avoid (concrete, check every PR)
- Glows, aurora/blob backdrops, gradient text, gradient buttons, gradient borders.
- Glass (blur + translucency) on surfaces that sit on a plain background.
- "Hero + Beta pill + big title + tagline + two buttons + four stat tiles" landing layout.
- Everything centred, everything at the largest radius, everything in its own bordered card.
- Several accent colours at once; saturated colours on chrome; sparkle icons; emoji as UI.
- Upbeat filler copy ("Unleash your memories ✨"); numbers that show 0 to look busy.
- Scale-up hovers, bouncing, motion that loops behind content.

---

## 2. Colour

### 2.1 Rules
- Neutral chrome. Colour comes from media, the single accent, and status colours.
- Dark: **neutral** near-black (R = G = B, no blue cast). Light: **calm, barely warm white**, not beige; cool "ice" greys for secondary fills.
- Depth comes from **surface steps first**, a 1 px border second, a shadow only for things that float (menus, modals, toasts).
- Light is designed on its own, not inverted from dark: in light mode cards are the lightest layer; in dark mode raised layers get lighter.
- Never a raw hex in a component. Components use the semantic tokens below (Tailwind `bg-surface`, `text-muted-foreground`, ...).

### 2.2 Surface ladder (lab: palette B, preferred; Alex Dec 13)
No pure `#FFFFFF` or `#000000` surfaces: the lightest layer is an off-white, the darkest a dark grey.
| Token | Use | Light | Dark |
|---|---|---|---|
| `--shell` | area behind the app frame and sidebar | `#F2F0ED` | `#0D0D0D` |
| `--background` | page / app frame | `#F7F6F3` | `#121212` |
| `--surface` | flat content areas, filter bar, list area | `#FAF9F7` | `#171717` |
| `--card` | media tiles, panels | `#FDFCFA` | `#1C1C1C` |
| `--elevated` (= `--overlay`) | popovers, menus, modals, toasts | `#FDFCFA` | `#232323` |
| `--default` | neutral fill: inputs, secondary buttons, hover rows, chips | `#F0EFEC` | `#262626` |
| `--default-hover` | hover on default fills | `#E7E5E0` | `#2E2E2E` |
| `--border` | hairlines, card edges | `#E6E4E0` | `#2E2E2E` |
| `--border-strong` | input edge, table header rule | `#D6D3CD` | `#3D3D3D` |
| `--divider` | in-list separators | `#EEECE8` | `#222222` |

Light alternatives, selectable in Settings as `data-surface` (device-local): **cool** (lab C, ice) and **stone** (lab D, darker, easiest on the eyes). Default is B ("warm"). Dark has a single palette (B).
Text-on-colour uses `#FDFCFA` (light) or `#121212` (dark), never pure white or black.

### 2.3 Text
| Token | Use | Light | Dark | Contrast (on background) |
|---|---|---|---|---|
| `--foreground` | primary text, icons in active state | `#18181A` | `#EDEDED` | 16.7 / 16.4 |
| `--muted-foreground` | secondary text, metadata, inactive nav | `#5C5C5F` | `#A1A1A1` | 6.3 / 7.4 |
| `--faint` | placeholders, tertiary meta, disabled labels | `#6B6B6E` | `#8B8B8B` | 5.0 / 5.6 |

All three pass 4.5:1 on every surface and on `--default` in both themes (faint drops to ~4.2 on `--default-hover`, so no faint text on hover fills). This settles FIX-PLAN D2: faint stays as its own step but now passes.
Disabled controls: 50% opacity of the whole control, never a colour change alone.

### 2.4 Accent (Alex, Dec 12: keep the choice of colours if they hold up)
- One accent at a time, chosen by the user in Settings (`data-accent`). Default is **neutral** (graphite in light, near-white in dark): the app must look finished with no colour at all.
- Set: neutral, ocean, forest, teal, wine, pink, violet, kept because Alex likes the choice, **on the condition that each passes contrast**. Checked against the new backgrounds; light values adjusted so white text on a primary button is ≥ 4.5:1 and the accent as text/focus ring on `--background` is ≥ 4.5:1 (≥ 3:1 is the floor for rings):

| Accent | Light (white text on it) | Dark (dark text on it) |
|---|---|---|
| ocean | `#3470AE` (5.2) | `#5B9BDB` (6.5) |
| forest | `#3A7455` (5.5) | `#54A07A` (6.1) |
| teal | `#267A7A` (5.1, was `#2A8383` 4.5) | `#44AFAF` (7.3) |
| wine | `#913644` (7.5) | `#C25A69` (4.5) |
| pink | `#A44E6C` (5.4, was `#B8607F` 4.2) | `#DB86A6` (7.3) |
| violet | `#6E5EBA` (5.3) | `#978ADB` (6.4) |

- **Dark mode: text on an accent fill is `#0F0F10`, not white.** Today `--accent-foreground: #FFFFFF` for all accents fails in dark (2.6 to 4.2:1). DP-4 fixes it.
- If an accent still looks wrong on the lab page (lab section 12), it is dropped, not tuned per component.
- Accent is allowed on: primary button, focus ring, selected tab/segment indicator, links in body text, "new" dots, chart series 1, text selection. Nowhere else. Budget: under 5% of the screen.
- Accents never drive glows or backgrounds (see 2.8).

### 2.5 Status
| Token | Light | Dark |
|---|---|---|
| `--success` | `#3F7D5B` | `#4E9A73` |
| `--warning` | `#946520` | `#D09A4C` |
| `--danger` | `#B4433E` | `#D0625C` |
| `--info` | `#3A6EA5` | `#6A9BD1` |
| `--gold` (ratings) | `#A87814` | `#E0A93B` |
Text-safe: danger 5.2/5.1, info 5.0/6.6, warning 4.8 (light) on background. Gold is for the star icon plus a number in `--foreground`/`--muted-foreground` (icon needs 3:1: 3.7 light). Soft backgrounds use `color-mix(in srgb, var(--danger) 12%, transparent)`. Status is never colour-only: always an icon or a word too.

### 2.6 Media-specific colours
- Video stage and lightbox: pure `#000` (both themes). Player controls white.
- Scrim on thumbnails (text over images): `linear-gradient(to top, rgb(0 0 0 / .64), transparent 60%)`. This is the only gradient in the UI.
- Thumbnail placeholder (no image yet): `--default` with a centred 20 px lucide icon in `--faint`.

### 2.7 Glass
Allowed only where content sits over media: player controls, lightbox toolbar, the single overlay badge on a tile. `bg-black/55 backdrop-blur-md`, white text. Nowhere on plain backgrounds (sidebar, cards, filter bar, modals). The `glass-card`/`glass-panel` utilities go away (DP-5).

### 2.8 Glow and ambient light (Alex, Dec 12: neutral, not colourful)
- No glow or aurora in the app chrome (sidebar, frame, lists, forms, admin). The current `AccentAura` behind the frame goes (DP-7).
- Allowed in two places only: the home hero and the login page. There, one soft light, static or drifting over ≥ 20 s, low contrast (≤ 8% luminance difference to the background), **neutral or taken from the featured media's own colours** (never from the accent, never blue/purple/pink presets). Off under reduced motion.
- This fits the likely new name "Afterglow" (see 11): the glow belongs to the memory being shown, not to the interface.

---

## 3. Typography

Font: **Geist Sans** (UI), **Geist Mono** only for codes/IDs. `font-feature-settings: "tnum"` (Tailwind `tabular-nums`) for every number that can change: counts, ratings, durations, dates, table cells, stat tiles.

| Token / Tailwind | Size / line | Weight | Tracking | Use |
|---|---|---|---|---|
| `text-caption` | 12 / 16 | 500 | 0 | badges, overlines, tiny meta (minimum size in the app) |
| `text-meta` | 13 / 18 | 400 | 0 | card metadata, table secondary, helper text |
| `text-body` (base) | 14 / 20 | 400 | 0 | default UI text, nav, inputs, buttons |
| `text-body-lg` | 16 / 24 | 400 | 0 | descriptions, comments, quote bubbles, long text |
| `text-title-sm` | 15 / 20 | 500 | -0.005em | card titles |
| `text-title` | 18 / 24 | 600 | -0.01em | section headings (h2), modal titles |
| `text-h1` | 24 / 32 | 600 | -0.015em | page titles (h1) |
| `text-display` | 36 / 40 (mobile 28 / 34) | 600 | -0.02em | home only, max one per page |

- Weights: 400, 500, 600 only. No 700+ (today `h1`/`h2` base styles are `font-bold`; DP-6 fixes).
- Nothing below 12 px (today 33 uses of `text-[9px|10px|11px]`). Uppercase only for the caption overline, with `tracking-wide`.
- Reading width: long text max `65ch`.
- Mobile: same scale, except `text-display`; inputs stay 16 px on mobile to avoid iOS zoom (`text-base md:text-sm`).

---

## 4. Spacing, sizing, layout

- 4 px grid. Allowed steps: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- Page padding: 16 (mobile), 24 (md+). Section gap: 32 (between page sections), 16 (between a heading and its content).
- Grid gap for media: 16 (mobile 12). Card inner padding: 12 (tiles), 16 (panels), 24 (modals).
- Control heights: 36 desktop / 40 touch (`min-h-10 md:min-h-9`, already set for fields); small 28 (icon buttons in toolbars, chips); large 44 (primary CTA on mobile, upload submit).
- Touch targets ≥ 40×40 on mobile, ≥ 24×24 with spacing on desktop (WCAG 2.5.8).
- Content width: lists use the full frame; detail pages center at `max-w-6xl` (1152); forms/settings at `max-w-3xl` (768); text at `65ch`.
- Breakpoints: Tailwind defaults. Designed and checked at **390** (phone), **834** (tablet portrait), **1440** (desktop).

### Container depth (the most visible issue today)
At most **two visible container levels** inside the app frame. Today a video tile sits in: frame → list panel (bordered card) → tile (bordered glass card), and the filter bar is another bordered card. New rule:
- Frame (rounded, desktop only) → content directly on `--background`.
- Filter bar: flat row, no panel. List area: no border, no panel; the scroll area is the frame itself.
- Tiles are the only cards on list pages. Panels (detail info, settings groups, admin tables) are cards; nothing inside a panel is a card again (use dividers or `--default` fills).

---

## 5. Shape and elevation

| Token | Value | Use |
|---|---|---|
| `rounded-sm` | 6 px | badges, kbd, small chips, checkbox |
| `rounded-md` | 8 px | buttons, inputs, selects, tabs, nav items, menu items |
| `rounded-lg` | 12 px | tiles, cards, panels, popovers, toasts, video player |
| `rounded-xl` | 16 px | modals, sheets, the app frame |
| `rounded-full` | pill | avatars, segmented indicator, status dots only |
(lab: radius set A = 6/8/12/16; B = 4/6/10/14 tighter.)
Today `--radius: .75rem` plus the `@theme inline` offsets make `rounded-xl` 16 px and `rounded-2xl` 20 px, so buttons are 16 and cards 20. DP-4 pins the Tailwind radius names to the table so the names mean the values above.

Shadows (two only):
- `--shadow-overlay`: light `0 8px 24px -8px rgb(0 0 0 / .16), 0 0 0 1px rgb(0 0 0 / .04)`; dark `0 8px 24px -8px rgb(0 0 0 / .6), 0 0 0 1px rgb(255 255 255 / .06)`. Menus, popovers, modals, toasts.
- `--shadow-frame`: light `0 1px 2px rgb(0 0 0 / .04)`; dark none. The desktop app frame.
Cards at rest have no shadow. Borders: cards use either a border (light) or a surface step (dark), not both plus a shadow.

z-index scale: base 0, sticky 10, sidebar 20, header 30, popover 40, modal 50, toast 60, skip link 70.

---

## 6. Navigation (Alex, Dec 12: keep the current direction)

Keep today's structure: the sidebar sits on the shell and **wraps the app**; the content is an inset, rounded frame next to it (reference: Alex's rebuilt Instagram idea, `design/references/sidebar-reference.png`). Few items: Browse has 4-5, Manage 3-4, then Settings and the account.
- Groups: **Browse** (Overview, Videos, Pictures, Quotes, Statistics) and **Manage** (Categories, Users, Publishing; role-filtered). **Settings** sits alone at the bottom, above the account block, like the reference. Group labels `text-caption`, `--faint`, sentence case, 16 px above, 4 px below.
- Sidebar surface = `--shell`, flat, no border, no translucency, no gradient. The step from shell to frame (plus the frame's hairline) is what separates them, in both themes. (This replaces FIX-PLAN D5's "border on the sidebar" idea.)
- Items: 36 px tall, 18 px lucide icons at stroke 1.75, 12 px gap, `text-body`, `--muted-foreground`; hover: text to `--foreground` + `--default` at 50%.
- Active item: a **raised pill**: `--card` fill (white in light, `#202021`-ish lifted surface in dark), `rounded-md` (lab: `rounded-full` like the reference), `--foreground` text, weight 500, a hairline shadow `0 1px 2px rgb(0 0 0 / .06)` in light only. The pill moves between items (lab: spring slide / instant / fade).
- Optional right-side meta on an item: a count badge (`text-caption`, `--default` fill, `rounded-full`, tabular) for unseen items, or a shortcut hint in `--faint`. Only real information, never decoration.
- Theme switch: in the user menu (today). Lab option: a small sun/moon icon button in the sidebar footer next to the account block. Default: keep it in the user menu.
- Collapsed rail (72 px): icons centred, group labels become a 1 px divider, tooltips on the right after 300 ms, `[` toggles.
- Mobile: 48 px top bar with logo and menu button; the sidebar opens as a drawer from the left (`base` duration), same items and pill.
- Home and login have no sidebar; their header is a 56 px bar with logo left, sign in / avatar right.

---

## 7. Media presentation (the core)

### 7.1 Video tile
- 16:9 thumbnail, `object-cover`, `rounded-lg` on the image itself; no card border around image + text (the tile is image + text block on the page, no box). (lab: "boxed" vs "open" tile; default open.)
- On the image: at most **one** overlay element bottom-right: duration (`0:42`) in a glass badge, `text-caption`, tabular. Category and "New" leave the image.
- Below: title (`text-title-sm`, 1 line, truncate, full title in `title` attr), then one meta line in `text-meta` `--muted-foreground`: `Uploader · 3 days ago · 1,204 views · ★ 4.2`. "New" = 6 px accent dot before the title plus `sr-only` "New".
- Category is a filter, not decoration: show it in the detail page and the filter bar, not on tiles.
- Hover (desktop, pointer: fine): thumbnail brightens slightly and title underlines; (lab) optional muted preview of the clip after 600 ms hover, never on touch, off with reduced motion or `Save-Data`.
- Focus: 2 px accent outline, 2 px offset, on the whole tile link.

### 7.2 Picture tile (masonry)
- Image only, real aspect ratio (clamp 0.5..2.0), `rounded-lg`, no footer strip.
- Title + rating appear on hover in the bottom scrim (desktop); on touch the title shows under the image in `text-meta`. (Final behaviour settles FIX-PLAN T7 part B; lab shows both.)
- Fill the column width; upscaling allowed up to 1.5×, beyond that centre on `--default`.
- Click opens the lightbox (not the detail page); the lightbox has a "Details" action.

### 7.3 Quote card
The chat-bubble quote is the app's most personal element; keep it.
- Card = `--card`, `rounded-lg`, 16 px padding, border in light only.
- Bubbles: `--default` fill, `rounded-lg` with a 4 px corner on the speaker side, `text-body-lg`, speaker name `text-caption` `--muted-foreground` above. Context lines ("im Discord-Call") as centred `text-meta` italic, no pill.
- Footer: one meta row, `Uploader · date · ★ 4.0`, no "Uploaded by" label, no second avatar.
- "New": accent dot in the footer, not a black pill.

### 7.4 Lightbox (pictures)
- Backdrop `#000` at 94%; image `object-contain` within 100dvh − 112 px; no rounded corners on the image.
- Toolbar top: counter `3 / 60` left (tabular), actions right (details, download if allowed, close); 40 px ghost icon buttons, white.
- Prev/next: 48 px buttons centred vertically at the edges (desktop); swipe on touch; arrow keys; Esc closes; focus trapped and returned to the tile.
- Open/close motion from the lab (shared-element zoom from the tile vs fade + scale .98).

### 7.5 Video detail
- Black stage, player `rounded-lg`, max height `calc(100dvh - 200px)` so title and actions stay visible on 1440×900.
- Below: title (`text-h1` at md+, `text-title` on mobile), meta row, actions (rate, share, edit) as secondary buttons, then description, participants, comments. Natural document scroll.

### 7.6 Loading and empty states
- Skeletons are the tile shapes: 16:9 block + two text lines for videos; varying-height blocks for pictures (use stored ratios when known); bubble shapes for quotes. Same grid, same gaps, so nothing jumps. Static `--default` fill with a slow opacity pulse (lab: pulse vs shimmer vs static).
- Empty states: one line in the group's voice + one action. E.g. "No clips here yet. Be the first one." with Upload. Never an illustration pack.
- Errors: say what failed and what to do, keep the layout, offer Retry.

---

## 8. Components (HeroUI v3)

- Use HeroUI v3 (3.2.9) components with their v3 anatomy and props (`onPress`, `isPending`, compound parts). Read `node_modules/@heroui/react/docs/components/<name>.md` before changing one. No v2-style prop shims.
- Theme through CSS variables in `@layer theme` and BEM overrides in `@layer components` in `globals.css`, as the HeroUI theming guide says. Do not restyle components per call site except layout (`className` for width/margins).
- Buttons: `primary` (accent fill) one per view; `secondary` (`--default` fill) for the rest; `ghost` for toolbars and icon buttons; `danger` only in confirm dialogs. Link-buttons use `buttonVariants` on `next/link`.
- Every interactive element has hover, `focus-visible` (2 px accent outline, 2 px offset), pressed, disabled (50% opacity, `cursor-not-allowed`), and pending (spinner replaces the icon, label stays, width does not change) states.
- Tabs/segmented: labels on one line, list scrolls horizontally when too long (FIX-PLAN T3).
- Icons: lucide, stroke 1.75, sizes 16 (inline, buttons), 18 (nav), 20 (toolbars). Icon-only buttons need `aria-label` and a tooltip.
- Forms: label above field (`text-meta` 500), helper/error below (`text-meta`), 16 px between fields, labels and fields on one baseline grid in multi-column rows.
- Data viz (analytics): chart series from `--chart-1..5`; gridlines `--divider`; numbers tabular; no 3D, no gradients in charts.

---

## 9. Motion

Principle: motion explains change (where something came from, what is selected, that something happened). It never decorates or loops behind content. Animate `transform` and `opacity` only.

Tokens (CSS vars in `globals.css` and `src/lib/motion.ts`; lab confirms):
| Token | ms | Use |
|---|---|---|
| `--dur-instant` | 100 | press feedback, colour changes on hover |
| `--dur-fast` | 150 | hover, tooltips, small fades, checkbox |
| `--dur-base` | 200 | dropdowns, popovers, tab indicator, toasts in, drawer |
| `--dur-slow` | 280 | modals, lightbox, sheets |
| `--dur-page` | 220 | route content fade |
| Easing | value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | entering, hover in (today's `EASE`) |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | exiting (exits are ~75% of enter duration) |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | things moving on screen (indicator, drawer) |
| spring | `{ type: "spring", stiffness: 420, damping: 36 }` | shared-layout indicators, lightbox zoom |

Patterns (defaults; each has 3-4 options on the lab page):
- Hover on tiles: brighten image 4%, no lift, no scale. Buttons: colour only.
- Press: `scale(.98)` on buttons, 100 ms.
- List entrance: on first load only, first 8 items, `y: 6 → 0` + opacity, 30 ms stagger, 200 ms; none on paging/filtering (content swaps with a 120 ms fade). Never starts at opacity 0 for the first row on mobile (LCP, FIX-PLAN T15).
- Route change: content area fades 0.6 → 1 over 220 ms (or View Transitions crossfade, lab).
- Overlays: popover/menu `opacity + scale .97 → 1` from the trigger origin, 200 ms; modal `opacity + y 8 → 0`, 280 ms; backdrop opacity only.
- Skeleton → content: crossfade 150 ms, same box.
- Reduced motion: `<MotionConfig reducedMotion="user">` app-wide plus `@media (prefers-reduced-motion: reduce)` setting all `--dur-*` to 0 ms except opacity fades (keep ≤ 100 ms). No marquees or autoplaying previews.

---

## 10. Scrolling architecture

Kept from Alex's guidelines, matches `PageShell` variants:
- **App views** (video/picture/quote lists, admin tables): desktop viewport-fixed frame; filter bar and title row stay; only the list area scrolls; pagination pinned at the bottom of the frame. `PageShell variant="default"`.
- **Content pages** (detail, upload, settings, analytics, home, login): natural document scroll inside the frame. `PageShell variant="scroll"`.
- Mobile: always natural document scroll (no fixed frames below `md`).
- One scroll container per axis per view; `overscroll-contain` on inner scroll areas; scrollbar = `custom-scrollbar` 6 px thumb `--foreground` at 15%.

---

## 11. Copy and language

- Short, plain, friendly; second person; no exclamation marks in UI chrome; humour allowed in empty states and the home page only.
- Sentence case everywhere (buttons, headings, nav).
- Numbers and dates through one formatter with one locale (FIX-PLAN T12 step 7).
- Language: **English UI** (Alex, Dec 12). Content, categories and quotes stay in whatever language people write them (mostly German). Locale for numbers and dates: `en-US` constant (FIX T12 step 7); `<html lang="en">`, Open Graph `en_US`.

### Brand and name (pending)
The app will probably be renamed **"Afterglow"** (memories from the past that still glow a little when you look at them) with a new icon. Until then:
- No rainbow motifs beyond the current logo: no rainbow lines, no rainbow category colours, no multicolour gradients. The rainbow leaves with the name.
- Keep the name in one place (`src/lib/site.ts` or the existing metadata) so the rename is a one-line change plus the logo file.
- Afterglow direction for the home hero (FIX T10 brief): one featured memory, large, with a soft glow sampled from its own image colours fading into the neutral background (2.8); the rest of the page stays calm and neutral. This is the one place the app may feel a bit cinematic.

---

## 12. Accessibility

WCAG 2.2 AA: text contrast 4.5:1 (3:1 at ≥ 18.66 px bold / 24 px), visible focus on everything, full keyboard use (lists: arrow keys page; lightbox: arrows/Esc), `<main>` landmark and ordered headings, labels on all controls, no colour-only meaning, 40 px touch targets on mobile, `prefers-reduced-motion` respected, `lang` set.

---

## 13. Definition of done for any UI change

1. Uses tokens only (no hex, no arbitrary px sizes outside the scales above; `rg "text-\[|rounded-\[|#[0-9a-fA-F]{3,6}" <changed files>` is empty except documented exceptions).
2. Screenshots light + dark at 390 / 834 / 1440 look right with seeded data, including empty and loading states.
3. axe: 0 serious/critical violations on the page.
4. All interaction states present; keyboard path works; reduced motion checked.
5. No layout shift between skeleton and content (CLS ≈ 0).
6. The AI-look list in section 1 is clean.
7. Final question: does it look like a carefully designed library app, or like a template? If it is the template, it is not done.
