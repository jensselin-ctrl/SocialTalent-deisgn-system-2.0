# Playbooks app — prototype

A prototype that consumes the **SocialTalent Design System 2.0** to demo the
AI Playbooks landing page. The design system is the source of truth for every
visual component — this app is just composition + data.

Built from Figma **Agent 2.0** (file `iHIiw4zalpOYMeT3ocuoZ8`), landing page
node `423:9305` ("Desktop - 32").

## Tech stack

- **React 19** + **TypeScript 5**, **Vite 5** dev server (port 5174 — 5173 is
  taken by `login-flow`).
- Lives inside the design-system repo at `prototypes/Playbooks app/`. Design
  system pulled in via path alias `@design-system` → `../../src` (see
  `vite.config.ts` + `tsconfig.json` paths). Edits in the design-system source
  hot-reload here automatically — same git checkout, same Vercel build.
- No router — the landing page is a single screen. Clicking a playbook card
  currently just `console.log`s (agents aren't wired up yet).

## Folder layout

```
src/
  main.tsx                    StrictMode root, mounts <App />; imports fonts + tokens css
  App.tsx                     View switch — landing (PlaybooksPage) ↔ editor (PlaybookEditorPage)
  PlaybooksPage.tsx           The landing page — sidebar rail + content column
  PlaybooksPage.module.css    Layout (content max-width 1090, 48px block gaps, responsive stack <900px)
  PlaybookEditorPage.tsx      The Job Post editor — opened by clicking any playbook card (except the interview kit)
  PlaybookEditorPage.module.css  Two-pane layout (445px config panel + fluid preview; shared by InterviewKitEditorPage)
  InterviewKitEditorPage.tsx  The Interview Kit editor — opened by the "Interview kit generator" card
  InterviewPlanDoc.tsx        The generated interview plan — Figma prose + ScoringRubric legends, word reveal
  CompanyGuidelinesModal.tsx  The "Preview of your company guidelines" popup (Send from Make It Yours)
  CompanyGuidelinesModal.module.css  Fade-in for the generating sequence (word reveal = DS WordReveal)
  LoginPage.tsx               Login ↔ forgot two-column page (ported from login-flow)
  LoginPage.module.css        Login layout + waterfall cascade (shared by CreatePasswordPage)
  CreatePasswordPage.tsx      Reset/create-password view (reuses LoginPage layout)
  LoadingPage.tsx             Renders the DS `PageLoader` between login and the app (2026-07-14 — was a hand-rolled centred lg LogoLoop)
  JobDescriptionDoc.tsx       The generated job post — full Figma prose, word/block reveal
  playbooks.data.ts           FEATURED + SECTIONS data (titles, descriptions, icons, `mine` flag)
  index.css                   Resets + base font/colour + ::view-transition rules
```

## Navigation

No router — `App.tsx` is a view state machine: `login → create-password →
loading → app`. The app boots at **login** (the experience ported from the
`login-flow` prototype). Submitting a valid email + any password, or Continue
with Google/Microsoft, → `loading`; "Forgot your password?" → `create-password`
→ `loading`. The `loading` view plays a `LogoLoop` for `LOADING_MS` (1800ms),
then transitions into the **app**. View changes route through
`document.startViewTransition` (sequential fade via the `::view-transition`
rules in `index.css`), with an instant fallback + `prefers-reduced-motion`
guard. **The `startViewTransition` call is guarded twice** (Safari has
stranded this flow in two distinct ways): a try/catch commits the view
directly if the API throws synchronously, and a **1s watchdog** commits it if
the transition swallowed the update callback (observed on the Vercel deploy
2026-07-08 — stuck on the LoadingPage after login). The watchdog uses a
functional set that only fires while the view is still the one the transition
started from, so it can never regress a newer view; when the transition
worked it's a no-op. The same guard is in the `login-flow` prototype. The
login heading is overridden to **"Welcome to Cara's AI
Playbooks"** (DS `LoginBlock` default is "Welcome to Cara").

**Login experience synced with `login-flow` (2026-10-08, per Jens).**
`LoginPage.tsx`, `CreatePasswordPage.tsx`, `LoginPage.module.css` and
`useCascadeLanded.ts` are copied from `prototypes/login-flow/src/` — the only
intended difference is the `title` override above. That brings in the
`LoginWelcomeImage` `effect="ripple"` water-ripple photo, the typewriter
headline gated on the Cascade landing (`typewriterStarted={landed}`), the
sticky full-height image column, the short-viewport (<700px) block
alignment and the centred stacked (<900px) block. **When login-flow changes,
re-copy these four files and re-apply the title** (`diff` the two `src/`
folders to confirm nothing else drifted).

Inside the app, `App.tsx` also holds a `useState<Playbook | null>`. Clicking a
card on the landing (`onOpenPlaybook`) sets it → an editor renders; the
editor's sidebar **home** item calls `onBack` → back to the landing. The
**Interview kit generator** card (id `interview-kit-generator`) opens
`InterviewKitEditorPage` (Figma `547:5224` "Desktop - 35", added 2026-07-08);
every other card opens `PlaybookEditorPage` — the Job-Post design (Figma
`411:3909`).

## Composition (which DS components build the page)

- **`Sidebar` + `SidebarItem` + `Initials`** — the 64px icon rail. Logo defaults
  to `st-icon`; nav = home / edit-pencil / email / data-sources / grid; footer =
  `ai-powered` + `my-settings` + the account avatar, `UserMenu.tsx` (shared by
  all three pages; replaced the name tooltip 2026-10-08, per Jens).
- **`UserMenu` (`UserMenu.tsx`) — account popover.** Hovering (or focusing +
  Enter/Space, or clicking) the "GF" `Initials` opens the DS `UserMenuCard`,
  portaled + `position: fixed` 8px right of the **sidebar rail** (not the
  avatar — so it never overlaps the rail edge) and bottom-aligned with the
  avatar. A 150ms close grace lets the pointer cross the gap; Escape closes.
  The avatar and the card's `UserTag` both derive from one `USER_NAME`
  ("Gavin Fogarty"), so the initials always match the card. Two sample orgs
  (single-select, local state), version `v2.1.10`, Sign out just closes.
- **Dark mode (`theme.ts`).** The card's Dark mode switch drives an app-wide
  store that writes `data-theme` on `<html>` (the DS `[data-theme="dark"]`
  token block does the rest) and persists to localStorage
  (`playbooks-theme`); first load follows the OS preference. Since this sets
  an explicit `data-theme`, the app no longer relies on the tokens'
  `prefers-color-scheme` fallback block. Verified 2026-10-08: hover opens at
  x=72 (rail 64 + 8), toggling flips the page to `#343432` with the card
  open, leave/Escape close, 0 console errors.
- **`SegmentedToggle`** — the All / My playbooks filter (top-right). Drives the
  `filter` state.
- **`PlaybookOption`** — `featured` variant for the "Featured" row
  (3 cards, `flex: 1`; since the 2026-07-02 gradient redesign each card gets a
  different gradient `scheme` — 1/2/3 left to right via `(col % 3) + 1`),
  `small` variant for the grouped Plan / Attract / Engage /
  Select / Close sections (3-up grids, `flex: 1`). "My playbooks" reuses `featured`
  in a flat wrapping grid (`.featuredGrid`, 3-up). The **Close** section
  (Figma `519:6646`, added 2026-07-02) holds Candidate evidence mapper
  (`audit-logs`), Rejection drafter (`xapi`), and Hiring decision documenter —
  the latter uses the `hiring-decision-documenter` icon, a new SVG added to the
  design system's `src/Icons/svg/` and registered via `npm run icons:generate`.
  "My playbooks" (Figma `456:12451`, resynced 2026-07-02) is a flat 3-up grid of
  **small** cards (was featured) — CSS grid (`.myGrid`), so the partial last row
  keeps full-row card widths. Card order follows the frame via the data items'
  `mineOrder` (Job post generator → Personalised outreach writer → Smart
  scheduler → Live interview coach).

The **editor page** (`PlaybookEditorPage`) composes: `Sidebar` (edit-pencil
selected); a **445px config panel** (white, right border) = `PreviewHeader`
(agent variant, "Job Post Playbook" + Saved status) + two hairline-divided
`AgentBlock`s:
- **Job Post Blocks** — open; a 4px-gap **drag-to-reorder** `ToggleOptionChat`
  list (Preferred qualifications off, rest on). Reorder is owned by
  the DS `ReorderableToggleList` (dependency-free), wiring the design-system handle
  via `dragHandleProps`. **Pointer drag is "commit on drop":** the array order
  is not mutated mid-drag (stable coordinate system → no oscillation/stick); the
  grabbed row lifts and follows the cursor freely up AND down in one drag, the
  other rows slide to open a gap at the live target, and the reorder commits on
  release. Move/up listeners bind to `window` for the drag's duration (not the
  handle), so tracking never depends on pointer capture staying on the small
  grip. Keyboard: Space/↑↓/Space/Escape with an `aria-live` announcer.
  **Editable titles + add field (Figma `605:2847`).** Each row is an `editable`
  `ToggleOptionChat` — the edit pen renames the block in place (`onLabelChange`
  updates the item's label). An "Add field" ghost `Button` (`iconOnly="add"`,
  right-aligned with 16px right padding, 20px below the list via the AgentBlock
  body gap) appends a new row with `defaultEditing` so it opens in the "start
  typing" state, and reveals a per-field guidelines `ChatInput` (`hideRecord`,
  "Add guidelines to ensure every job post meets your company's standards on
  this field…") 4px below the list. **Sending that input (Enter)** stores the
  typed text on the new field (`ToggleBlock.guidelines`), closes the add-chat,
  and fires `onOpenPreview` → the editor opens the `CompanyGuidelinesModal`,
  where the new field appears as its own section with the typed instruction as
  its copy. `ReorderableToggleList` owns the field list (order + toggle + label +
  guidelines + the add/adding state).
  **Only user-added blocks are removable (2026-07-07).** `addField` marks new
  rows `custom: true`; only those get `ToggleOptionChat`'s `onRemove` → the
  small X `RemoveButton` with the "Remove block" tooltip (DS `475:1131` remove
  variant). The six default playbook blocks can be toggled off but never
  removed (no X). `removeField` drops the row, closes the per-field guidelines
  `ChatInput` if that row was mid-add, and announces "<label> removed." via the
  existing `aria-live` status region; the parent `jobBlocks` mirror (job-post
  doc + guidelines modal) updates through the normal `onItemsChange` flow.
