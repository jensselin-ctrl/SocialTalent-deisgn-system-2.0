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
  PlaybookEditorPage.tsx      The editor — opened by clicking a playbook card
  PlaybookEditorPage.module.css  Two-pane layout (445px config panel + fluid preview)
  JobDescriptionDoc.tsx       The generated job post — full Figma prose, word/block reveal
  JobDescriptionDoc.module.css  Shimmer word-reveal animation
  playbooks.data.ts           FEATURED + SECTIONS data (titles, descriptions, icons, `mine` flag)
  index.css                   Resets + base font/colour from design-system tokens
```

## Navigation

No router — `App.tsx` holds a `useState<Playbook | null>`. Clicking a card on
the landing (`onOpenPlaybook`) sets it → `PlaybookEditorPage` renders; the
editor's sidebar **home** item calls `onBack` → back to the landing. The
editor is the Job-Post design (Figma `411:3909`) and currently opens for any
card (it's the only detailed page in the design).

## Composition (which DS components build the page)

- **`Sidebar` + `SidebarItem` + `Initials`** — the 64px icon rail. Logo defaults
  to `st-icon`; nav = home / edit-pencil / email / data-sources / grid; footer =
  `ai-powered` + `my-settings` + a "GF" `Initials` avatar (wrapped in a right
  `TooltipTrigger`, mirroring the Sidebar story).
- **`SegmentedToggle`** — the All / My playbooks filter (top-right). Drives the
  `filter` state.
- **`PlaybookOption`** — `featured` variant for the "Most popular agents" row
  (3 cards, `flex: 1`), `small` variant for the grouped Plan / Attract / Engage /
  Select sections (3-up grids, `flex: 1`). "My playbooks" reuses `featured` in a
  flat wrapping grid (`.featuredGrid`, 3-up).

The **editor page** (`PlaybookEditorPage`) composes: `Sidebar` (edit-pencil
selected); a **445px config panel** (white, right border) = `PreviewHeader`
(agent variant, "Job Post Playbook" + Saved status) + three hairline-divided
`AgentBlock`s:
- **Model & Data Choice** — collapsed by default; opening it reveals the
  `SearchBar` ("Search for models") + a grouped model `OptionList` (SocialTalent
  OpenAI/Anthropic + Connect-your-own).
- **Job Post Blocks** — open; a 4px-gap `ToggleOptionChat` list (Preferred
  qualifications off, rest on).
- **Make It Yours** — open; a `ChatInput` (prompt mode).

The **preview pane** uses `bg/subtle` (the `PreviewHeader` there is forced
transparent so the whole right side reads subtle) and holds a `PreviewHeader`
(preview variant: eye + title + 8-role "Select role" `Dropdown` + "Updated 15
min ago" + Deploy `Button`) over the `JobDescriptionWindow`.

## Behaviour beyond the static Figma frame

- **All / My playbooks filter.** Each playbook in `playbooks.data.ts` carries an
  optional `mine` flag. Selecting "My playbooks" filters both the featured row
  and every section to `mine` items; sections that end up empty are dropped
  entirely (e.g. "Select" has no owned agents, so it disappears). "All" shows
  everything. This is prototype data — the real app would scope by the signed-in
  user.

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

## Notes / fidelity

- The Figma frame is a fixed 1440px canvas; this app is fluid — content column
  caps at 1090px and centres, rows use `flex: 1` cards with a 24px gap, and
  collapse to a single column under 900px.
- Figma's title is "SocialTalent AI Playbooks" (rendered as the page `<h1>`,
  heading/h3 24px DemiBold). Section labels are `<h2>` at label/sm (12/16 Medium,
  `text/secondary`). Note Figma's label typo "Most populare agents" is corrected
  to "Most popular agents" here.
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
