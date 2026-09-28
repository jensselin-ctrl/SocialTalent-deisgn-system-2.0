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
  main.tsx                  StrictMode root, mounts <App />
  App.tsx                   View switch — "login" / "create-password" / "loading"
  LoginPage.tsx             Two-column layout + block-swap state machine (login ↔ forgot)
  LoginPage.module.css      Page grid, fluid column-gap, <900px stack breakpoint
  CreatePasswordPage.tsx    Reuses LoginPage's layout/CSS; renders CreatePasswordBlock
  LoadingPage.tsx           Renders the DS `PageLoader` for "post-login" (2026-07-14 — was a hand-rolled centred LogoLoop)
  index.css                 Resets + base font/colour from design-system tokens
```

## Behaviour (where the prototype goes beyond raw component composition)

- **Login → loading transition.** Submitting a valid email + any password, OR
  clicking Continue with Google / Microsoft, swaps the view state to
  `"loading"`, which renders `LoadingPage` (the design-system `PageLoader` —
  centred `LogoLoop` at the default `lg`/40px; was a hand-rolled `4xl` loop
  until 2026-07-14, resized to match the standalone-loop convention).
  Invalid email keeps the user on the login page —
  the validation logic itself lives inside the design-system `LoginBlock`
  component (see its CLAUDE.md note).
- **Login ↔ Forgot-password in-page swap.** `LoginPage` owns a `block` state
  (`"login" | "forgot"`) plus a `leaving` flag. Clicking "Forgot your password?"
  in `LoginBlock` (wired via the DS's `onForgotPassword` callback) flips
  `leaving=true` for `LEAVE_MS` (400ms), then swaps `block` to `"forgot"` and
  clears `leaving`. Clicking "Go back" inside `ForgotPasswordBlock` reverses
  the swap. The `blockSlot` div uses `key={block}` so the new block is a
  fresh React mount — its waterfall cascade replays from scratch on every
  swap. `prefers-reduced-motion: reduce` skips the fade and snaps the swap.
- **Forgot → Create-password full-page transition.** Submitting a valid email
  in `ForgotPasswordBlock` calls `onPasswordResetRequested`, lifted from
  `App.tsx` so it can drive the top-level view state. `App` then invokes the
  same `document.startViewTransition` wrapper as login → loading, swapping
  the view to `"create-password"`. The whole page sequentially fades out and
  the `CreatePasswordPage` fades in (per `::view-transition-old/new(root)`
  rules in `index.css`). Once mounted, `CreatePasswordBlock`'s h1 + form
  children cascade via the shared `.blockSlot > * > …` rules. Submitting a
  valid new password fires `onSuccess` → loading view (same handler the
  Login form uses).
- **Responsive column-gap.** The space between the login block and the
  welcome image is `max(136px, calc(100vw * 136 / 1440))`: locked to 136px at
  ≤1440px viewports, then scales linearly with viewport width above that
  (40% wider screen → 40% wider gap). Implemented in `LoginPage.module.css`.
- **Animated welcome image (2026-09-28).** Both `LoginPage` and
  `CreatePasswordPage` render `<LoginWelcomeImage effect="ripple" />` — the
  Figma `Property 1=animated` variant (`905:224`, WebGL water ripple: one
  diagonal sweep on load, then pointer ripples). Both pages opt in so the
  image doesn't flip between animated and static mid-flow. See the DS
  CLAUDE.md note for fallbacks (reduced motion, no WebGL2).
- **Typewriter headline after the cascade lands (2026-09-28).** Both pages
  pass `typewriter typewriterStarted={landed}`; `landed` comes from
  `useCascadeLanded(LOGIN_CASCADE_SELECTOR)` — a ref on the `Cascade` plus an
  `animationend` listener on its **last** leaf, so the headline starts typing
  the moment every login component is in place (measured: last leaf lands
  794ms, first character 840ms, done ~2.2s). It latches, so the
  login ↔ forgot block swap doesn't re-run it; the create-password page is a
  fresh mount and types again. Under reduced motion there's no cascade and
  the headline shows complete.
- **<900px stack.** Below 900px the page collapses to a single column with
  the image on top and the login block horizontally centered. The
  `LoginWelcomeImage` component itself handles the headline size + position
  drop at that breakpoint — see its CLAUDE.md note.
- **<700px-tall viewports (two-column only).** The left column's top padding
  drops from 80px to `var(--space-4)` (12px) so the login block top-aligns
  with the image card (the card sits 12px inside `LoginWelcomeImage`'s own
  padding). The DS component pairs this with a `display/lg → display/md`
  headline drop under the same height breakpoint.
- **Image column always fits the window (two-column only).** `.rightColumn`
  is `position: sticky; top: 0; height: 100vh`, so the image card never
  extends past the viewport; when the left column's content (~730px) is
  taller than the window, only the left side scrolls and the image stays
  pinned. The stacked <900px layout resets to `static`/`auto` and scrolls
  as one page.

## Animations

- **Login mount — waterfall cascade (the DS `Cascade` since 2026-07-14).**
  The block slot is wrapped in the design system's `Cascade` with
  `LOGIN_CASCADE_SELECTOR` (exported from `LoginPage.tsx`); each leaf falls
  from −60px over 420ms (`cubic-bezier(0.22, 1, 0.36, 1)`), 60ms apart in
  DOM order — matching the old hand-authored delays exactly. Two shapes:
  - **LoginBlock**: title → email → password → submit → forgot → eula →
    google → microsoft (8 elements, total ~840ms).
  - **ForgotPasswordBlock**: title → email → request-button → go-back
    (4 elements, total ~360ms). The `.blockSlot > * > button` rule (delay
    180ms) targets ForgotPasswordBlock's top-level "Go back".
  Same cascade plays on initial page mount AND on every block swap because
  `LoginPage` keys the slot by `block`.
- **Block swap fade-out.** `.blockSlot.leaving` runs a 400ms `fadeOut`
  keyframe before the slot remounts with the new block. Matches the
  cascade-in duration roughly so the swap reads as "one leaves, the other
  drops in."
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