- **Make It Yours** — open; a `ChatInput` (prompt mode). Clicking **Add (+)**
  drops a `Company guidelines.docx` `FileUploadCard` that animates loading →
  ready (see Behaviour below). Clicking **Send** opens the company-guidelines
  preview popup (`CompanyGuidelinesModal`).

The **preview pane** uses `bg/subtle` (the `PreviewHeader` there is forced
transparent so the whole right side reads subtle) and holds a `PreviewHeader`
(preview variant: eye + title with the "Updated 15 min ago" `subtitle` stacked
under it — moved from right-side `meta` in the 2026-07-07 DS restructure — +
8-role "Select role" `Dropdown` + Deploy `Button`) over the
`JobDescriptionWindow`. At narrow widths the title column ellipses first (the
dropdown + CTA are fixed), so the header degrades gracefully below ~900px. Clicking **Deploy**
plays a short deploy sequence — a soft logo-animation overlay, then the
`PopupMessage` success toast (see Behaviour below).

The **Interview Kit editor** (`InterviewKitEditorPage`, Figma Agent 2.0
`547:5224` "Desktop - 35", added 2026-07-08) reuses the Job-Post editor's shell
(`PlaybookEditorPage.module.css`), sidebar, upload/guidelines-modal/deploy
flows, and differs in content:

