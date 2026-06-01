# Prototype 1 — Login flow

A throwaway prototype that consumes the **SocialTalent Design System 2.0** to
demo the login flow end-to-end. The design system is the source of truth for
every visual component — this app is just composition + routing.

## Tech stack

- **React 19** + **TypeScript 5**, **Vite 5** dev server (port 5173)
- Lives inside the design-system repo at `prototypes/login-flow/`. Design
  system pulled in via path alias `@design-system` → `../../src` (see
  `vite.config.ts` + `tsconfig.json` paths). Edits in the design-system
  source hot-reload here automatically — same git checkout, same Vercel
  build.
- No router library — a single `useState<"login" | "loading">` in `App.tsx`
  picks which page to render. Intentional: prototype scope.

## Folder layout

```
src/
  main.tsx              StrictMode root, mounts <App />
  App.tsx               View switch — "login" → LoginPage, "loading" → LoadingPage
  LoginPage.tsx         Two-column layout: LoginBlock + LoginPageFooter | LoginWelcomeImage
  LoginPage.module.css  Page grid, fluid column-gap, <900px stack breakpoint
  LoadingPage.tsx       Centered LogoLoop placeholder for "post-login"
  LoadingPage.module.css
  index.css             Resets + base font/colour from design-system tokens
```

## Behaviour (where the prototype goes beyond raw component composition)

- **Login → loading transition.** Submitting a valid email + any password, OR
  clicking Continue with Google / Microsoft, swaps the view state to
  `"loading"`, which renders `LoadingPage` (a centered `LogoLoop` at size
  `"4xl"`, autoplay + loop). Invalid email keeps the user on the login page —
  the validation logic itself lives inside the design-system `LoginBlock`
  component (see its CLAUDE.md note).
- **Responsive column-gap.** The space between the login block and the
  welcome image is `max(136px, calc(100vw * 136 / 1440))`: locked to 136px at
  ≤1440px viewports, then scales linearly with viewport width above that
  (40% wider screen → 40% wider gap). Implemented in `LoginPage.module.css`.
- **<900px stack.** Below 900px the page collapses to a single column with
  the image on top. The `LoginWelcomeImage` component itself handles the
  headline size + position drop at that breakpoint — see its CLAUDE.md note.

## Animations

- **Login mount — waterfall cascade inside the LoginBlock.** Each leaf
  element falls from `translateY(-60px)` to `0` over 600ms with
  `cubic-bezier(0.22, 1, 0.36, 1)` (smooth ease-out, no overshoot). Stagger
  is 85ms between leaves, in DOM order:
  title → email → password → submit → forgot → eula → google → microsoft.
  Total cascade lands at ~1195ms. The selectors live in
  `LoginPage.module.css` and target `.blockSlot > * > …` paths — if the
  design system reorders `LoginBlock`'s internal markup, those delays need
  re-pairing.
- **Login mount — slower fades around the cascade.** `.footerSlot` fades in
  over 1300ms with a 200ms delay; `.rightColumn` (welcome image) fades over
  1400ms with no delay. Both finish slightly after the last leaf settles, so
  the eye reads "block falls, world fills in around it."
- **Login → loading — sequential fade via View Transitions API.** `App.tsx`
  routes the state change through `document.startViewTransition` wrapped
  around a `flushSync(setView)`. `index.css` overrides the default crossfade
  to be sequential:
  - `::view-transition-old(root)`: 400ms fade-out, `cubic-bezier(0.4, 0, 1, 1)`
  - `::view-transition-new(root)`: 500ms fade-in, `cubic-bezier(0, 0, 0.2, 1)`,
    with a 400ms delay so it waits for the old view to finish.
  The body background (`#ffffff`) shows through for the ~50ms handoff,
  which makes the transition read as a discrete handoff rather than a
  blended crossfade. Total transition ~900ms.
- **Fallbacks.** Browsers without `document.startViewTransition` (Firefox
  at time of writing) get an instant swap on submit. `prefers-reduced-motion:
  reduce` disables both the mount cascade and the View Transition; the page
  just appears in its final state.

## Commands

```bash
npm install     # once
npm run dev     # vite on http://localhost:5173
npm run build   # tsc --noEmit + vite build
```

The dev server is registered in `.claude/launch.json` as `prototype-1` so
Claude Code's preview tools can drive it with `preview_start`.
