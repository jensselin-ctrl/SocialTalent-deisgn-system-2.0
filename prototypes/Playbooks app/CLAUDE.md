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
selected); a 445px config panel = `PreviewHeader` (agent variant, "Job Post
Playbook" + Saved status) + three `AgentBlock`s — Model & Data Choice
(collapsed), Job Post Blocks (open → 4px-gap `ToggleOptionChat` list), Make It
Yours (open → `ChatInput`) — divided by hairlines; and a fluid preview pane =
`PreviewHeader` (preview variant: eye + title + "Select role" `Dropdown` +
"Updated 15 min ago" + Deploy `Button`) over a `JobDescriptionWindow`. The
window is `empty` ("Please select role to see preview") until a role is picked,
then `ready`.

## Behaviour beyond the static Figma frame

- **All / My playbooks filter.** Each playbook in `playbooks.data.ts` carries an
  optional `mine` flag. Selecting "My playbooks" filters both the featured row
  and every section to `mine` items; sections that end up empty are dropped
  entirely (e.g. "Select" has no owned agents, so it disappears). "All" shows
  everything. This is prototype data — the real app would scope by the signed-in
  user.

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