- **Config panel**: "Interview kit Playbook" header (+ Saved) → **Interview
  types** `AgentBlock` (open) — a `ReorderableToggleList` of 7 rows (Screening
  round / Technical / Behavioural / Leadership / Culture Add (off) / Roleplay
  · Presentation / Case) with the same drag / rename / add-field flow →
  **Scoring rubric** `AgentBlock` (**closed** by default, per Figma) — the DS
  scoring-rubric composition (hug rubric-selector `Dropdown` 2–10, default 5,
  + one toggle-less editable `ToggleOptionChat` per score) → **Make It Yours**
  (open) with interview-kit placeholder copy.
- **Preview header**: "Preview of your output" + "Updated 15 min ago" +
  TWO dropdowns in the control slot — "Select role" (value dropdown, 194px)
  and "Change rounds" (`staticLabel` action dropdown, 194px, "1 round"…"6
  rounds", default 3) — + Deploy.
- **Preview**: the `JobDescriptionWindow` **Interview plan** variant — hug
  rounds `SegmentedToggle` in the `toolbar` slot, `contentWidth={672}`,
  `InterviewPlanDoc` prose (h3 + `data-goal` lines + questions, word-reveal
  via the DS `WordReveal`) with `ScoringRubric` legends
  under the two scored sections. Same phase machine as the job post (empty →
  thinking 4s → ready; panel edits regenerate with the 1.5s short pass).
- **Cross-links beyond the static frame**: the preview's rubric legends mirror
  the Scoring rubric panel — score names come from the (possibly renamed) row
  labels and the selector's count trims/grows the legend. **Picking a new
  count re-seeds every row from `RUBRIC_SCALE`** (per-size name ladders,
  2026-07-08): 0 is always "Non existing", the top score always "Excellent",
  and the steps between stretch to fill the scale (e.g. 10 → Poor / Weak /
  Below average / Fair / Average / Good / Very good / Great / Outstanding) —
  this replaces manual renames. Legend descriptions are keyed by score NAME —
  the canonical set carries the Figma copy (0's line grammar-fixed to
  "Candidate doesn’t have this criteria." per the designer, 2026-07-08), the
  stretched names got matching telegraphic lines — so every level shows a
  description; a renamed row keeps its level's description via a position
  fallback. Legend overflow rows (scales past 5)
  use `ScoringRubric`'s `overflowAlign={1}` — one leading blank column, so
  the second row starts under the "1" column (the DS/Figma default
  right-aligns). The legend is snapshot-frozen per generation like
  `docBlocks`. Note the Figma preview
  names every legend block "Absent" (placeholder) — the prototype derives real
  names from the panel instead. "Change rounds" (N) drives the rounds toggle
  to the first N of a fixed 6-name list whose first three match the Figma
  toggle exactly (Screening round / Behavioural interview / Leadership
  interview); switching the active round is instant and doesn't change the
  plan content (prototype — any role/round shows the same Engagement Manager
  plan). Deploy reuses the overlay → confetti → `PopupMessage` toast with
  interview-kit copy.
- Verified 2026-07-08: full flow in the preview (card → editor → role pick →
  generation → rubric/rounds cross-links → deploy), 0 console errors, axe
  0 WCAG A/AA violations, dark mode resolves with existing tokens.

## Behaviour beyond the static Figma frame

- **All / My playbooks filter.** Each playbook in `playbooks.data.ts` carries an
  optional `mine` flag. Selecting "My playbooks" filters both the featured row
  and every section to `mine` items; sections that end up empty are dropped
  entirely (e.g. "Select" has no owned agents, so it disappears). "All" shows
  everything. This is prototype data — the real app would scope by the signed-in
  user.

- **Landing intro cascade (`PlaybooksPage`).** Section labels + cards reveal
  with a staggered fade/slide + emerald→lime shimmer (the `reveal` / `labelShimmer`
  / `card`-sheen classes, ThinkingAgent-style). Two flags drive it: `headerAnimating`
  (title + toggle) plays **once on first load**; `contentAnimating` (labels + cards)
  **replays on every `filter` change**, so the "My playbooks" grid cascades in just
  like the home/All view (was previously static — no animation on toggle). Cards
  stagger by row/col via `--reveal-delay`; the My-playbooks flat grid derives
  row/col from a 3-up layout. Respects `prefers-reduced-motion`.

- **Editor preview generation.** Picking a role in the "Select role" `Dropdown`
  runs a phase machine: the `JobDescriptionWindow` **dissolves** out (320ms),
  shows the **`thinking`** state (LogoLoop) for **4s**, dissolves again, then
  shows the **`ready`** job post. The window's white surface is a persistent
  wrapper (`.cardSurface`); only the content layer (`.dissolve`) crossfades, so
  the background never disappears. The title mirrors the selected role; the body
  is the fixed Figma "Engagement Manager / Stripe" content (`404:2687`) so any
  role generates the same post (prototype).
- **Job-post reveal (`JobDescriptionDoc`).** The full prose (h3/h4/p/ul·li) is
  mounted at once and revealed by CSS only — each word (and each whole list item,
  so the bullet never precedes its text) fades in from the brand colour and
  settles to the text colour, the leading edge sweeping like ThinkingAgent's
  shimmer. Pure CSS `animation-delay` (8ms × index) — no per-tick React, so the
  ScrollArea never recomputes mid-reveal (a char-by-char JS version thrashed it
  to ~12 chars/sec). Respects `prefers-reduced-motion` (shows everything).
- **Job post mirrors the Job Post Blocks panel (2026-07-02).**
  `JobDescriptionDoc` takes a `blocks` prop: sections render **in panel
  order**, only blocks toggled **on** appear, and each section's `<h3>` is the
  block's live (possibly renamed) label. Body copy lives in
  `SECTION_CONTENT`, keyed by the block's **stable id** (the six default
  labels), so renames retitle a section without losing its content; custom
  added fields render their typed `guidelines` line (or a generic sentence).
  While a post is showing, any panel change (toggle / reorder / rename / add)
  re-runs the generation sequence with a **short thinking pass**
  (`BLOCKS_LOADING_MS` 1500ms vs 4000ms for role picks) — the doc renders a
  `docBlocks` snapshot frozen when each generation completes, so live edits
  never mutate the visible doc mid-dissolve. The initial mount echo from
  `ReorderableToggleList.onItemsChange` is skipped via a ref comparison in
  `onBlocksChange`.

- **Make It Yours file upload (`onAddFile` in `PlaybookEditorPage`).** Clicking
  Add (+) pushes a `Company guidelines.docx` attachment in `loading` state and
  animates `progress` 0→100 over ~2s, then flips it to `ready` (Figma 503:2385).
  The X removes it and cancels the timer. One upload at a time. **Progress is
  derived from elapsed TIME, not tick count** (2026-07-02) — browsers throttle
  background-tab intervals and a count-based ramp froze mid-upload; time-based
  ticks always land on the right value and complete even when throttled.

- **Company-guidelines preview popup (`CompanyGuidelinesModal.tsx`).** A `Modal`
  (Figma Agent 2.0 477:10555 → 478:7065) — `PreviewHeader` (eye + "Preview of
  your company guidelines" + Approve + close) over a scrollable
  `GeneratedSection` stack, `ChatInput` footer ("Feel free to suggest any
  changes…."). **Built 1:1 from the live Job Post Blocks** via the `blocks` prop
  (lifted out of `ReorderableToggleList` through its `onItemsChange` callback into
  the editor's `jobBlocks` state): same set, same order, same on/off. Content
  per section (precedence):
  - block **off** → muted-italic "This block is currently turned off."
  - block **on with typed guidelines** → the typed instruction text.
  - block **on + `documentContent`** (the fake Company guidelines.docx is
    attached — `hasGuidelinesDoc`, any upload state) → guidance "extracted"
    from the document: canned copy in `DOC_GUIDELINES`, keyed by the block's
    **stable id** so renamed blocks keep their guidance; custom fields get a
    generic line.
  - block **on, no guidelines, no doc** → muted-italic "No instruction has
    been given." (notes use `.mutedNote`).
  **`animateAll` (2026-07-02):** when Send follows the doc upload, EVERY
  active section writes out on open — one shared thinking pass (all sections
  show the ThinkingAgent generating label), then each section typewrites in
  order, back-to-back (one timer chain; `targets` = animated section indices,
  `step` walks them). The add-field flow still animates only the new section
  (`animateLabel`), and Edit reopens fully static. Both animations share the
  same phase machine.
  `SECTION_META` (keyed by normalised title) supplies only the title-cased
  heading + generating label for the six known blocks; custom/renamed blocks use
  their own label. Falls back to `DEFAULT_BLOCKS` if no `blocks` prop.
  **Only the newly-added section writes out.** The `animateLabel` prop names the
  one section to animate: its `ThinkingAgent` logo dissolves in (`.fadeIn`,
  `THINK_MS` 1200ms, "Generating rules for …"), then its title + guidelines type
  out word-by-word (`WORD_MS` 13ms CSS per-word reveal, mirroring
  `JobDescriptionDoc`); **every other section is already visible (static)**. Set
  from the add-field flow (`ReorderableToggleList.onOpenPreview(label)`); Make It
  Yours Send and Edit pass `null` → all static. Respects
  `prefers-reduced-motion`.
  **Approve** (`onApproveGuidelines`) closes the popup, flips Make It Yours to
  its **saved** state, and re-runs the job-description generation in the preview
  pane (defaults the role to the first option if none was picked).

- **Make It Yours saved state (Figma 503:2475).** Once approved, the
  `guidelinesSaved` flag swaps the `ChatInput` for the `AgentBlock` footer-only
  variant: a "● Customisation saved" status + ghost **Edit** (`ai-edit`) and
  **Remove** (`erase`) icon buttons. **Edit** reopens the guidelines popup;
  **Remove** (`onRemoveGuidelines`) clears the attachment, returns the block to
  its empty start state (the `ChatInput` prompt), and re-runs the preview
  generation so the job description loads again (now without the custom guides).

- **Deploy sequence (overlay → success toast).** Clicking **Deploy** in the
  preview header first shows a soft "working" overlay (`.deployOverlay`) — a
  mode-aware translucent veil of the page bg with a 2px blur, holding a centred
  `LogoLoop` (`size="lg"`, `role="status"`) — for `DEPLOY_MS` (2200ms) to
  simulate the deploy, then it swaps to the success toast. Driven by a `deploying`
  flag + a cleanup-able timer (`onDeploy`); re-clicking is ignored while in
  progress.
- **Deploy success toast (`PopupMessage`) + confetti.** After the overlay, the
  prototype shows the design-system `PopupMessage` card (Figma "Popup message"
  `590:2722`) — a success badge + "Success!" + message + close X — together with
  a `Confetti` burst (the DS `Confetti` component since 2026-07-14). The confetti is a dependency-free
  `<canvas>` overlay (`z-index` 1090 — BEHIND the toast (1100) so the card stays
  readable; click-through) that reads the brand-green palette from the design
  tokens at runtime (Emerald, Ocean, Forest, Leaf, Moss, Lime, Pistache, Pastel,
  Pear, Frost, Snow), fires one centre burst of rounded pieces with gravity +
  flutter for ~1.9s, then clears. Decorative (`aria-hidden`); skipped under
  `prefers-reduced-motion`. The toast is
  positioned as a fixed centred element (`.toast` in
  `PlaybookEditorPage.module.css`: slide-up + fade-in entrance, soft drop-shadow,
  `z-index` above the Modal scrim) and auto-dismisses it after 5s (the X closes
  it sooner). Message copy: "Your Job Post Playbook is now live. New job
  requisitions will automatically generate market-ready posts." Respects
  `prefers-reduced-motion` (no entrance animation).

## Notes / fidelity

- The Figma frame is a fixed 1440px canvas; this app is fluid — content column
  caps at 1090px and centres, rows use `flex: 1` cards with a 24px gap, and
  collapse to a single column under 900px.
- The page `<h1>` reads "SocialTalent AI Playbooks" (heading/h3 24px DemiBold),
  matching Figma. Section labels are `<h2>`s; the featured row's label is
  "Featured". Card copy was resynced from Figma on 2026-07-02 (Market insights
  agent, Intake call coach, Day-one sourcing kit, ATS auto-note + new
  descriptions).
- Icons are mapped to the closest DS glyph per card. Two were chosen to match the
  Figma *visual* rather than the layer name: Day-one sourcing assistant →
  `search` (magnifier), ATS note taker → `document`.
- Verified in the preview: renders with no console errors, the filter works, and
  axe-core reports 0 WCAG 2 A/AA violations.

## Commands

```bash
npm run dev       # vite dev server on port 5174
npm run build     # tsc --noEmit && vite build → dist/
npm run preview   # preview the production build
```
