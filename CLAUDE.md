# SocialTalent Design System 2.0

A React + TypeScript design system built from the Figma file
**"Design system 2.0"** (file key `Bb1aHYvJOCos7ZByukWqfs`). The Figma file is
the **single source of truth** for every token and component — when in doubt,
re-pull from Figma rather than guess.

Remote: <https://github.com/socialtalent-hq/socialtalent_design_system_2.0>
(transferred from the personal `jensselin-ctrl` account to the org
2026-07-10; the old URL redirects). Pushed via a fine-grained PAT
(resource owner: socialtalent-hq, Contents read/write) stored in the
macOS keychain under username `jensselin-ctrl`. If `git push` ever 403s,
check the token hasn't expired and still lists this repo — regenerate at
github.com → Settings → Developer settings → Fine-grained tokens.

Consumers install the library as a git dependency — the `prepare` script
builds `dist/` automatically on install:

```bash
npm install git+https://github.com/socialtalent-hq/socialtalent_design_system_2.0.git
```

## Tech stack

- **React 19** + **TypeScript 5**
- **Vite 5** for the library build (ES + CJS + `.d.ts`)
- **Storybook 9.1** (`@storybook/react-vite`) as the docs/preview surface
- **CSS Modules** for component styles, **CSS custom properties** for tokens
- **lottie-react** for the LogoLoop animation
- **ESLint flat config + Prettier**

## Repo layout

```
.
├── .storybook/
│   ├── main.ts                      Storybook config (a11y, docs, themes addons)
│   ├── preview.ts                   Wires fonts.css + tokens.css, sets dark/light theme decorator
│   └── preview.css                  Body / #storybook-root reset using semantic tokens
├── scripts/
│   └── generate-icons.mjs           SVG → typed React icon manifest. Run `npm run icons:generate`
├── src/
│   ├── index.ts                     Public exports (Button, Icon, LoginButton, LogoLoop, Tooltip…)
│   ├── tokens/
│   │   ├── tokens.css               THE token layer — :root (light) + [data-theme=dark]
│   │   ├── tokens.json              Authoritative source-of-truth JSON mirror
│   │   ├── tokens.ts                Typed exports + cssVar() helper
│   │   ├── fonts.css                @font-face for TT Hoves Pro Regular/Medium/DemiBold
│   │   └── figma-variables.json     Full extract of every Figma variable (light + dark where known)
│   ├── Fonts/                       TT Hoves Pro .woff2 files
│   ├── Icons/
│   │   ├── svg/                     Raw SVGs (input to the generator)
│   │   ├── icons.generated.ts       Generated map { iconName → { viewBox, body } }
│   │   └── names.generated.ts       Generated IconName union
│   ├── assets/
│   │   └── Logo_loop.json           Lottie animation (60fps × 120 frames = 2 s native; LogoLoop defaults to 0.75× speed → ~2.7 s/loop)
│   ├── components/
│   │   ├── Button/                  Variant × size × icon matrix
│   │   ├── Icon/                    <Icon name="..." /> using the generated manifest
│   │   ├── LoginButton/             SSO/OAuth "Continue with…" button (Google, Microsoft presets)
│   │   ├── LogoLoop/                Lottie wrapper with rule-of-4 size scale
│   │   └── Tooltip/                 Bubble (Tooltip) + positioning wrapper (TooltipTrigger)
│   └── stories/                     Foundations stories — Colors, Spacing, Radius, Typography, Icons
├── eslint.config.js
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Core conventions

**1. Tokens-first, no hardcoded hex in components.** Every component CSS
references variables defined in `src/tokens/tokens.css`. The token layer has
three tiers:

- **Primitive** — palette hexes (`--color-brand-emerald`, `--color-green-leaf`, …).
  These are the ONLY tokens that store literal hex values.
- **Semantic foundation** — purpose-driven (`--bg-default`, `--text-primary`,
  `--border-focus`, `--surface-action`, …) that **alias a primitive via `var()`**.
  Switching modes swaps which primitive the alias points to — no component
  ever needs to know about modes.
- **Component-level** — per-component (`--button-primary-bg`, `--tooltip-bg`, …)
  that **also alias primitives via `var()`** and swap per mode.

Example of the alias structure:

```css
:root {
  --color-brand-emerald: #147D5C;  /* primitive */
  --button-primary-bg: var(--color-brand-emerald);  /* light alias */
}
[data-theme="dark"] {
  --button-primary-bg: var(--color-green-lime);  /* dark re-points to a different primitive */
}
```

Components only ever write `background-color: var(--button-primary-bg)` and the
correct hex resolves automatically per mode. **Never write literal hex in a
semantic or component token** — find the matching primitive (or extend the
palette if Figma uses one that's not there yet).

**2. Component-level tokens DO NOT alias to foundation `surface/*` tokens.**
Tried this once for buttons and it broke dark mode — the Figma file defines
component vars with their *own* per-mode resolution. Example: `surface/action`
is Emerald in both modes, but `color/button/primary/bg` is Emerald in light
and **Lime** in dark. Use direct hex values per mode for component tokens.

**3. Pixel-verify against Figma when adding a component.** The Figma MCP's
`get_variable_defs` returns only the *current mode's* resolved values, so for
dark-mode resolutions of component-level tokens, screenshot the relevant
dark-mode frame and sample pixels (see `Method` below).

**3a. NEVER invent dark-mode values.** The `[data-theme="dark"]` block in
`tokens.css` only contains tokens whose dark resolution has been **verified**
against a Figma dark-mode frame (currently just `305:488` for buttons, plus
the foundations WCAG dark-mode preview). Tokens absent from the dark block
*intentionally* inherit their light value — matching Figma's authored intent.
If a dark token looks wrong in the rendered UI, the fix is to ask the
designer to add a dark-mode frame in Figma, not to guess a value here.

**4a. `Icon` has a `contain` prop — cap the LONGEST side (added 2026-07-29).**
By default `size` renders a square `size` × `size` box. **10 of the 146 shipped
icons are non-square** — `submit-document` 54.4×60, `my-progress`/`reports`
61×60, `microsoft-teams` 64×60, `check` 68×60, `logo-text-under` 215×130,
`beta-icon` 160×60, `googleplay` 139×40, `appstore` 143×40, `logo-horizontal`
444×69 — and in a square box SVG's default `preserveAspectRatio="xMidYMid meet"`
letterboxes them: the artwork isn't distorted, but a wide wordmark leaves most of
the box empty, which reads as extra padding beside adjacent content (at
`size=32`, `logo-horizontal` draws ~5px tall inside 32px). `contain` instead
treats `size` as a cap on the longest side and derives the other from the
viewBox, so the box hugs the artwork — `microsoft-teams` at 32 becomes **32×30**,
`submit-document` **29.01×32** (it's taller than wide, so the *height* is what
gets capped). **Per Jens 2026-07-29: "the biggest side should never exceed
32px."** Verified for all 10 non-square glyphs — longest side lands on exactly
32.00 in every case.
**It is opt-in on purpose.** `check` is non-square and consumed by Dropdown,
SelectItem, SuccessBadge and UserMenuCard, so flipping the default would silently
reflow those; `contain` defaults to `false` and is a no-op for square glyphs and
for a non-numeric `size` (regression-checked: `check` still renders 14×14 in
`SuccessBadge`). `AccessTable` is currently the only consumer.

**4. Icons inherit `currentColor`.** The icon generator
(`scripts/generate-icons.mjs`) rewrites hardcoded `fill="#1D1D1B"` /
`fill="black"` to `fill="currentColor"`. Brand-colored icons (Chrome, Google,
Microsoft etc.) keep their colors. Re-run with `npm run icons:generate` after
adding/renaming SVGs.

**5. Foundations stories use `<main>` + real `<h1>`/`<h2>`.** Initially
rendered samples in plain `<div>`s — axe flagged it, fixed by switching to
semantic markup and a `<table>` for the typography spec rows. Keep new
stories semantic.

**6. Component-level tokens use kebab-case in CSS.** Figma variable
`color/button/primary/bg` becomes `--button-primary-bg`; `color/bg/default`
becomes `--bg-default`. Pattern: drop the leading `color/`, then kebab
everything.

## Commands

```bash
npm run dev               # vite dev server (rarely useful here — prefer storybook)
npm run storybook         # storybook on port 6006
npm run build-storybook   # static export → storybook-static/
npm run build             # vite library build → dist/ (ES + CJS + .d.ts)
npm run icons:generate    # regenerate src/Icons/icons.generated.ts from src/Icons/svg/
npm run tokens:sync       # regenerate tokens.css + figma-variables.json from the Figma file
npm run typecheck         # tsc --noEmit
npm run lint              # eslint — must exit 0; see Linting below
npm run format            # prettier --write
```

## Linting

`npm run lint` exits 0 as of 2026-07-07 (was 936 errors) — keep it that way.
How the flat config (`eslint.config.js`) is set up, and why:

- **Ignores use `**/dist`, not `dist`** — the prototype workspaces
  (`prototypes/*/dist/`) have their own build outputs; a bare `dist` pattern
  only matches the root and ESLint will happily lint bundled JS (625 of the
  original 936 errors came from there).
- **`no-undef` is OFF for `**/*.{ts,tsx}`** — TypeScript itself errors on
  unresolved identifiers, and the base rule can't see ambient DOM/React types
  (`HTMLButtonElement`, `PointerEvent`, `React`…). Same call typescript-eslint's
  recommended config makes. Browser globals (`globals.browser` from the
  `globals` devDependency) are set for TS files anyway; node globals cover
  `scripts/**` and `*.config.{js,mjs,cjs}`.
- **`react/no-unescaped-entities` is off in `*.stories.tsx` only** — story
  copy is prose; the rule stays on for component source.
- **One inline disable** in `LogoLoop.stories.tsx` (`ImperativeControl`):
  `storybook/context-in-play-function` false-positives on the Lottie
  imperative `ref.current?.play()` — it isn't a Storybook play function.
- **Known remaining warnings** (non-blocking): 2× `react-hooks/exhaustive-deps`
  in the Playbooks prototype's `PlaybooksPage.tsx` (`useMemo` missing `keep`).
  Genuine hook-dependency questions — fix properly, don't silence.

Don't weaken real rules to get a clean run — the 2026-07-07 cleanup surfaced
and fixed 4 real issues (unused imports + a useless regex escape in
`sync-tokens.mjs`, the false positive above) rather than suppressing them.


## Components built so far

| Component | Status | Story path | Figma node |
|---|---|---|---|
| `Icon` | ✓ | `Foundations/Icons` | `33:2` |
| `Button` | ✓ | `Components/Button/Matrix` | `55:1913` (light) + `305:488` (dark); re-pulled 2026-07-23 — icon↔label gap is now size-scaled `space/4|5|6` (12/16/20, was 6/8/8) and icon glyphs follow `icon/size/onButton-*` (sm 14 / md 16 / lg 20, was 16/18/20); paddings/radii unchanged |
| `LoginButton` | ✓ | `Components/LoginButton/AllProviders` | `398:680` |
| `LogoLoop` | ✓ | `Brand/LogoLoop/Variants` | n/a — Lottie asset. **Honours `prefers-reduced-motion` (added 2026-08-04).** It was the last animated component that did not: 17 other component files already carry the query, and `ThinkingAgent`'s own reduced-motion block only ever stripped its *shimmer* while the Lottie underneath kept looping. Fixing it here rather than in `PageLoader` reaches all four consumers at once — `PageLoader`, `ThinkingAgent`, `JobDescriptionWindow` and direct use (the Cara app's `ConfigureScreen` renders `<LogoLoop>` itself, so a `PageLoader`-only fix would have missed it). **Under the preference the mark holds still at frame 0 rather than being removed** — a loader that vanishes is worse than one that holds still, and the app's public landing page uses `PageLoader` as a *permanent* "coming soon" screen, which keeps its brand mark this way. Frame 0 was checked against the asset, not assumed: `Logo_loop.json` is one precomp of 4 layers, all `ip=0`, all static `opacity=100` at full scale, so frame 0 draws the complete logo and not a blank. **Read in a lazy `useState` initialiser, not an effect**, so the first client render already knows the answer and no frame plays that shouldn't; SSR-safe via a `typeof window` guard, and since `lottie-web` injects its SVG after mount no server markup depends on the value, so there is no hydration mismatch. **Deviates from the `Cascade`/`Confetti` idiom on purpose:** those check `matchMedia(…).matches` once in an effect because they are one-shot animations, whereas an infinite loop can outlive a change of preference, so this one subscribes to `change`. `autoplay` is read by lottie-web only at load time, so a mid-session flip is reapplied through the same imperative handle the ref exposes (`goToAndStop(0, true)` — the identical call `ThinkingAgent` already ships, which is what proves the route works here). **Only `autoplay` is gated;** `loop` stays as the consumer set it, because gating it would change a lottie-react load-time prop for no behavioural gain once playback is stopped. A consumer that passed `autoplay={false}` and then started playback itself IS stopped when the preference turns on but is **not** auto-resumed when it turns off — resuming would be guessing at its intent. `npm run typecheck` and `npm run lint` both exit 0 (the 2 remaining lint warnings are pre-existing, in `prototypes/`). **Outstanding:** the visual check in Storybook was not run — the preview tooling resolves `.claude/launch.json` from the consuming app's directory, so this repo's Storybook config was unreachable that session. Confirm the still mark renders and that normal playback is unaffected next time Storybook is up |
| `Tooltip` + `TooltipTrigger` | ✓ | `Components/Tooltip/PlacementRight` | `142:1692` |
| `ScrollArea` | ✓ | `Components/ScrollArea/SideBySide` | `142:1695` |
| `TalkingIndicator` | ✓ | `Components/TalkingIndicator/FrameGallery` | `330:1293` |
| `Dropdown` | ✓ | `Components/Dropdown/SingleSelect`, `…/FilterStates`, `…/TwoColumn`, `…/WithIcons`, `…/Sections`, `…/ChangeRole`, `…/ChangeRounds`, `…/NumberDropdown`, `…/RubricSelector`, `…/Searchable` etc. | `182:299` (trigger) + `215:243` (single-select window — incl. "Title" sections) + `215:161` (single-select item, incl. `iconLeft`) + `254:708` (multi-select 1/2/3/4 columns) + `501:2915` (action dropdown — Role `501:2914`/`501:2913` + Rounds `624:1663`/`624:1665`) + `632:3150`/`632:3154` (number dropdown — hug trigger) + `483:545`/`483:977` (type-to-filter trigger states) + `632:4069` ("Rubric selecter" — pure composition: hug trigger + scrolling window, scores 2–10; story only, no code) + `786:2570` ("Items selector", added 2026-08-05 — closed `786:2575` / open `786:2571`: the **sub-8 number dropdown**, page sizes 10–50, new `…/ItemsSelector` story). Two changes rode that pull. **(1) `.menuHug`:** under a `hug` trigger the window now takes the 80px floor whether or not it scrolls — `215:243` authored the 80px minimum only for "More than 8", so a five-option hug window fell to the text variants' 120px and stuck ~30px past its trigger; `786:2570` authors the missing case (measured after: trigger 80.00 / window 80.00). `786:2680` ("Item dropdown") is the labelled composition — body/sm "Items", `space/6` 20px gap (measured 20.00) — story-only, no code; **its label authors raw #000 with no text token** (code + consumers map it to `text/primary`; ask the designer to bind it). **(2) Scroll choreography (Jens, same day):** opening scrolls the window fully into view — `scrollIntoView({block:"nearest"})`, smooth outside reduced-motion; `.menu` gains `scroll-margin-bottom: space/6` for 20px fold clearance, and a `.menu::after` invisible 20px tail extends the scrollable overflow so that clearance EXISTS even when the window is the last content on the page (A/B-measured: tail off → max scroll leaves 0px clearance and the list reads as continuing; tail on → exactly 20px). Closing glides back instead of snap-clamping: the menu stays mounted through an exit phase (`menuMounted` lags `open`), fades via `dropdownFadeOut` (120ms twin of FadeIn; `pointer-events: none` + `aria-hidden`), the nearest scroller smooth-scrolls to its post-unmount clamp position, and unmount lands on `scrollend` with a 700ms timer fallback (the fade alone, 140ms, when no return scroll is needed); reopening mid-exit cancels cleanly. Under `prefers-reduced-motion` both directions are instant and the exit phase collapses to unmount-now (the media block also nulls `.menuClosing`'s animation). Verified: widths/gap above; mid-close state live (fadeOut running, pointer-events none, aria-hidden true); unmount on schedule; `typecheck` + `lint` exit 0 (2 pre-existing prototype warnings); axe **0 violations in both modes** on the new story. **Verification gotcha (cost real time): the embedded Browser pane never fires rAF and never animates native smooth scrolls** — a frame-deferred `scrollIntoView` silently never ran, which is exactly why the open-effect calls it synchronously; `setTimeout` DOES run there, so the close choreography is testable headlessly but the glide itself is only observable in a real browser. **2026-08-06 re-pull (window shadow):** the base "Dropdown window" `500:2220` authors blur **1px** where the code carried 2px — `box-shadow` now `0 2px 1px rgba(29,29,27,0.12)`. The old "same elevation as OptionList `494:886`" cross-reference is dead: that node is deleted from the file, so `OptionList` keeps its recorded 2px (changing it would be inventing) and the two now deliberately differ until its frame reappears |
| `CountBadge` | ✓ | `Components/CountBadge/Scale` | `182:273` (Numpers of component) |
| `SelectItem` | ✓ | `Components/SelectItem/Matrix` | `252:159` |
| `SelectRow` | ✓ | `Components/SelectRow/States`, `Components/SelectRow/RadioGroup` | `254:220` |
| `Toggle` | ✓ | `Components/Toggle/States`, `…/NoLabel`, `…/Controlled`, `…/SettingsGroup`, `…/Playground` | `470:526` (Off `470:525` + On `470:524`); **re-pulled 2026-07-27 — track 42×20 → 38×16, knob 16×16 `radius/lg` → 12×12 `radius/full`**. Found as drift while implementing the `UserMenuCard` dark-mode row: the card's toggle instance measured 38×16, and the symbol itself had been resized, so this was a stale pull rather than a scaled instance. Travel stays 22px (both track and knob lost 4px) and every token is unchanged. **Measured ripple on `ToggleOptionChat`** (the only consumer): rows WITH a drag handle are unchanged at 45px — the 20px handle holds the height — but the `hideDragHandle`-with-toggle row went **45 → 43px**, because there the switch *was* the tallest child. Proved by forcing the old 42×20 back in the DOM and re-measuring, not assumed. That 2px is a symptom of a **separate, pre-existing `ToggleOptionChat` drift**: Figma authors the row at 48px via a 24px content frame (`475:1078`), where the code renders a 20px inner → 45px. Fixing that inner height to 24 would restore 48px on every variant and make row height toggle-independent — filed as its own re-pull, deliberately not bundled here. Note Figma's row already embeds the toggle at 38×16 (`475:1079`), which independently confirms this re-pull. The code-side `children` label (14/18 `label/default`) has no Figma counterpart and is untouched |
| `Input` | ✓ | `Components/Input/States`, `Components/Input/Password`, `Components/Input/Error`, `Components/Input/DropdownTriggerLook` | `266:1116` ("Small area" variants) |
| `Textarea` | ✓ | `Components/Textarea/Sizes`, `Components/Textarea/Error` | `266:1116` ("Large area" + "Large area extended new" variants) |
| `SearchBar` | ✓ | `Components/SearchBar/States` | `431:1045` |
| `LoginPageFooter` | ✓ | `Components/LoginPageFooter/Playground` | `400:792` |
| `LoginBlock` | ✓ | `Components/LoginBlock/Default` | `406:1759` |
| `LoginWelcomeImage` | ✓ | `Components/LoginWelcomeImage/Playground`, `…/CustomHeadline`, `…/Animated`, `…/Typewriter` | `406:1769` (Default) + `905:224` (`Property 1=animated`, added 2026-09-28 → `effect="ripple"`; see Behaviour beyond Figma) |
| `RequirementItem` | ✓ | `Components/RequirementItem/BothStates`, `Components/RequirementItem/PasswordChecklist` | `438:737` |
| `ForgotPasswordBlock` | ✓ | `Components/ForgotPasswordBlock/Default` | `434:484` |
| `CreatePasswordBlock` | ✓ | `Components/CreatePasswordBlock/Default` | `438:552` + `438:782` |
| `ThinkingAgent` | ✓ | `Components/ThinkingAgent/Default`, `…/Vertical`, `…/StagedTasks` (`loopTasks={false}`), `…/Orientations`, `…/VerticalTaskCycle`, `…/CustomLabel`, `…/TypewriterOnce`, `…/NoShimmer`, `…/Paused`, `…/TaskCycle`, `…/InChatThread`, `…/RotatingLabels` | `335:1021` — `Property 1=horizontal` `335:1020` (default) + `Property 1=vertical` `1098:1908` (added 2026-10-08 → `orientation="vertical"`: column, 32px `LogoLoop size="md"` over a centred body/xs label, same `space/4` 12px gap; measured 53×60 vs Figma 54×60, horizontal 89×24 vs 90×24 — the 1px is label text-width rounding) |
| `UserMessage` | ✓ | `Components/UserMessage/Default`, `…/Small`, `…/ShortMessage`, `…/BothSizes`, `…/InChatThread` | `337:1030` |
| `ChatInput` | ✓ | `Components/ChatInput/Default`, `…/WithText`, `…/Recording`, `…/WithAttachment`, `…/Attachments`, `…/WithDisclaimer`, `…/Playground` | `330:1503` + `328:1002` (CTA states) + `330:2097` (disclaimer wrapper) + `503:1414` (Variant5 — file attachment) |
| `Initials` | ✓ | `Components/Initials/Playground`, `…/States`, `…/FromName` | `494:1443` (Default) + `494:1447` (Hover) |
| `UploadStatus` | ✓ | `Components/UploadStatus/Playground`, `…/States`, `…/ProgressScale` | `503:1496` (Ready) + `503:1495` (Loading) |
| `RemoveButton` | ✓ | `Components/RemoveButton/Playground`, `…/States`, `…/InFileChip` | `503:2324` (Default) + `503:2323` (hover) |
| `FileUploadCard` | ✓ | `Components/FileUploadCard/Playground`, `…/States`, `…/Interactive` | `503:2333` ("Document upload") |
| `Sidebar` + `SidebarItem` | ✓ | `Components/Sidebar/Default`, `…/Static`, `…/GhostButtonSizes`, `…/PlaceholderItem` | `153:319` (rail) + `153:119` (item hover/tooltip) + `152:15` (ghost hover with tooltip — Normal + Small sizes) + `494:1491` (avatar hover) |
| `ToggleOptionChat` | ✓ | `Components/ToggleOptionChat/Playground`, `…/States`, `…/List`, `…/EditAction`, `…/Removable`, `…/TimeIndicator` | `475:1130` + `475:1131` (re-authored 2026-07-15 — single Default variant, static title, `dragIcon`/`toggle`/`remove` booleans + pencil action + `timeIndicator` boolean (added 2026-07-24, row `735:4313`: card becomes a 16px `space/5` column; right-aligned body/xs "Interview length" + composed `Stepper` instance `735:3771` + "min", 8px `space/3` apart — code renders it when `timeValue`/`defaultTimeValue` is set, with `onTimeChange`/`timeStep` (default 5)/`timeMin`/`timeMax`/`timeLabel`/`timeUnit` props; label is a real `<label htmlFor>` on the stepper input; `timeIndicatorAlign="start"` left-aligns the row with a 32px pad under the label — the instance override in `736:5418`, default `"end"` = the base symbol); the inline-edit "start typing"/"Typing" states were removed; RemoveButton instance `631:2270`) |
| `PlaybookOption` | ✓ | `Components/PlaybookOption/Featured`, `…/Small`, `…/FeaturedGrid`, `…/SmallList`, `…/Connector`, `…/ComingSoon` | `512:2131` (all variants) — `512:2130`/`512:2129` (Featured 1) + `611:3355`/`611:3361` (Featured 2) + `611:3395`/`611:3401` (Featured 3) + `523:720`/`523:719` (small) + `675:3389` (small coming-soon, added 2026-07-14) + `678:3775`/`678:3781` ("Connecters block", added 2026-07-15) |
| `PreviewHeader` | ✓ | `Components/PreviewHeader/Preview`, `…/Approve`, `…/InterviewPlan`, `…/Agent`, `…/AllVariants` | `509:582` ("Header left and right blocks" — `497:561` Preview + `509:607` tt + `624:1722` agent interview plan + `496:1034` Header agent) |
| `OptionList` | ✓ | `Components/OptionList/Sections`, `…/Flat` | `494:886` (inline "Dropdown window") |
| `AgentBlock` | ✓ | `Components/AgentBlock/Closed`, `…/JobPost`, `…/JobPost (draggable)`, `…/JobPost (add field)`, `…/ScreeningQuestions` (was InterviewTypes), `…/ScoringRubric`, `…/ModelAndData`, `…/MakeItYours`, `…/MakeItYoursFileUpload`, `…/MakeItYoursSaved`, `…/SkillsAssessment`, `…/InterviewProcessSteps`, `…/JobPostPlaybookPanel`, `…/InterviewGuidesPanel` | `488:1325` ("Agent blocks", re-pulled 2026-07-15 — closed variants `488:1326` Job post / `494:734` Interview types / `632:4266` Scoring rubric / `696:3922` Model and data choice / `494:952` Make it yours + `488:1332` Job post + `605:2847` Job post add-new-field + `494:740` Interview types + `629:3253` Interview types add-new-field + `632:4272` Scoring rubric ("Rubric optoins") + `696:3928` Model and data choice (body = `MessageBox`) + `494:958`/`503:2385`/`503:2475` Make it yours) |
| `JobDescriptionWindow` | ✓ | `Components/JobDescriptionWindow/Default`, `…/Thinking`, `…/Empty`, `…/InterviewPlan` | `501:2962` ("Jobdiscription window" — `501:2961` Default + `501:2963` thinking + `505:2509` No role selected + `637:5377` Interview plan; the duplicate "Variant5" `640:2205` was removed from Figma 2026-07-08) **2026-10-08 thinking re-pull (`501:2963`):** the centred 40px `LogoLoop` + optional status line became the vertical `ThinkingAgent` (`1098:1908` — 32px logo over a centred body/xs label, 12px gap), playing `thinkingTasks` once (default `DEFAULT_THINKING_TASKS`: "Reading document..." → "Preparing job post..." → "Finishing up...", copy per Jens) and parking on the last via the new `ThinkingAgent` `loopTasks={false}`; `thinkingStatusText` still overrides with a single typed line. Status region + polite announcement now come from `ThinkingAgent` (once per step). Verified in Storybook: sequence parks on step 3, indicator centred to 0.0px in both axes. **Pacing tightened same day** (Jens: "tighten it up, same text") — the Playbooks prototype's 4s generation only ever showed step 1 at ThinkingAgent's chat defaults (hold 1600 / gap 2500), so the window passes `taskHoldMs` 800 / `taskGapMs` 300; measured from mount: steps fully typed at ~0.5s / ~2.2s / ~3.8s |
| `GeneratedSection` | ✓ | `Components/GeneratedSection/Generating`, `…/Content`, `…/GeneratingList`, `…/List` | `550:1676` ("Component 1" — `550:1675` Generating + `552:740` Content displayed); `550:1724` ("Frame 18" — generating list) via `GeneratingList` story |
| `Modal` | ✓ | `Components/Modal/CompanyGuidelinesPopup`, `…/WithContent` | `550:2277` ("Company guidelines popup" — header `544:1586` + body `Frame18` + footer ChatInput + close `544:1513`) |
| `SegmentedToggle` | ✓ | `Components/SegmentedToggle/Variants`, `…/Uncontrolled`, `…/ThreeSegmentsHug` | `532:2625` ("Toggle of content" — "All active" `532:2624` + "My playbooks active" `532:2623` + "Rounds devider" `640:2191`, a 3-segment hug variant = `segmentWidth={null}`, already covered by ThreeSegmentsHug) |
| `SuccessBadge` | ✓ | `Components/SuccessBadge/Default`, `…/CustomGlyph` | `590:1938` ("Cuccess component" — circle + check `590:1935`) |
| `PopupMessage` | ✓ | `Components/PopupMessage/Default`, `…/WithoutClose`, `…/CustomCopy` | `590:2722` ("Popup message" — composes `SuccessBadge` `590:2714` + text + close `590:1154`) |
| `RubricBlock` | ✓ | `Components/RubricBlock/Default`, `…/Scale`, `…/ScoreOnly` | `637:5159` ("Rubric block"; variant `637:5158`) |
| `ScoringRubric` | ✓ | `Components/ScoringRubric/SingleRow`, `…/ZeroToTen`, `…/NoTitle` | `637:5400` ("Scoring Rubric" — "2-5" `637:5399` + "6-10" `637:5398`; composes `RubricBlock`) |
| `Pill` | ✓ | `Components/Pill/Variants` | `674:3381` ("Pill" — variants neutral/brand/strong; frame pulled in DARK mode 2026-07-14, light values from codegen fallbacks). **2026-08-13: the Figma variant labels were renamed to colour words — `Property 1 = grey \| green \| black`** (per Jens, announced with the UserDirectoryTable role mapping). Label-only: fills/text/geometry are unchanged and the `color/pill/neutral\|brand\|strong/*` **variables kept their names**, so the code API stays token-aligned — mapping is grey = `neutral`, green = `brand`, black = `strong` (documented on `PillVariant`). If the *variables* ever rename too, follow them then |
| `WordReveal` (+ `WordRevealBlock`, `WordRevealSequence`) | ✓ | `Components/WordReveal/Document`, `…/SingleLine` | n/a — code-side motion, extracted from the Playbooks prototype 2026-07-14 |
| `Cascade` | ✓ | `Components/Cascade/Basic`, `…/LoginWaterfall` | n/a — code-side motion, extracted from the login prototypes 2026-07-14 |
| `Confetti` | ✓ | `Components/Confetti/DeployCelebration` | n/a — code-side celebration, extracted from the Playbooks prototype 2026-07-14 |
| `ReorderableToggleList` | ✓ | `Components/ReorderableToggleList/JobPostBlocks` | add-field flows `605:2847` + `629:3253`; reorder itself is code-side (extracted from the Playbooks editors 2026-07-14) |
| `PageLoader` | ✓ | `Components/PageLoader/Default`, `…/WithStatusLine`, `…/Overlay` | n/a — composes `LogoLoop`; promoted from the prototypes' hand-rolled `LoadingPage` |
| `MessageBox` | ✓ | `Components/MessageBox/Default`, `…/Variations` | `696:3877` ("Message box", added 2026-07-15) |
| `AgentBlockEditing` | ✓ | `Components/AgentBlockEditing/Default`, `…/NoTitleField`, `…/Interactive` | `697:4101` ("Agent block editing", added 2026-07-15; `editTitleInput` boolean → `showBlockTitle`) |
| `UserTag` | ✓ | `Components/UserTag/Default`, `…/Plain`, `…/Variants`, `…/NameOnly`, `…/CustomInitials`, `…/Playground` | `719:2385` ("User tag", added 2026-07-23 — composes `Initials`. Text is `text/primary` (fill was unbound black at first pull; the designer bound it same day — code was already on `text/primary`). Figma binds the radius to `space/3` → code uses `radius/lg` (same 8px). No new tokens. **2026-08-03: now a two-variant set `719:2386`** — the designer added `Property 1=No back ground` (`774:3042`) alongside the original `=Default` (`719:2385`), so the component gains `variant?: "default" \| "plain"` (defaults to `"default"`, so every existing consumer is unchanged) following `Pill`'s base-class-plus-modifier shape: `.root` keeps the layout and `.default`/`.plain` carry only the fill. **The variant changes the fill and nothing else** — Figma keeps `p-space/3` 8px, `gap-space/4` 12px and the 8px radius on both, so the two are drop-in swappable with no reflow (both symbols are 208×50, verified 208.00×50.00 in both). Consequence worth knowing: `plain` stays **inset** 8px from its container rather than sitting flush, so it is a "tag on an existing surface", not a "tag stripped of chrome" — a consumer wanting flush alignment must cancel the padding itself. The retained radius is a visual no-op without a fill, but is kept because a consumer may supply its own background via `className`. Verified light `bg/subtle` #F3F3F2 / plain `rgba(0,0,0,0)` / text #1D1D1B / avatar emerald, dark `bg/subtle` **#545452** / plain transparent / text white / avatar lime #97F881 on ocean; axe **0 violations in both modes**. **Note the dark correction:** the pre-2026-07-29 note here said dark `bg/subtle` → brand-black; the 2026-07-29 token sweep re-aliased it to `neutral/75` #545452, so the default tag is a *lighter* band on the #343432 page in dark, not a darker one. **Verification gotcha — cost real time:** `Initials` has `transition: background-color 120ms`, and CSS transitions **never advance while the Browser pane is hidden** (no animation frames), so `getComputedStyle` returns the *pre-flip* colour indefinitely after a `data-theme` switch — the avatar read as emerald in dark, and a light-mode axe run reported a bogus `serious` `color-contrast` × 3 (lime fill retained from dark under light's white text). `requestAnimationFrame` never fires either, so any `await rAF` in an eval hangs until the tool times out. Fix: inject `*{transition:none!important;animation:none!important}` and force a reflow before measuring or running axe) |
| `UserMenuCard` | ✓ | `Components/UserMenuCard/Default`, `…/NoVersion`, `…/MinimalContent`, `…/Playground` | `719:3109` ("User drop out" — renamed for role, added 2026-07-23; single Default variant. Pure composition: 300px `bg/default` card, 0.5px `border/default`, p-24 `space/7` (bumped from `space/6` 20px same day), radius 8 (Figma binds `space/3`), 40px `space/9` to the bottom row; h6 title + body/xs subtitle, full-width `UserTag`, bottom row = body/xs version + secondary md `Button` `startIcon="log-out"` (Figma CTA 126×34 — matched after the Button gap/icon re-pull below). No new tokens; dark + axe verified. 2026-07-23: optional `headingSlot` prop replaces the title/subtitle block for interactive headings — added for the Cara app's org switcher; `title` is now optional, new `CustomHeading` story. Re-pulled later the same day (719:3109 redesigned): title drops to `accent/sm` (tokens.css gains `accent/default`+`accent/sm` shorthands — tokens.json defined them all along), `subtitle` gone; org rows are now first-class single-select menu items in the card (the "Dropdown menu item" symbol `722:3402`/`722:3405` — `body/xs` on `menu-item/bg`, 8px pad, 4px radius, 4px apart, selected = `bg-selected`/`text-selected` + 12px `check`), via new `orgs`/`selectedOrg`/`onOrgSelect` props (`UserMenuCardOrg` exported); uniform `space/7` 24px section gaps (was `space/9` 40 to the bottom row), title→tag gap `space/4` 12; CTA is now the **sm** secondary Button. `headingSlot` removed — superseded by the org rows before any consumer shipped it; `CustomHeading` story replaced by `SingleOrg`. Dark verified. Third same-day pass (719:3109 again, for user clarity in the flat org model): the workspace `title` is gone — each section now carries a caption via `userLabel` ("User") / `orgsLabel` ("Available organisations") props, empty string hides; sized in the same-day spacing pass to `label/sm` (12/16 Medium) `space/3` 8px above content (first cut was `label/xs` + 4px)). **2026-07-27 re-pull — the appearance row.** `748:2401` adds a "Dark mode" row **below** the orgs section (the first cut of this pull, `745:2287`, had it between the user and orgs sections as a `justify-between` row; the designer moved and re-aligned it the same day — this is the shipped shape): a `body/xs` label and a **label-less `Toggle`** as a **right-aligned pair**, `justify-content: flex-end`, `gap: space/5` 16px, `padding-right: space/5` 16px so the switch sits inset from the content edge rather than flush with Sign out, `align-items: flex-end` (Figma `items-end`; both children are 16px so it only decides where a wrapped label settles). **The row needs an explicit `box-sizing: border-box`** — it is a `<div>`, so content-box + `width: 100%` + that right padding renders it 16px WIDER than the content column and puts the switch flush with Sign out, i.e. the exact opposite of the inset (caught by measuring, not by reading the CSS; `.orgItem` only escapes the same shape because the UA stylesheet makes buttons border-box). New props `darkMode` / `onDarkModeChange` / `darkModeLabel` (default "Dark mode"); the row renders only when `darkMode` or `onDarkModeChange` is set, so consumers that do no theming get no dead switch — same rule as `orgs`. The card draws the switch and implements **no** theming: `onDarkModeChange` is where the consumer writes its own `data-theme`. The text is a real `<label htmlFor>` (`useId`) rather than the `Toggle`'s `children` slot, because `children` renders flush beside the track and Figma puts the text at the far left; the `Toggle`'s own wrapping `<label>` holds no text when `children` is omitted, so `input.labels` is `["Dark mode", ""]` and the name is announced once (verified). Same pull **re-splits the vertical rhythm** via Figma's new "Frame 410" wrapper (`747:2310`) → new `.sections` div holding only the two labelled sections at `space/7` 24px, while `.root`'s gap becomes **`space/9` 40px** and spaces its three children — section group, appearance row, bottom row (reinstating the gap the 2026-07-23 pull had flattened to a uniform 24). Verified against the symbol: 300×359 rendered = Figma's 358 + the 0.5px borders, section heights 74/92 at 24px, top-level gaps 40/40, row 251px wide (same as the sections — no overflow) with a 16px label↔switch gap and the track 16px inside the row's right edge (= 16px left of Sign out's right edge), track 38×16, travel 22px, off `#8a8a89` → on `#147d5c`, clicking the text flips it; dark = card `#343432` / border `#545452` / label + text white / knob ocean; axe 0 violations on `Default`, `DarkModeRow` and `MinimalContent`. **Storybook gotcha:** the meta's `onDarkModeChange: { action: … }` argType injects a spy into *every* story, which trips the "either prop is set" rule — `MinimalContent` has to null it explicitly or it proves the opposite of what it claims |
| `Stepper` | ✓ | `Components/Stepper/Playground`, `…/Controlled`, `…/Bounded`, `…/Disabled` | `732:3770` ("Stepper", added 2026-07-24 — compact numeric input: `bg/default`, 0.5px `border/default`, `radius/md`, pl `space/4` / pr `space/3` / py `space/1`, 12px gap, label/xs 10px Medium value, stacked 10px `dropdown-arrow-up`/`-down` icon buttons (re-pulled 2026-07-24: arrows 12 -> 10px, column hugs). Arrows step by `step` (**default 5 per click**, per Jens); value directly editable (the "Start typing"/"Typing" variants — caret is the native cursor, moss `border/focus` on focus-within like the text fields), commit on Enter/blur, ArrowUp/Down keys step too, `min`/`max` clamp + disable the matching arrow. Controlled or uncontrolled. No new tokens; dark (bg neutral-90 / border #545452 / white text+arrows) + axe verified) |
| `ConnectionStatus` | ✓ | `Components/ConnectionStatus/BothStates`, `…/CustomLabel`, `…/InConnectorCard` | `757:4` ("Connected", added 2026-07-29 — a component *set* with one boolean axis: `Property 1=Yes` `757:3` / `=No` `757:2`). An 8px status dot + `body/xs` `text/primary` label, `space/3` 8px apart, `items-center` → 16px tall. **Two new component tokens**, the first `connector/*` group: `--color-connector-connected` (emerald `#147D5C`) and `--color-connector-not-connected` (neutral-50 `#8A8A89`) — note the Figma variable is literally named `color/connector/Not connected` **with a space**, which the sync's `toCss()` (`"--" + name.toLowerCase().replace(/[\s\/_]+/g,"-")`) folds to `--color-connector-not-connected`, so the hand-added names match what a future REST sync will generate (checked against the script, not assumed). **No dark override** — the frame has no dark twin and `tokens:sync` can't run (no PAT), so per convention 3a both intentionally inherit light; see the designer task below, since the emerald dot measures only **2.45:1** on the `#343432` dark surface. **Geometry note:** both variants are authored at a fixed **100×16** (confirmed by querying `757:3`/`757:2` directly — the parent frame's dump reports 76/95, which are *tight visual bounds*, not the layout box; don't mistake one for the other on a re-pull). Code **hugs** instead: the two authored labels only reach 76/95, the copy is consumer-supplied, and with no fill or stroke a fixed width is visually identical on the authored cases while clipping anything longer — the `CustomLabel` story grows to 212/263px and proves it. Same call as `MessageBox`'s 286px and `RubricBlock`'s 88px example widths. The dot is a **CSS circle**, not the exported ellipse asset — the Figma node is a solid fill bound to a colour variable, so an export would freeze the colour and break theming; this is the same pattern `PreviewHeader`'s status dot already uses. A11y: dot is `aria-hidden`, the label text carries the state, so the root takes **no** `role="status"` — a list of 10 connectors shouldn't be 10 live regions; consumers that flip state at runtime wrap it in their own live region. Verified vs Figma (dot 8×8 at x=0/centre-y=8, label at x=16, 8px gap, exact token hexes, TT Hoves Pro 400 12/16) + axe 0 violations on all three stories, light and dark |

| `AccessTable` | ✓ | `Components/AccessTable/Default`, `…/MultipleTools`, `…/CustomCopy` | `757:801` ("Access components", added 2026-07-29 — a component set with one axis. **As of 2026-08-13 the set holds twelve variants across five tables** on two axes (`Type=Header|Block` × `Variant`): the Connector variants (`Variant=Avaiable apps` header `757:800` + the three `App connect`/`App dissconnect`/`App toggle` blocks) here, plus the Skills pair — **now named `Variant=Plan`** — (`SkillsTable`), the Users pair — **now named `Variant=User admin`** — (`UsersTable`), the Invite pair — **now `Variant=Email`** — (`InvitesTable`, added 2026-08-06), and the **`Variant=User` pair (`UserDirectoryTable`, added 2026-08-13)**. The 2026-08-13 renames are label-only — same node ids, geometry diffed unchanged. The Connector variants were plain `Header`/`Block` and 56/82 when this row was first written — renamed and resized since). The tool-access table: a `bg/subtle` header row with **top-only** 12px corners (Figma binds tl to `radius/xl` and tr to `space/4` — both 12, the same kind of binding inconsistency as `UserTag`'s radius→`space/3`) over rows carrying a **32px** glyph (**re-pulled 2026-07-29: the icon instance `757:743` went 40 → 32×32, so the left group is now 361 wide, was 369; row height is unchanged at 82 because the 42px text column still dominates**, and per Jens a non-square glyph must never exceed 32 on its longest side — hence `Icon`'s new `contain` prop, see convention 4a) + `heading/h5` name + `body/xs` description (**gap `space/2` 4px since the 2026-08-03 re-pull — it was `space/0`, i.e. flush, until then**), a `ConnectionStatus`, and a `body/xs` permission. **Pure composition — no new tokens.** Two reuses came straight from the frame: the status cell is a literal instance of `ConnectionStatus` (`757:3`), and the glyph is the `Zoom` symbol `33:3231` that `src/Icons/svg/` was generated from, so it renders via `<Icon name="zoom" size={40} />` rather than the exported asset (brand icons keep their colours; `icon` is a prop, the Zoom content is illustrative). **Rendered as a real `<table>`** (`thead` + `th scope="col"` + `tbody`, visually-hidden `<caption>` defaulting to "Tool access", `null` to omit) — Figma authors Header/Block as two variants of one row symbol, but this is tabular data, and stacked `<div>` rows can't tell a screen reader which column a value belongs to. **Geometry:** only the **right block is truly fixed** — 348px = 100px Connection + 96px (`space/13`) gap + 104px Permission + 48px (`space/10`) right inset — while the Tool column absorbs the remainder, which is exactly what Figma's `justify-between` does; so the table is `width: 100%` and 1090px is an example width (same call as `MessageBox`'s 286). Implemented with `<colgroup>` (cols 2/3 at 100/248 total) + `border-collapse: separate` (collapse drops the header's top radius) + **`box-sizing: border-box` and an explicit `padding-left/right: 0` reset on cells** — the UA stylesheet's `padding: 1px` on `td`/`th` otherwise sits the middle column's content 1px inside its boundary instead of flush (caught by measuring, not by reading the CSS — the same class of bug as `UserMenuCard`'s appearance row). Row hairlines are 0.5px `border/subtle` on **bottom/left/right only, no top**, so stacked rows share one line (verified: 4 rows, seams exactly 0px) and the header's fill provides the visual top edge. **Row height is content-driven:** **86px** with a description since the 2026-08-03 re-pull (h5 26 + the new 4px gap + body/xs 16 = 46 beats the 32px icon; it was 82 when the gap was 0), 80px without (the icon wins). **Known constraint:** `ConnectionStatus` doesn't wrap, and at `table-layout: auto` a long `connectionLabel` widens the 100px Connection column at the Tool column's expense (measured: a 189px label pushed it 100 → 205 and wrapped the descriptions) — documented on the prop rather than "fixed" by inventing wrap behaviour Figma doesn't specify. Verified vs the frame: 1090 wide, header **48** (`th` padding is `space/5` 16px top/bottom since the 2026-08-03 header re-pull — was `space/6` 20 → 56; body `td` keeps 20), row **86.5** (= 86 + the 0.5px hairline; re-verified 2026-08-03), columns landing at exactly x=742 and x=938 in **both** header and body, `bg/subtle` #f3f3f2, hairline #ededed, top radii 12/12, icon 32×32, h5 18/26/600, tool gap 24; dark verified (header → **#545452**, since the 2026-07-29 sweep re-aliased dark `bg/subtle` to `neutral/75` — the older note here said brand-black #1D1D1B, which is stale; hairline `border/subtle` also resolves to #545452 in dark, so the header's fill and the row hairline are the *same* colour there and the seam under the header is invisible by construction; white text; brand icons keep colour) + axe **0 violations on all three stories in both modes** (re-confirmed 2026-08-03 after the neutral-`Pill` dark text fix — this row's "Coming soon" badge briefly carried a `serious` contrast failure in dark; see the resolved entry in Open TODOs). Degrades cleanly at narrower widths (checked at 800px). **2026-08-10 re-pull — the Permission column is GONE, replaced by a per-row action; the connector blocks are now THREE variants** (set 8 → 10): `757:799` renamed "Connectior block" → "Teams?slack connect" (not connected + **secondary sm Button "Connect"**), new `811:3357` "Teams?slack connected" (connected + **stop sm Button "Disconnect"** — the FIRST live consumer of the `button/stop/*` tokens; stop is mode-invariant `#D91919`/white, verified 4.9:1 and axe-clean in dark), new `811:3435` "Tool to perform work" (connected + ON `Toggle`). Row API: `permission` → **`action?: ReactNode`** (a slot — stories compose `Button`/`Toggle`; no bespoke controls, the authored CTAs match `Button` secondary/stop `sm` token-for-token). **The header `757:800` was re-authored in place — same node id and size, so a `get_metadata` diff does NOT catch it; pull the header too on any set re-pull:** left label is now the sentence "Available apps where your team can communicate with Cara", the Connection column is headed "Access" (still 100px @742), and the third label is gone — the action column takes the `UsersTable` treatment (visually-hidden `actions` heading, default "Actions"). Geometry is otherwise IDENTICAL: right block still 348 total (300 justify-between box + 48 inset), so the colgroup stays fluid/100/248 and only the last column's content changed — the 96px `space/13` left padding died with the Permission text and the action right-aligns to the 48px inset instead. The name-line `badge` slot now maps to the frame's authored `comingSoon` boolean (all three variants default it true). Verified at 1090: Connection/status at exactly x=742 in header and body, all three actions inset exactly 48 from the right edge, rows 86.5, header 48, Connect 24px secondary (dark: lime outline on neutral-90), Disconnect 24px `#D91919`/white both modes, Toggle 38×16; axe **0 violations on all four stories in both modes** |
| `UsersTable` | ✓ | `Components/UsersTable/Default`, `…/MultipleUsers`, `…/CustomCopy`, `…/CustomAction` | `773:14` header + `773:19` block (added 2026-08-03 — the **third** table in the `757:801` set, after the Connector and Skills pairs; the designer grew the set from 2 variants to 6). Columns: User / Organisations / Status / Last sign in / an unlabelled trailing CTA. **Pure composition — no new tokens.** Reuses three shipped components verbatim: `UserTag` with **`variant="plain"`** (the "No back ground" variant added the same day exists *for this table*), `ConnectionStatus` (`773:28` is a literal instance of `757:3`), and `Button variant="secondary" size="sm"`, whose `4px 12px` / `radius/md` / `label/sm` / 0.5px border match the Figma CTA `774:3069` token-for-token — no bespoke button. Same `<table>` semantics as `AccessTable` and for the same reason (tabular data; stacked divs can't tell a screen reader which column a value belongs to), including the `position: relative` caption containing block and the `padding-left/right: 0` UA reset on cells. **All three tables split their vertical cell padding by role** — `.root th` at `space/5` 16px (48px header) and `.root td` at `space/6` 20px — and that split has to hang off `.root th`/`.root td`, **not** `.headerCell`: a lone class loses the cascade to `.root th`'s class+type specificity, so the header padding would silently stay at 20. **The trailing column has no Figma label**, so it gets a visually-hidden `Actions` heading — a column still needs a name for screen readers. **`UserTag`'s own 8px padding is deliberately NOT cancelled:** it is what sets the avatar 32px from the row edge against the header label's 24px, an offset Figma authors (verified 32.5 rendered). **Type trap:** the Organisations cell is `label/sm` — 12/16 **Medium** — not the Regular `body/xs` the Status and Last-sign-in columns use; they look identical in a screenshot and differ only in weight. **Geometry:** `<colgroup>` is fluid / 284 / 100 / 124 / **160**, where 160 is derived (the 360px right group less Status 100, the 24px gap and Last sign in 100, plus the 24px right inset) — fixing it is what anchors Status to x=706, the sign-in text to x=830 and the CTA to right−24, all exactly Figma. **Leaving that last `<col>` fluid silently breaks the anchoring** (it absorbed 210px and dragged Status to 655). The one deliberate divergence from the canvas: Figma's `justify-between` spreads its 190px of leftover space as two 95px gaps, so Organisations sits at x=327 there vs **422** here — the User column absorbs the slack instead, the same call `AccessTable` documents, because those 95s are emergent slack at a 1090px canvas rather than designed spacing and baking them in would be wrong at any other width. Verified: table 1090, header **48**, row **90.5** (= Figma's 90 + the 0.5px hairline), `UserTag` 207.8×50, light `bg/subtle` #f3f3f2 / hairline #ededed / text #1d1d1b, dark header **#545452** / hairline #545452 / white text; axe **0 violations in both modes**. **Verification gotcha:** Storybook's docs args table (`table.sb-argstableBlock`) also matches a bare `document.querySelector('table')` — scope measurement selectors to `main table` or you will measure the wrong table entirely |
| `InvitesTable` | ✓ | `Components/InvitesTable/Default`, `…/BothStatuses`, `…/CustomCopy` | `787:2773` header + `787:2779` block (added 2026-08-06 — the **fourth** table in the `757:801` set; the designer grew the set 6 → 8 variants). Columns: Email / Organisations / Status / Created — the Users table minus the `UserTag` and the trailing CTA. **Pure composition — no new tokens.** Status is a required `status: "accepted" | "pending"` (per Jens 2026-08-06: “status should be accepted or pending on the invite block”): `accepted` renders `ConnectionStatus` connected (emerald dot, leaf in dark), `pending` the “No” variant (neutral dot) — Figma only authors the accepted state (`787:2784` is a Property 1=Yes instance), so the pending mapping is the same call `UsersTable` makes for inactive users; `statusLabel` overrides the copy without changing the dot (an “Expired” row keeps the neutral dot). **Type note: BOTH Email and Organisations are label/sm (12/16 Medium)** — unlike `UsersTable`, where only Organisations is Medium and the first column is a composed tag. **Geometry:** `<colgroup>` fluid / **340** / 100 / **244** (three same-day 2026-08-06 spacing re-pulls — re-check this table first on the next pull: Organisations went 284 → 300 → **340**, the Status→Created gap went `space/7` 24 → **`space/9` 40** (right group 300 → 320), and the first pull narrowed the authored Email text box 284 → 240, immaterial in code since that column is fluid; 244 = the 320px right group less Status 100, plus the 24px right inset; Figma’s 40px gap after Status lives inside it as padding-left) — fixing those anchors Status to x=746 and Created to x=886 at the authored 1090px, both verified exact in header and body; the Email column absorbs the justify-between slack, same call as the siblings. Header **48** (`th` py `space/5`), row **56.5** (= Figma’s 56 + the 0.5px hairline; `td` py `space/6` + 16px line). **New trap found here: a bare `ConnectionStatus` in a cell whose tallest content is 16px rides the text baseline as inline-flex, and the line box’s descender space pushes the row 56 → 60** — the three sibling tables never see it because taller content (UserTag 50, icon 32, radios) dominates their rows; fixed with `.root .statusIndicator { display: flex }`, scoped under `.root` to out-rank the component’s own `display: inline-flex` at equal-order specificity. Same `<table>` semantics as the siblings (real `thead` + `th scope="col"` + visually-hidden `<caption>` defaulting to “Invites”, `null` to omit), UA `padding: 1px` reset, hairlines bottom/left/right only, bottom corners mirror the header’s 12px per the 2026-07-29 closed-card rule. Verified light (header #f3f3f2, hairline #ededed, emerald/neutral dots) + dark (header **#545452**, white text, dots leaf **#00A75D** / neutral-10 **#E2E2E2** — the dark `color/connector/*` values from the 2026-07-29 library read); axe **0 violations on all three stories in both modes** |
| `UserDirectoryTable` | ✓ | `Components/UserDirectoryTable/Default`, `…/MultipleUsers`, `…/CustomCopy` | `824:95` header + `824:101` block (added 2026-08-13 — the **fifth** table in the `757:801` set, `Type=Header\|Block, Variant=User`; the same pull renamed the existing pairs, see the AccessTable row). The member-facing counterpart of `UsersTable` (`Variant=User admin`): same left half — `UserTag variant="plain"` + Organisations — but the right half is **Role / Status / Joined** and there is **no trailing CTA**. Named for its role, since the Figma variant name "User" collides with the shipped `UsersTable` (the `Pagination`/`Breadcrumb` call). **Pure composition — no new tokens.** Role is a **slot** (`role?: ReactNode`), not a string + baked chip: the authored cell nests `<Pill variant="brand">Steward</Pill>` (instance `824:267`); same slot grammar as `AccessTable`'s `badge`/`action`. **The two product roles map to Pill variants per Jens (2026-08-13, using the renamed Figma labels): Steward = green = `brand`, Member = black = `strong`** — the stories compose exactly those (plus a role-less row rendering an empty cell). Status maps `active` → `ConnectionStatus` with "Active"/"Inactive" copy, `statusLabel` overrides — identical to `UsersTable`. **Geometry:** `<colgroup>` fluid / 284 / 100 / 124 / **220**. The authored right group is **420** = Role 100 + 24 + Status 100 + 24 + Joined 120 **left-packed with 52px of authored slack at its end** (368 of content in a 420 box — don't mistake the slack for a missing column on a re-pull); 220 = that group less Role 100, both 24 gaps and Status 100, plus the 24px right inset. Fixing those anchors Role to x=646, Status to x=770 and the Joined text to x=894 at the authored 1090 — all three verified exact in header and body. The User column absorbs the justify-between slack (Figma's header first cell is authored 208 + 65px emergent gap; code puts Organisations at x=362), the same call all four siblings document. Header **48** (`th` py `space/5`), row **90.5** (= Figma's 90 + the 0.5px hairline — UserTag 50 + `td` py `space/6`, same as `UsersTable`). The header's authored "Users showing 1-10 of 32" is **data, not the column name** — default heading is "User"; the Default story passes the range via `headers.user`. Same `<table>` semantics as the siblings (real `thead` + `th scope="col"` + visually-hidden `<caption>` defaulting to "Users", `null` to omit), UA `padding: 1px` reset, hairlines bottom/left/right only, seams 0, bottom corners mirror the header's 12px. Verified light (header #f3f3f2, hairline #ededed, pill emerald #147d5c/white, UserTag 207.8×50 at the 24.5px inset → 32.5px avatar offset) + dark (header **#545452**, hairline #545452, white text, brand pill → **lime #97F881 / ocean text** — the Pill's own dark resolution); axe **0 violations on all three stories in both modes** (the MultipleUsers dark run first reported `color-contrast x3` — the documented frozen-transition artefact of the hidden Browser pane, gone with `*{transition:none}` injected; not a real failure) |
| `Pagination` | ✓ | `Components/Pagination/Default`, `…/Playground`, `…/RunShapes`, `…/ShortRanges`, `…/SiblingCount`, `…/Disabled` | `781:3797` ("Total page footer nav", symbol `781:3798` "Property 1=Default"; added 2026-08-04 — **renamed** from the Figma label, the same call `UserMenuCard` made, because `Pagination` is what a consumer will search for). **Pure composition — no new tokens.** The prev/next CTAs are `Button variant="ghost" size="sm" round iconOnly="dropdown-arrow-left\|right"` **verbatim**: Figma's `space/3` 8px padding around a 14px `icon/size/onButton-sm` glyph is 30×30 at `radius/full` on `button/ghost/bg`, which is exactly what that Button combination already renders — no bespoke button. **The frame was re-authored mid-build — always re-pull before touching this one.** It first shipped as **154×30** with the numbers in **one text node** separated by two literal spaces (6.44px at `body/sm`), which gives page "1" a **4.69 + 6.44 = 11px** pointer target, under the 24px WCAG 2.2 SC 2.5.8 (AA) wants. Raised it; **the designer re-cut the run the same day** (2026-08-04) as five **24×30 cells** at `space/0` (`781:3825`/`3826`/`3830`/`3833`/`3836` inside the row `781:3829`), taking the symbol to **204×30**. Worth keeping for the next time this comes up: **12px of separator does not fix it** (~19px target) — and the spacing *exception* needs adjacent centres 24px apart, i.e. an ~18px separator for a "1" beside a "2", which is the same visual spread in a **wider** frame (208) and stays valid only as long as the glyph widths cooperate. Fixed cells satisfy the criterion outright. **The ellipsis gets a cell too** — it is not a target (`aria-hidden` `<li>`, no button) and code initially left it at its natural 15.54px, but the frame sizes it 24 like the rest, so the run stays on a strict 24px grid; Figma wins. The old 6.44px separator survives as **cell padding** (`--pagination-page-gap`): invisible while a number is narrower than 24px, load-bearing past it — a 3-digit "250" cell is 30.66. **`…` (U+2026) and `...` measure identically** in this font — both 9.1px at 14px — so the single glyph is a free swap for Figma's three periods. Colour split is Figma's: current page `text/primary`, everything else (including the ellipsis) `text/secondary` — **not** the `text/disabled` the frame names, which resolves to the same primitive (neutral-75 light / neutral-25 dark) so it is visually identical, but would follow the wrong token if the designer ever splits disabled from secondary. Verified: **204.00×30**, run **120**, five **24×30** cells, gaps 12, CTA 30×30 + 14×14 glyph, type 14/20; every target ≥24×24 with zero overlap at 1-, 2- and 3-digit page numbers; axe **0 violations in both modes** across all six stories |
| `InvitePopup` | ✓ | `Components/InvitePopup/Default`, `…/ReadyToSubmit`, `…/WithError`, `…/Unavailable` | `789:2839` ("Property 1=Variant2" of the "Agent block editing" set `697:4102`, added 2026-08-06) plus the labelled full-width dropdown composition `789:3091` (closed `789:3090` / open `789:3089`). **Ships as a sibling of `AgentBlockEditing`, not a variant prop** (per Jens, 2026-08-06) — the two variants share a shell but have disjoint fields and submit payloads, so the shell CSS is restated (the sibling-tables precedent). **Pure composition — no new tokens**: `Input` (email; the frame's example text was re-authored to the placeholder variant `color/input/placeholder` by the designer 2026-08-06, so the component's native placeholder matches exactly), `Dropdown` at `width="100%"` (its 8/16 trigger padding, open `border/focus` stroke and full-width window are the component's own — zero Dropdown changes needed), ghost + primary md `Button`s at `space/7` 24px. Shell: `radius/xl` 12, padding + gaps `space/9` 40, header h5 + body/sm at 4px; org caption and helper are body/xs at the Input label geometry (12px insets), helper **text/primary as authored** (`789:3116`) — deliberately darker than Input's muted hint. The `Dropdown`'s `label` doubles as trigger text and accessible name ("Choose an organisation"); the visible caption is decorative — the Items-selector precedent. **Two divergences, both agreed 2026-08-06**: submit label defaults to `"Invite"` while the frame still carries the sibling variant's "Add and preview" (designer to re-author), and the CTA sleep gate is **completeness** (both fields hold a value) where `AgentBlockEditing`'s is differs-from-default — an invite needs both, so change isn't the right signal. Verified: root 628 in the story wrapper (fills container), trigger 548×(8/16) 0.5px `border/default`, email field 42px, panel 12/40/40/24 all measured; `typecheck` + `lint` exit 0 (2 pre-existing prototype warnings); axe **0 violations in both modes** across all four stories |

| `Breadcrumb` | ✓ | `Components/Breadcrumb/BothLevels`, `…/WithLinks` | `787:2721` ("Bred crumb" — layer-name typo, renamed in code; the `SuccessBadge`/`Pagination` call. Added 2026-08-10 — a component set with two variants, `Property 1=2` `787:2720` / `=3` `787:2722`, which are just trail lengths; generalised as `items`, last item = current page, empty renders `null`). Crumbs + "/" separators in `body/xs` `text/tertiary`, the current page in `label/sm` (12/16 **Medium** — the weight-only body/xs↔label/sm split the tables document) `text/primary`, everything `space/3` 8px apart on one 16px line. **Pure composition — no new tokens.** Structure is the WAI-ARIA breadcrumb pattern: `<nav aria-label>` (default "Breadcrumb") + `<ol>`, `aria-current="page"` on the last crumb, separators `aria-hidden`; the `separator` prop swaps the "/" glyph. Figma authors static text only, so interactivity is code-side: `href` → `<a>`, `onClick` alone → fully-reset `<button>` (16px — no line inflation), neither → the authored plain `<span>`; interactive crumbs get a hover/focus-visible **underline** (no hover is authored; minimal affordance, documented divergence) and NO custom focus ring per the Planned global-ring rule. **Two breadcrumbs on one page need distinct `aria-label`s** — same role + same name trips axe `landmark-unique`; both stories pass distinct labels to show the knob. Verified: 108.3×16 / 160.5×16 rendered vs Figma's authored 110×16 / 163×16 (glyph-advance delta; the component hugs its text), every gap exactly 8.00, colours token-exact in both modes (light `#545452`/`#1d1d1b`; dark ancestors neutral-50 `#8A8A89`, current white); axe **0 violations in BOTH modes** on both stories (dark shipped with the known `text/tertiary` AA failure — `#8A8A89` = 3.61:1 — for a few hours; Jens re-pointed the Dark alias to neutral/25 `#C1C1C1` = 6.93:1 the same day, pulled in via the 2026-08-10 library sync). **Verification gotcha (new):** the embedded Browser pane can report `window.innerWidth === 0` right after `preview_start` — every block then lays out at min-content width and text wraps, which read as a 32px-tall wrapped crumb until the viewport was explicitly resized (`resize_window` 1280×800); check `innerWidth` before trusting any measurement |

| `IdNumber` | ✓ | `Components/IdNumber/Default`, `…/CustomLabels` | `810:3128` ("Id number component" — renamed, the usual call; added 2026-08-10 — one `Property 1=Default` symbol `810:3127`, 268×24). The value in `label/sm` (12/16 Medium) `text/secondary` + `space/3` 8px to a **30×24 ghost copy CTA** — the frame nests instance `604:2094`, the same small ghost button ToggleOptionChat's pencil renders (8/4 padding, 4px radius, `button/ghost/bg`, hover → `bgHover`, 14px glyph at `icon/size/onButton-sm`), so the CSS restates that `.editButton` box verbatim. **Pure composition — no new tokens.** The glyph is the existing `copy-link` icon (generated from the very "Copy link" symbol the frame nests) tinted `button/ghost/text` — the instance carries a stray `brand/black` binding, the same Figma inconsistency the Sidebar notes document (near-identical in light, wrong in dark — brand/black doesn't flip). **Two authoring quirks flagged at build time:** the CTA corner radius bound a rogue variable named `Radius` (RESOLVED 2026-08-10 same day — see the authoring-quirks entry: it was a **remote** variable from a disconnected library, not a local primitive; 9 CTA mains re-bound to `radius/md` via `use_figma`, zero refs remain), and no hover/tooltip state is authored on the composed component. Behaviour is code-side (Figma ships one static state): click writes `value` via `navigator.clipboard` (silent no-op if unavailable — no fake success), tooltip (`TooltipTrigger` top/sm, the ChatInput-button idiom) flips `copyLabel` "Copy ID" → `copiedLabel` "Copied" for 1.6s, a visually-hidden `role="status"` region announces it, `onCopy` fires. Value renders `white-space: nowrap` as authored — the component hugs; the consumer truncates. Verified: 267.5×24 rendered vs authored 268×24 (glyph advance), gap 8.00, CTA 30×24 r4, icon 14×14, light `#545452`/white/ocean vs dark `#C1C1C1`/`#343432`/white all token-exact; copy → clipboard receives the UUID, tooltip flips and reverts, status announces then clears (probe raced the 1.6s timer once — wait past it before declaring a revert bug); axe **0 violations on both stories in both modes** |

### Behaviour beyond Figma

- **`RubricBlock` — rubric score descriptor (Figma "Rubric block" `637:5159`,
  added 2026-07-08; the layer was "Frame 3470" at first pull, the designer
  named it same day — code renamed `RubricScore` → `RubricBlock` to match).**
  A score value + name line (`label/sm` Medium 12/16, 2px gap, the value in a
  **fixed 14px column** so 1- and 2-digit scores keep names aligned) over a
  wrapping description (`body/xs` Regular 12/16), 8px apart, all
  `text/primary` (mode-aware — white in dark, verified). Hugs content by
  default; the Figma instance is 88px wide — set width on the consumer to
  control description wrapping. `description` is optional (score line only).
  Verified 88×72 vs the symbol, axe 0 violations. (Sample copy: the Figma
  symbol says "Candidate don't have this criteria" — the designer confirmed
  "doesn't" on 2026-07-08 and all story/prototype copy now uses it; update
  the Figma text when convenient.)

- **`PageLoader` — full-page loading view (no Figma frame; added 2026-07-14).**
  Centres a `LogoLoop` (`size="lg"` 40px default — the standalone-loop
  convention — forwardable via `size`/`speed`) on `bg/default`, filling the
  viewport (`min-height: 100dvh`, `100vh` fallback). Promoted from the
  identical `LoadingPage` both prototypes hand-rolled; both now consume it
  (their local `LoadingPage.module.css` files are deleted — note login-flow's
  loader dropped 4xl → lg in the process, aligning it with the 2026-07-02
  convention). A11y: root is `role="status"` with a visually-hidden `label`
  (default "Loading") announced by screen readers; the logo itself is
  decorative. `overlay` renders it `position: fixed; inset: 0; z-index: 1000`
  over existing content (route transitions) instead of in-flow. Optional
  `children` render under the logo (16px gap) for a short status line.
  **Mode-aware with no new tokens** (dark bg → neutral-90 `#343432`,
  verified). Verified: geometry/tokens in both modes + axe 0 violations on
  all three stories.

- **`SuccessBadge` — circular success badge (Figma "Cuccess component"
  `590:1938`; typo for "Success" corrected in the code).** A `button/primary/bg`
  circle (emerald → lime in dark) with `space/3` (8px) padding around a 14px
  glyph (`icon` prop, defaults to `check`) that inherits `button/primary/text`
  via currentColor (white → dark) plus a subtle `0 4px 2px` drop-shadow whose
  colour is the mode-flipping `--color-shadow-glyph` token (brand-black-based in
  light, brand-white-based in dark, 16% opacity — so in dark it reads as a soft
  white glow rather than an invisible black shadow) → 30×30. Decorative by
  default (`aria-hidden`); override for standalone use. **Mode-aware.** Composed
  by `PopupMessage` (the Figma popup's badge is an instance of this component).

- **`PopupMessage` — success notification card (Figma "Popup message"
  `590:2722`).** A horizontal card (`bg/default`, 0.5px `border/default` —
  re-pulled 2026-07-23, was 1px; same pull confirmed title h5 18/26 +
  message body/sm 14/20 already matched,
  `radius/lg` 8px, padding `space/7`/`space/9` **24/40**, `inline-flex`):
  a `SuccessBadge` (composed), then a text column (fixed 360px, `space/2` 4px
  gap) — a `title` (`heading/h5` DemiBold 18/26, defaults to "Success!") + a
  message line (`children`; `body/sm` = **14/20 Regular**). When `onClose` is
  set, a trailing transparent `x` icon button (24px, `icon/default`, `closeLabel`
  defaults to "Dismiss") renders 40px (`space/9`) to the right. Root is
  `role="status"` so the message is announced. **Mode-aware with no new tokens**
  — verified in both modes (light: bg #fff / border #e2e2e2 / emerald badge /
  #1d1d1b text; dark: bg #343432 / border #545452 / lime badge / white text) +
  axe 0 violations. The card draws itself; positioning (inline vs fixed toast)
  is the consumer's job — the Playbooks prototype floats it as a bottom-centre
  deploy toast. **2026-06-30 update** (`590:750`): vertical padding tightened
  32→24, message restyled 16/20 Medium → `body/sm` 14/20 Regular, and the badge
  extracted into the standalone `SuccessBadge`.

- **`SegmentedToggle` — segmented single-select control (Figma "Toggle of
  content" `532:2625`).** A neutral-10-filled active segment on a neutral
  (`neutral-2-5`) track, 2px track padding, 4px radius, segments 100px wide by
  default (`segmentWidth` prop; pass `null` to hug content). Built generically
  (2+ `options`), controlled (`value`) or uncontrolled (`defaultValue`, defaults
  to the first option). Implemented as a `radiogroup` with roving focus
  (Arrow/Home/End move + select, click selects) — same pattern as `OptionList`.
  Root is `inline-flex` (hugs content); segments are `flex: 0 0 auto` so the
  fixed width holds — note that dropping it into a **flex column** parent
  blockifies + stretches it, so set `align-items: flex-start` on such a parent
  (the Variants story does). **Changes in dark mode** (Figma `532:2625` has a
  dark resolution): the `[data-theme=dark]` block re-points the three
  `--color-toggle-content-*` tokens — track → `neutral-75`, active segment →
  `brand-ocean` `#02271F` (was `green-forest` until 2026-10-07), text → `brand-white`. Light is track `neutral-2-5` / segment
  `neutral-10` (`#E2E2E2` — changed from `green-pistache` `#CBE8C5` on 2026-07-01
  via MCP sync, node `142:1638`) / text `brand-ocean`. Verified in both modes
  (computed + screenshot): 204×28px, all tokens match Figma, axe 0 violations.

- **`Modal` — centred dialog (Figma "Company guidelines popup" `550:2277`).**
  Portals a scrim (`color-mix(var(--color-bg-inverse) 45%, transparent)` — ocean
  `#02271F` @45% in light, white @45% in dark; semantic + mode-aware, replaced a
  hardcoded `rgba(2,39,31,.45)`) + rounded (`radius/2xl`) white panel (default 900×810,
  `width`/`height` props) with a fixed `header`, a scrollable body (`children`
  in a `ScrollArea` — `size="default"` 4px **forest** thumb, `--scrollarea-inset:
  space/3` 8px so the bar sits in a gutter rather than flush + clipped by the
  panel radius; matches Figma `478:7193`. Was `size="thin"` flush, which read as
  hidden), and a fixed `footer`. `contentWidth` centres the
  body/footer columns (the popup uses 642 → ~128px gutters on the 900px panel;
  the header spans full width). Contents are **composed**: the popup is
  `PreviewHeader` (with `onClose` → Approve + X) + `GeneratedSection`
  (generating) + `ChatInput` (`hideRecord`) — see the story. A11y:
  `role="dialog"` + `aria-modal`; focus moves into the panel on open and is
  restored on close; **Tab is trapped** (wraps at edges); **Escape** and
  **scrim-click** close (toggle via `closeOnEscape`/`closeOnOverlayClick`); body
  scroll is locked while open. Pass `aria-label` (or `aria-labelledby`) — the
  popup uses the header title. Verified: dialog semantics, focus-in/restore,
  Escape + X + scrim close, axe 0 violations.

- **`PreviewHeader` — `onClose` close button.** When `onClose` is set, the
  header renders a trailing ghost X `Button` (`iconOnly="x"`, `closeLabel`
  defaults to "Close") at the far right — the Figma "Close pop up" (`544:1513`)
  used by the Modal header. No-op when omitted (the standalone header has none).

- **`GeneratedSection` — streamed content section (Figma "Component 1"
  `550:1676`).** A `state` prop: `generating` composes `ThinkingAgent` with
  `typewriter` on — the `generatingLabel` (e.g. "Generating rules for about the
  role…") types out **once** and holds (static label, no `tasks` → no cycling),
  with the shimmer sweep; `content` (default) renders a `title` (`accent/default` — DemiBold
  16/20, composed from primitives since accent has no font token) + body
  `children` (`body/default` — 16/24), 2px gap. Full-width (Figma sits in a
  642px column). Named for its role; the Figma layer is just "Component 1".
  Figma "Frame 18" (`550:1724`) is just a column of these in the generating
  state, 24px apart — captured as the `GeneratingList` story, not a separate
  component (it's pure composition; stack with a `gap: 24px` flex column).

- **`JobDescriptionWindow` — preview panel (Figma "Jobdiscription window"
  `501:2962`).** White rounded (`radius/2xl`) surface that fills its container
  (give it a constrained height) with a `state` prop: `ready` wraps the body in
  a `ScrollArea` (thin scrollbar); `thinking` centres an animated `LogoLoop`
  (`size="lg"` 40px — changed from 60px on 2026-07-02: standalone logo loops
  are always `lg`; `role="status"`); `empty` centres a prompt ("Please select role to see
  preview", `heading/h5`, overridable via `emptyLabel`). `title`
  (`heading/h2`, rendered `<h2>`) + `subtitle` (`body/xs`) are explicit props;
  the body is freeform **prose** via `children` — the `.prose` styles map
  `<h3>` → section heading (18/26), `<h4>` → sub-heading (16/22), `<p>` →
  `body/default` (16/24), and `<ul>/<li>` bullet lists, so the consumer can
  drop in rendered markdown. The centred content column is `max-width: 642px`
  (→ the ~102px Figma gutters on the 847px panel).
  **"Interview plan" variant (`637:5377`, added 2026-07-08; the duplicate
  "Variant5" `640:2205` was deleted from Figma the same day):** three
  additions cover it. (1) A **`toolbar` slot** above the
  title inside the scrollable column — 48px (`space/10`) to the content below
  (content gap 24 + `.toolbar` margin 24); the variant puts the hug rounds
  `SegmentedToggle` there. (2) **`contentWidth` prop** — the variant authors a
  **672px text column** (vs the classic 642 outer); the number passed is the
  true text width (side paddings added on top); omit for the unchanged
  default. (3) Prose additions: `<p data-goal>` renders the "(Goal: …)" line
  as body/sm 14/20 flush under its `<h3>` (via `h3:has(+ p[data-goal])`
  killing the heading margin) with 24px to the body — **these rules must stay
  AFTER the generic `.prose :where(p)` rule in the CSS; `:where()` zeroes
  specificity so source order decides** (learned the hard way: the goal line
  rendered 16/24 until moved). Also `h3:first-child`/`h4:first-child` drop
  their top margin so sections can stack in consumer wrapper divs (the story
  stacks sections in a 48px-gap column, prose + `ScoringRubric` 24px apart
  inside each). Story `Components/JobDescriptionWindow/InterviewPlan`
  replicates the Figma content — verified (672px column, 48px toolbar gap,
  goal 14/20 flush, two rubric legends) + axe 0 violations.

- **`ScrollArea` — scrollable viewport is now keyboard-focusable.** The
  viewport gets `tabIndex={0}` **only when it actually overflows** (a scrollbar
  is shown), so keyboard users can scroll with arrow keys — clears axe's
  `scrollable-region-focusable`. Non-scrolling instances add no tab stop.
  Applies to every `ScrollArea` consumer (Dropdown scrolling, JobDescriptionWindow…).
  **Gutter inset:** the track/thumb can be pulled in from the edge via the
  `--scrollarea-inset` CSS var (default `0` = flush, unchanged for existing
  consumers). **2026-07-08:** per-side overrides `--scrollarea-inset-edge`
  (distance from the hugged edge) and `--scrollarea-inset-ends` (inset at the
  bar's two ends) — both fall back to `--scrollarea-inset`; added for the
  Dropdown scrolling window (4px edge / 8px ends per Figma `215:243`). `JobDescriptionWindow` sets it to `8px` (`space/3`) and uses
  `size="default"` (4px) so the forest thumb sits in the right gutter rather
  than flush + too thin against the rounded panel edge — matches Figma
  `501:2961` (verified: 4px thumb `#124035`, 8px inset, axe clean).

- **Text-field strokes (2026-06-17; `Input`/`Textarea` revised 2026-07-15).**
  Base rule across the text fields: **resting/empty = `border/default`
  `#E2E2E2`; disabled = `border/subtle` `#EDEDED`; the moss `border/focus`
  (`#659A7E` light / leaf dark) marks the ACTIVE stroke** (it lives on the
  component; it is NOT the planned global focus *ring*). When "active"
  applies now differs by component, matching each Figma frame:
  - **`Input`/`Textarea` (`266:1116`, re-pulled 2026-07-15): moss is
    FOCUS-ONLY.** The designer re-bound "State=Filled" (text entered,
    unfocused — `266:1164` small / `266:1127` large) back to
    `border/default`; only the "Focus editing" states keep `border/focus`.
    Code is plain `:focus-within` — the old `.filled` content-observer class
    (a non-invasive value tracker added 2026-06-17 so static filled states
    read moss) was DELETED from both components. Verified: filled+unfocused
    `#E2E2E2`, focused `#659A7E`, blur reverts, disabled unchanged.
  - **`SearchBar` (`431:1045`) + `ChatInput` (`330:1503`): unchanged** —
    their frames still bind `border/focus` on the has-content states
    (checked `431:1064` "TApplied" on 2026-07-15: still moss), so
    `SearchBar.filled` (from `hasValue`) and `ChatInput.active`
    (`hasText || recording || hasAttachments`) keep the moss stroke when
    filled-but-unfocused. If the designer re-authors those frames the same
    way, mirror the Input change there.
  - `SearchBar` typed-text colour stays `border/strong` `#545452` (that's
    text, not stroke).

- **`SearchBar` — `fullWidth` prop + search-input hygiene.** `fullWidth` makes
  the bar fill its container (`display:flex; width:100%`) instead of the
  standalone 320px — used in the "Model & data" `AgentBlock` body so it aligns
  with the `OptionList` below it (Figma `494:928` is `w-full`); default off, so
  the standalone 320px is unchanged. Also: search queries aren't prose, so the
  `<input>` defaults to `spellCheck={false}` + `autoComplete`/`autoCorrect`/
  `autoCapitalize="off"` (set before `{...rest}`, so consumers can override) —
  kills the browser's red spell-check squiggle on typed search text.

- **`AgentBlock` — collapsible config card (Figma "Agent blocks" `488:1325`).**
  Borderless/transparent shell (24px padding, 20px header→body gap per Figma —
  the body's direct children are also 20px apart) with a header (title `accent/sm`
  + optional `info` tooltip icon + chevron) that toggles a slotted body. Chevron
  is `dropdown-arrow-right` when closed, `dropdown-arrow-up` when open. Both the
  title and the chevron are toggle `<button>`s (whole heading clickable); the
  `info` icon is its own tooltip button kept *outside* the toggle buttons (no
  nested interactives); its tooltip is `size="md"` (normal — 14/18, was `sm`) so
  longer help copy reads comfortably. Controlled (`open`/`onOpenChange`) or uncontrolled
  (`defaultOpen`). When open, the body (`children`) and/or `footer` render inside
  one region carrying the `bodyId` the toggles control — so a footer-only variant
  (no `children`) keeps `aria-controls` valid and adds no empty body box. The
  Figma body types are **composed**, not baked in: Job post = a 4px-gap
  stack of `ToggleOptionChat`; Interview types = full `ToggleOptionChat` rows +
  add button; Scoring rubric = rubric-selector `Dropdown` + toggle-less rows;
  Make it yours = `ChatInput` (`hideRecord`). (Model & data — `SearchBar` +
  `OptionList` — was retired from the frame 2026-07-08; see the pull bullet
  below.)
  **Job post → add new field (Figma `605:2847`).** Composed in the `JobPost (add
  field)` story: the rows are `editable` `ToggleOptionChat` (inline pen-rename);
  an "Add field" ghost `Button` (`iconOnly="add"`, right-aligned, 20px below the
  list) appends a new row with `defaultEditing` so it opens straight into the
  "start typing" state, and reveals a guidelines `ChatInput` (`hideRecord`,
  placeholder "Add guidelines to ensure every job post meets your company's
  standards on this field…") 4px below the list; sending closes it. The
  field-list state lives in the consumer, not the component. The Make-it-yours **uploaded/saved** state
  (Figma "uploaded info" `503:2475`) is footer-only — no input box — a
  "Customisation saved" status + ghost **Edit** (`ai-edit`) and **Remove**
  (`erase`) icon buttons (tooltips). All colours are existing mode-aware tokens.

- **`ScoringRubric` — rubric legend (Figma "Scoring Rubric" `637:5400`, added
  2026-07-08; variants "2-5" `637:5399` / "6-10" `637:5398`).** A heading/h6
  title ("Scoring Rubric", `title` prop, `null` to omit) over rows of
  **`RubricBlock`s** separated by vertical hairline dividers — **0.5px
  `currentColor`** (the Figma vector strokes literal `#1D1D1B` = text/primary's
  light value; currentColor makes it flip to white in dark, verified), 12px
  gaps, 20px root gap. `items` chunk into rows of `perRow` (default 6);
  **overflow rows right-align under the trailing columns** (the "6-10" variant
  wraps 11 blocks as 6 + 5 with scores 6–10 under columns 2–6) via leading
  spacer + divider pairs whose widths copy the matching first-row column, so
  columns stay aligned. `overflowAlign` (added 2026-07-08 for the Playbooks
  Interview Kit editor): `"start"` skips the spacers so overflow rows continue
  from the first column, a **number** renders that many leading blank columns
  (clamped so the row never exceeds `perRow` — the editor passes `1` so the
  overflow row starts under the "1" column); the default `"end"` stays
  Figma-faithful. Per-item `width` (default 88; Figma uses 100 for the
  last two columns of a full row). Read-only display counterpart of the
  `AgentBlock` "Scoring rubric" editor body. Verified vs Figma (title 16/22
  DemiBold, 6+5 layout, spacer 88, aligned columns, divider 0.5×72) + axe 0
  violations.

- **`AgentBlock` — 2026-07-08 pull of `488:1325`: two new block types, Model &
  data retired.** The frame now has four types: Job post, **Interview types**,
  **Scoring rubric**, Make it yours.
  - **Interview types** (`494:740` opened / `494:734` closed / `629:3253`
    add-new-field) **re-authored from the old "Model & data" symbol** — same
    node id, completely different body: full `ToggleOptionChat` rows (drag
    handle + editable title + toggle; Culture Add is the off example) + a
    right-aligned "+" ghost button. The add-field state appends a row in edit
    mode **with a remove X** (row `629:3429` nests the RemoveButton — unlike
    the job-post add-field, which has no X) and reveals the guidelines
    `ChatInput` (`629:3430`; Figma reuses the job-post guidelines copy
    verbatim). Pure composition — captured as the interactive
    `Components/AgentBlock/InterviewTypes` story (add → editing row + X +
    guidelines box; remove X deletes the row and closes the box; verified +
    axe clean). The **ModelAndData story is kept but marked legacy** (the
    SearchBar + OptionList composition still exists in consumers; it just no
    longer has a Figma source).
  - **Scoring rubric** (`632:4272` opened / `632:4266` closed — Figma layer
    name "Rubric optoins", typo): a `label/default` "Select number of scoring
    options" row with the **hug rubric-selector `Dropdown`** justify-between,
    then one **toggle-less** editable `ToggleOptionChat` per score 0…N
    (defaults "0 Non existing" … "5 Excellent"). Required two `ToggleOptionChat`
    additions (below). Interactive `Components/AgentBlock/ScoringRubric` story:
    the selector drives the row count (extra scores get bare-number labels);
    verified vs Figma (rows px-16 py-12 radius-8, 80×37 selector) + axe clean.

- **`ToggleOptionChat` — `hideToggle` prop + handle-less padding (2026-07-08,
  for the Scoring rubric rows `632:4280`).** `hideToggle` drops the `Toggle`
  (label + edit pencil only; the non-editable title becomes a `<span>` since
  there's no toggle for a `<label htmlFor>` to point at). And `hideDragHandle`
  now also grows the left padding 8 → 16px (`.noHandle`) — the 8px value only
  exists to hug the grip, and the Figma handle-less rows are px-16.

- **`OptionList` — inline single-select list (Figma "Dropdown window" `494:886`).**
  The always-open, trigger-less version of the Dropdown single-select window:
  an elevated bordered box (`dropdown/bg`, 0.5px `border/subtle`, `0 2px 2px`
  shadow, radius 4, padding 16/8/8) of selectable rows, optionally grouped under
  `label/sm` titles (20px between sections, 4px between rows). Reuses the
  `menuItem/*` token visuals (snow default, neutral-10 hover, forest + white check
  selected) and supports the same `iconLeft` leading icon. Implemented as a
  `radiogroup` with roving focus (Arrow/Home/End move + select; click selects),
  distinct from Dropdown's combobox/listbox popup. Used as the Model & Data
  Choice body (a legacy composition since 2026-07-08 — its Figma symbol was
  re-authored into Interview types).

- **`ChatInput` — `hideRecord` prop (prompt mode).** Added for the "Make it
  yours" agent block: never renders the Record (mic) button — the right control
  is always Send, **disabled until there's text *or* an attachment**
  (`canSend`). `handleSend` also fires with attachments but no text. Existing
  chat behaviour (Record when empty, Send when text) is unchanged when the prop
  is absent.

- **Brand / CTA icons `openai` / `anthropic` / `deploy`.** Monochrome 60×60
  SVGs (`src/Icons/svg/OpenAI.svg`, `Anthropic.svg`, `Deploy.svg`) with
  `#1D1D1B` fills so the generator rewrites them to `currentColor` — the Model
  option rows inherit the row colour (dark on snow, **white on the selected
  forest row**), and Deploy goes white on the primary button. `deploy` is the
  PreviewHeader CTA glyph (replaced the earlier `rocket`). Consolidated
  2026-06-16: removed the duplicate `open-ai` / `antropic` (typo) / `rocket`
  names and fixed `data-sourses` → `data-sources`; canonical names are
  `openai` / `anthropic` / `deploy`. **Note:** Anthropic art was authored with
  `#181818` — normalised to `#1D1D1B` so the currentColor rewrite catches it
  (the generator only rewrites `#1D1D1B`/`#000`/`black`). Keep that in mind if
  re-importing brand SVGs from Figma.

- **`LogoLoop` — default speed 0.75× + `lg` = 40px (2026-07-02).** The
  `speed` prop now defaults to `0.75` (~2.7 s per loop vs the native 2 s) —
  a calmer pace across every consumer (ThinkingAgent, JobDescriptionWindow
  thinking, deploy overlay, LoadingPage). Settled after trying 0.5 and 0.575
  on review. Pass `speed={1}` for the native rate. The `lg` size step
  also changed 48 → 40px (no component passed `size="lg"`, so no visual
  ripple). Verified live via the Lottie instance (`playSpeed: 0.75`) + the
  rendered 40px tile.
  **Storybook pitfall found while verifying:** the react-docgen plugin
  decorates the exported `LOGO_SIZES` const with a `__docgenInfo` property
  (its uppercase name reads as a component), so `Object.entries(LOGO_SIZES)`
  in a story picked up that object and rendered it as a child → the Variants
  story crashed ("Objects are not valid as a React child"). Fixed by mapping
  an explicit key list in the story. Don't `Object.entries()` exported
  consts inside stories.

- **Icon `hiring-decision-documenter` (2026-07-02).** New monochrome SVG
  (`src/Icons/svg/Hiring decision documenter.svg`, `#1D1D1B` → currentColor)
  added for the Playbooks landing page's "Close" section (Agent 2.0 file,
  frame `423:9305`). Registered via `npm run icons:generate` (144 icons).

- **Icons `playbook` + `lightning-bolt` (2026-07-14).** Two new monochrome
  60×60 SVGs (`#1D1D1B` → currentColor) dropped into `src/Icons/svg/` by the
  user. The bolt file arrived as "Lighting bolt.svg" (typo) — renamed to
  "Lightning bolt.svg" before generating so the icon name is `lightning-bolt`.
  Registered via `npm run icons:generate` (146 icons); verified rendering in
  the `Foundations/Icons` gallery.

- **`PreviewHeader` — preview/output header bar (Figma "Header left and right
  blocks" `509:582`; restructured 2026-07-07).** One row, left region (leading
  eye icon + a **title/subtitle column** + optional `control` slot) and a right
  region that is *either* an `action` slot (the "Preview" `497:561` / "tt"
  `509:607` / "agent interview plan" `624:1722` variants — a primary
  Deploy/Approve `Button`) *or* a `status` dot + label (the "Header agent"
  `496:1034` variant — a success dot + "Saved").
  **2026-07-07 restructure:** "Updated 15 min ago" moved from right-side meta
  text into a `subtitle` (`body/xs` Regular 12/16) stacked directly under the
  title (no gap, `justify-content: center`); the `meta` prop is kept as a
  deprecated alias that renders in the subtitle position (the Playbooks
  prototype passes `meta` and picks up the new look unchanged). Same pull added
  the **"agent interview plan" variant** (`624:1722`): two action dropdowns —
  Change role + Change rounds (`501:2915`) — in the left row; `.control` is now
  a 16px-gap flex row, so pass multiple controls as a fragment
  (`Components/PreviewHeader/InterviewPlan` story). Geometry: Figma authors
  py-24 with a **fixed 68px height** (padding visually compressed), so the code
  uses 16px vertical padding + `min-height: 68px` — same rendered box.
  The dot uses `color/button/primary/bg` (per Figma) —
  emerald in light, **Lime in dark**; do NOT use `bg/brand` (it stays emerald in
  dark and is near-invisible on the ocean header). `status`, when set, replaces
  `action`. `icon` defaults
  to the `show` glyph; pass `null` to omit (the agent header has no icon). Root
  is a `<header>` (no banner-landmark conflict inside the story's `<main>`).
  Padding: Figma's left-block variants add 80px right padding (`space/12`) to
  clear the side-by-side agent block on the canvas, but the component keeps a
  uniform 24px (`space/7`) so the bar reads correctly at any width — override
  via `className`/`style` for the exact canvas spacing. CTAs reuse `Button`
  (`primary`/`md`); Deploy uses the `deploy` icon (`src/Icons/svg/Deploy.svg`,
  rewritten to `currentColor` so it inherits the white button text), Approve
  reuses `check`.
  All colours are existing mode-aware tokens, so dark mode resolves with no new
  values (verified 2026-07-07: header bg → neutral-90 `#343432`, title +
  subtitle → white, dot → lime).

- **`Dropdown` — trigger fill + stroke aligned to Figma `182:299` (2026-06-17,
  open-stroke updated 2026-07-07).** The trigger surface matches the canonical
  trigger frame: **stroke** is `color/border/default` `#E2E2E2` at rest and
  **`color/border/focus` (moss `#659A7E` light / leaf `#00A75D` dark) when
  open** (pulled 2026-07-07 from the "Change role" component `501:2915`, node
  `500:2219` — same active-stroke rule as the text fields; supersedes the
  2026-06-17 read of `182:299` where only the chevron flipped). **Fill** is
  `color/bg/default` white in *all* states (was `transparent` default +
  `bg/brand/subtle` pale-green when open — that green-on-open was code-only and
  removed 2026-06-17). The trigger **chevron renders at 20px** (was 16px —
  corrected 2026-07-07 against the `182:303`/`182:340` arrow nodes, which are
  20×20). The dropdown **window** matches `500:2220`: **0.5px** `border/subtle`
  stroke (was 1px) + `0 2px 2px rgba(29,29,27,0.12)` drop shadow (was none) —
  the same elevation `OptionList` (`494:886`) already had. Verified in
  Storybook both modes (light: rest `#E2E2E2` / open moss; dark: rest
  `#545452` / open leaf), axe 0 violations.

- **`Dropdown` — action-dropdown additions for "Change role" (`501:2915`).**
  Three changes let the existing single-select `Dropdown` cover the header's
  "Change role" control: (1) a `size` prop (`sm` default = label/sm 12px filter
  trigger; `md` = label/default **14px** trigger — **superseded 2026-07-08:**
  the trigger is 14px at every size and `size` is a deprecated no-op, see the
  2026-07-08 bullet above); (2) a `staticLabel` prop —
  the trigger keeps showing `label` ("Change role") instead of swapping to the
  picked value, i.e. an *action* dropdown rather than a *value* dropdown; and
  (3) the selected single-select row now always shows a trailing `check`
  (forest `menuItem/bgSelected` `#124035` row, white glyph) on the right —
  matching Figma menu-item `215:170`. Use as
  `<Dropdown size="md" width={194} staticLabel label="Change role" … />`
  (Figma instance width is 194px). **2026-07-07:** the Figma component grew a
  `Type` variant axis — `Role` (`501:2914` closed / `501:2913` open) and
  `Rounds` (`624:1663` / `624:1665`, "Change rounds" + "1 round"…"6 rounds").
  Rounds is pure content — no code change; captured as the
  `Components/Dropdown/ChangeRounds` story. Same pull also surfaced the
  open-trigger moss stroke, the 20px chevron, and the window 0.5px stroke +
  shadow (see the trigger note above).

- **`Dropdown` — 2026-07-08 pull of `182:299`: trigger label unified to 14px,
  number-dropdown variant, type-to-filter states.** Three changes from the
  canonical trigger component:
  (1) **Trigger label is `label/default` 14/18 Medium at every size** — the
  component no longer references `label/sm` anywhere (was 12px on the base
  filter trigger). The `size` prop is now a deprecated no-op (`sm`/`md` render
  identically); kept for API compat, existing `size="md"` consumers (ChangeRole
  stories, Playbooks editor) are visually unchanged.
  (2) **`hug` prop — "number dropdown" variant** (`632:3150` closed /
  `632:3154` open): the trigger hugs its content with an **80px min-width**
  (vs the 120px/160px text trigger), same 8/16 padding, 12px gap, 20px chevron
  and rest/open stroke rules. For compact numeric values ("10"). Ignores
  `width`. Story `Components/Dropdown/NumberDropdown`.
  (3) **`searchable` prop — type-to-filter** ("Open start typing" `483:545` /
  "Open typing" `483:977`): when open, the trigger swaps to a borderless
  `<input>` styled identically (the moss `.open` stroke carries over); typing
  filters options/sections case-insensitively on the label (empty sections
  drop out); a printable key on the closed focused trigger opens + seeds the
  query. The input follows the editable-combobox pattern: `aria-autocomplete=
  "list"` + `aria-activedescendant`; Arrow keys move the active row, **Enter
  picks, Space types**, Home/End move the caret. Because the trigger button
  unmounts while the input is shown, close-refocus goes through a
  `refocusTrigger` ref flag + effect (pick/Escape set it; the button gets
  focus after it remounts). The query clears on close. Note `.trigger` now
  sets explicit `box-sizing: border-box` — the searchable-open trigger is a
  `<div>`, which doesn't get the UA button default (without it the div
  rendered 33px wider than the button). Story `Components/Dropdown/Searchable`.
  All colours are existing mode-aware tokens — verified both modes (dark: bg
  neutral-90, rest stroke `#545452`, open stroke leaf, white text/caret) +
  axe 0 violations on both new stories.
  **Same-day re-pull of the window (`215:243` "More than 8"):** the
  single-select scrolling window was re-authored — **300px TOTAL height**
  (was 300px content + 16px paddings = 332), padding `8px / right 4px`
  (was 16/12/16/16), the 2px scrollbar sits **4px in from the right edge,
  inset 8px at both ends** (284px bar), 4px gap to the rows; and the scrolling
  window's **min-width dropped 120 → 80px**, so the number dropdown's menu hugs
  its 80px trigger. Implemented as `.menuScrollTight` (applied to single-select
  scrolling only — the **multi**-select scrolling window keeps the legacy
  16/12/16/16 geometry, it's a code-side extension of the padding-16 multi
  window `254:708`, verified unchanged) + `.menuScrolling` (min-width 80) on
  the menu. The scrollbar offsets needed per-side inset control, so
  `ScrollArea` grew `--scrollarea-inset-edge` / `--scrollarea-inset-ends`
  vars — both fall back to the existing `--scrollarea-inset`, so
  JobDescriptionWindow etc. are unaffected. Non-scrolling ("Less than 8") and
  "Title" window variants re-checked against the pull: unchanged (padding 8 /
  gap 4; 16-top/8/8 + 20px section gaps; 0.5px `border/subtle`; `0 2px 2px`
  shadow; `body/xs` rows; snow/forest scrollbar tokens all current).
  **"Rubric selecter" (`632:4069`, closed `632:4067` / open `632:4068`,
  added 2026-07-08):** a score picker — the 80px hug number trigger + the
  300px scrolling window with values 2–10 (9 options > 8 → scrolls), default
  5, forest selected row + 12px check. Pure composition of the above — no
  code change; captured as `Components/Dropdown/RubricSelector` (same
  treatment as ChangeRounds). Note the Figma layer name typo ("selecter")
  and a leftover placeholder in row 10 ("10 goes here"). Verified vs Figma:
  triggers 80×37 rest/open strokes, window 80×300, scrollbar 2×284 at 4px
  from the edge, axe 0 violations.

- **`Dropdown` — single-select leading icons + token audit (`215:161` /
  `215:243`).** Verified the single-select menu item against the canonical
  frames (2026-06-16): all `menuItem/*` and `scrollbar/*` token values are
  current — `bg` snow `#f2f6f2`, **`bgHover` neutral-10 `#e2e2e2`** (changed from
  pistache `#cbe8c5` on 2026-07-01 via MCP sync, node `182:276`), `textHover`
  `#1d1d1b`, `bgSelected` forest
  `#124035`, `textSelected` white, scrollbar track snow / thumb forest. Added
  the `iconLeft` variant: `DropdownOption.icon?: IconName` renders a 16px leading
  glyph (8px gap) before the label in single-select rows. The icon uses
  `currentColor` so it inherits the row colour — dark on default/hover, **white
  on the selected forest row** (verified). Story: `Components/Dropdown/WithIcons`.

- **`Dropdown` — titled sections (Figma 215:243 "Title" window).** Optional
  `sections?: DropdownSection[]` (`{ title, options }`) renders grouped rows
  under label/sm Medium 12/16 headings — window padding `16/8/8`, **20px
  (`space/6`) between sections**, 8px title→items gap, 4px between items.
  Single-select only; takes precedence over `options` and disables
  scrolling/columns. Selection + keyboard nav (Arrow/Home/End/Enter) run across
  the **flattened** option list, so option ids/active-descendant stay sequential
  across groups. ARIA: each section is a `<li role="presentation">` wrapping a
  `<ul role="group" aria-labelledby>` (NOT `<li role="group">` — that trips
  axe's `aria-allowed-role`). Story: `Components/Dropdown/Sections` (axe clean).

- **`PlaybookOption` — selectable card, `featured` / `small` variants.**
  Mirrors Figma "Playbook option blocks" (`512:2131`). Renders a
  `<button>` with a circular icon badge + title + description.
  **`featured` redesigned 2026-07-02 (gradient cards):** brand-gradient bg,
  white text (`card/text` → brand-white), leaf badge (`card/iconBg/default`)
  with a white glyph (`card/iconFg`); on hover the gradient **rotates a half
  turn** (90deg → 270deg over 300ms ease — the angle lives in a registered
  `@property --pb-gradient-angle`, which is what makes it interpolable;
  browsers without `@property` support snap straight to the flipped state,
  i.e. the static Figma hover), the badge turns **neutral-75 `#545452`**
  (`card/iconBg/hover`), and a 24px `arrow-right` reveals top-right (always
  in the DOM, `opacity` toggled to avoid layout shift).
  `prefers-reduced-motion` disables the sweep (instant flip).
  A `scheme` prop (`1 | 2 | 3`, default 1) picks the gradient — Figma
  variables `gradient/1` (emerald `#147D5C` → leaf `#00A75D`), `gradient/2`
  (forest `#124035` → emerald), `gradient/3` (ocean `#02271F` → forest).
  **The MCP/REST sync can't serialise Figma gradient variables** (they come
  back empty), so the gradients are composed from primitives in
  `PlaybookOption.module.css` — re-check them by eye when the Figma gradients
  change. The old grey-card tokens `card/bg` + `card/bg/hover` are retired
  (kept in tokens.css for legacy). `small` = white horizontal row,
  **neutral-2-5 `#F3F3F2` badge** (dark glyph — de-greened from frost `#EBF5EB`
  on 2026-07-01), accent/sm title; on hover **bg → neutral-2-5 `#F3F3F2`**
  (was snow), **badge → neutral-10 `#E2E2E2`** (was pastel), and (per Figma
  `523:719`) a **12px `arrow-right` reveals at the
  top-right** — `--card-small-text` (`#1d1d1b`), **absolutely positioned inside
  the right padding (12/12)** so it adds no layout shift and never overlaps the
  text (the text content box ends exactly where the arrow begins). The badge
  glyph is **20px on `featured` (44px circle), 16px on
  `small` (40px circle)** — both with 12px (`space/4`) badge padding. Introduced the first `card/*` tokens — all map to existing
  primitives (`#f3f3f2` = `neutral-2-5`, `#ebf5eb` = `green-frost`, `#c2f4c4`
  = `green-pastel`, `#f2f6f2` = `green-snow`).
  **Dark mode (verified 2026-07-02 by resolving the redesigned symbols in
  dark via the MCP sync):** featured badge → **lime** with an **ocean** glyph
  (`green-lime-hover` on hover); text stays white; the gradient bg itself is
  a Figma gradient variable with no readable per-mode value, so the same
  gradients render in both modes. Small in dark: neutral-90 card /
  `green-moss` badge → **`green-pistache` on hover** (changed from moss,
  pulled 2026-07-02) / white text + glyph, card-hover → `green-forest`.
  The kebab COMPAT forwards (`--card-*`) resolve automatically under
  `[data-theme=dark]`.
  `accent/sm` has no font token, so the small title is composed from
  primitives (`font-size-sm` / `18px` lh / `font-weight-demibold`).

- **`PlaybookOption` — `connector` variant (Figma "Connecters block"
  `678:3775` default / `678:3781` hover, added 2026-07-15).** The featured
  geometry (310px example width, flex-col, 24px gap/padding, `radius/xl` 12,
  44px badge circle with 20px glyph, hover-reveal 24px arrow) in the
  **small-card colour family**: bg `card/small/bg/default` (white →
  neutral-90), badge `card/small/iconBg/default` → `…/hover` on hover
  (#f3f3f2 → #e2e2e2 light; moss → pistache dark), text `card/small/text`,
  title heading/h6 + desc body/sm (featured sizes). A **`footer` prop**
  renders a 16px-gap flex row below the text in both states — the Figma
  block composes a brand `Pill` ("Live") + 20px brand `Icon`s
  (`microsoft-teams`, `zoom`), so the story does too; the row is a slot,
  not baked in (rendered for any variant when set). **Binding quirk:** Figma
  binds the hover *card* fill to `card/small/iconBg/default` (#f3f3f2 light —
  visually identical to `card/small/bg/hover` in light but resolves to MOSS
  in dark, i.e. the badge colour); code uses `--card-small-bg-hover` instead
  so dark hover follows the established small-card forest — flag to the
  designer (see TODO). No new tokens. Verified vs Figma (geometry + all
  colours, hover via :hover/:focus-visible, dark mode) + axe 0 violations.

- **`PlaybookOption` — `comingSoon` state (Figma `675:3389`, small only,
  added 2026-07-14; layout re-pulled 2026-07-15).** A neutral `Pill`
  (composed — the Figma symbol nests the Pill component) sits **below the
  description, left-aligned** — the text column becomes 16px-gap with
  title+desc in a nested 8px `textInner` column (the original 07-14 read had
  the pill right of the title in a `titleRow`; the frame was re-authored).
  Hover styles are pinned to resting values, the reveal arrow isn't rendered,
  and the card is inert via `aria-disabled` + click guard (same pattern as the
  SidebarItem placeholder — NOT the native `disabled` attribute). Pill copy
  overridable via `comingSoonLabel`. Same pull fixed drift on the small text
  column: title↔description gap is `space/3` **8px** per `523:720` (code had
  2px from the original read). Verified both modes + axe clean (light; dark
  inherits the known neutral-pill contrast task). Story
  `Components/PlaybookOption/ComingSoon`.

- **`Textarea` — auto-grow + DS scrollbar (2026-07-15, designer request:
  "grow with max height 300px, after that scrollbar is introduced").**
  `compact`/`default` now auto-grow with content from their min-heights
  (60/120) up to a **`maxHeight` prop (default 300)**; past the cap the field
  stops extending and the content scrolls behind the design-system
  `ScrollArea` thumb (thin, forest `#124035`) instead of the native
  scrollbar. Mechanics: every size now wraps the textarea in `ScrollArea`;
  a `useLayoutEffect` + onChange resize pins the textarea's height to its
  `scrollHeight` (min-height zeroed during measurement so deleting shrinks
  the field back), the textarea itself is `overflow: hidden`, and the
  ScrollArea VIEWPORT is what scrolls once the field's `--textarea-max-h`
  cap clamps it. Growable sizes take the `extended`-style 4px right gutter
  (the textarea re-adds 8px so text stays 12px from the edge and clear of
  the thumb). This also FIXED `extended`: its DS thumb never actually
  appeared before (nothing grew the inner textarea, so the native element
  scrolled internally); now it tracks correctly. The textarea's `min-height:
  100%` keeps click-anywhere-in-the-field focusing. `style` on `Textarea`
  now lands on the root wrapper (was passed through to the native element
  via rest — no consumer relied on it). Verified live: 120 → grows per line
  → caps at 300 + thumb → shrinks back on delete; all sizes + extended
  re-checked; axe 0 violations.

- **`AgentBlockEditing` — block-editing panel (Figma "Agent block editing"
  `697:4101`, added 2026-07-15).** The surface a `ToggleOptionChat` pencil
  (`onEdit`) opens now that rows aren't inline-editable: a white `radius/xl`
  card (40px padding + 40px gaps, fills its container — Figma shows 628px)
  with a heading/h5 `title` + body/sm `description` (4px gap), an optional
  "Block title" **`Input`** (`showBlockTitle`, the Figma `editTitleInput`
  boolean — pass `false` for non-renamable blocks like Master instructions),
  a "Custom instructions" **`Textarea`** (`size="default"` 120px min — the
  fields are the same `266:1116` symbols the DS components implement), and a
  right-aligned footer: ghost Cancel + primary "Add and preview" that sits in
  the **sleep state via native `disabled`** until an input has been made in
  EITHER field — active means a value differs from its seeded default, so
  the CTA wakes on a title-only edit, and reverting both fields puts it back
  to sleep (per the designer 2026-07-15; this is also why the Figma mock
  shows a filled "About the role" with the CTA still asleep).
  `onSubmit({blockTitle, instructions})` / `onCancel`; all copy overridable. Pure composition — no
  new tokens, no new CSS values beyond layout. (The seeded "About the role"
  input rests on `border/default`, matching the mock — the same-day
  `Input`/`Textarea` focus-only stroke change; see the text-field strokes
  bullet.) Verified vs Figma (628 card,
  40/40, sleep CTA `#F3F3F2`/`#8A8A89` → emerald once valid, 42px input,
  120px textarea) in both modes + axe 0 violations on all three stories.

- **`AgentBlock` — 2026-07-15 re-pull of `488:1325`: five types, pinned
  Master row, new Model-and-data body.** The frame now has FIVE block types —
  Job post ("Job post blocks customisation"), Interview types, Scoring
  rubric, **Model and data choice** (back with new node ids `696:3922` closed
  / `696:3928` opened — the body is a single full-width **`MessageBox`**, the
  "Cara Anthropic" note; the legacy SearchBar + OptionList ModelAndData story
  was replaced), and Make it yours (title now lowercase "Make it yours").
  The opened Job post (`488:1332`) and both Interview-types opened states now
  start with a **pinned "Master instructions" row** — no grip, but the label
  stays aligned with gripped rows via a kept 40px gutter — and the plain
  opened Job post includes the right-aligned "+" add button. Two component
  additions support this:
  - **`ToggleOptionChat.keepHandleGutter`** — with `hideDragHandle`, left
    padding becomes 40px (8 + 20 grip + 12 gap; Figma row `488:1339` is
    pl-40 `space/9`) instead of the 16px rubric-row default. Verified: 40px
    computed, labels align with sibling rows.
  - **`ReorderableToggleList` per-item `pinned`** — renders the row
    handle-less + gutter-aligned, and the row can't be reordered NOR
    displaced: keyboard moves onto a pinned slot are ignored and the
    pointer-drag target index walks back toward the origin past pinned
    slots. Verified: lift + ArrowUp against the pinned first row is blocked,
    ArrowDown reorders normally.
  All variant stories re-verified (axe 0 violations; JobPost + ModelAndData
  + InterviewTypes + ReorderableToggleList checked live).

- **`MessageBox` — subtle informational card (Figma "Message box" `696:3877`,
  added 2026-07-15).** A `bg/subtle` surface (16px padding, `radius/lg` 8px,
  4px gap) with an optional `title` (`label/default` Medium 14/18) over
  `children` copy (`body/sm` Regular 14/20), both `text/primary`. Fills its
  container (the Figma instance is a 286px example) — size from the consumer.
  **Mode-aware with no new tokens** (dark: `bg/subtle` → brand-black
  `#1D1D1B` on the neutral-90 page, white text — verified). Verified vs
  Figma (286×~150, all values computed-match) + axe 0 violations both
  stories. Purely presentational; no interactivity.

- **`AgentBlock` — 2026-07-24 pull of `488:1325`: two new block types, both
  pure composition (no AgentBlock code change).** The frame now has SEVEN
  types. **Skills assessment instructions** (`736:5083` closed / `736:5089`
  opened): a static list — pinned-style handle-less gutter rows
  (`hideDragHandle` + `keepHandleGutter`, pl-40) with pencil + toggle, no add
  button; story `Components/AgentBlock/SkillsAssessment`. **Typical interview
  process steps** (`736:5412` closed / `736:5418` opened): pinned Master row
  + reorderable step rows each carrying the ToggleOptionChat time-indicator
  `Stepper` ("Interview length … min", label-aligned, 5-min steps; Figma
  values 20/45/45/45/45/90/30) + the "+" add button — covered by
  `ReorderableToggleList`, whose `ToggleBlock` grew an optional
  `minutes?: number` (rows with it render the stepper `timeIndicatorAlign=
  "start"`; stepping updates the item and mirrors up via `onItemsChange`);
  story `Components/AgentBlock/InterviewProcessSteps`. Both verified vs Figma
  + axe 0 violations. **Same-day rename:** the "Types of
  interviews" block (`494:734` closed / `494:740` opened — same node ids) is
  now **"Screening questions"**, its rows re-authored to screening questions
  (salary expectations / availability & notice period / work authorization /
  role interest) over the pinned Master row; the `InterviewTypes` story was
  renamed `ScreeningQuestions` with the new copy. **Same-day: "Job Post Playbook frame" (`569:2234`)**
  — two page-level panel compositions, stories only (no code): a 445px
  `bg/default` column (2px gap) of `PreviewHeader` (agent variant — no icon,
  Saved dot) + `AgentBlock` sections split by 0.5px `border/default`
  hairlines. Default (`569:2068`) = Job Post Playbook (opened Job post blocks
  via `ReorderableToggleList` + opened Model and data `MessageBox`);
  Variant2 (`629:1985`) = Interview guides (three closed guide blocks —
  Screening questions / Skills assessment / Typical interview process steps,
  NO dividers between them — then divider + closed Scoring rubric + divider +
  opened Model and data). Stories `…/JobPostPlaybookPanel` +
  `…/InterviewGuidesPanel`, axe clean.
- **`ToggleOptionChat` — reorderable toggle row composing `Toggle`
  (re-authored in Figma 2026-07-15: NO LONGER AN INPUT).** Mirrors the Figma
  "Toggle option chat" (`475:1130`): bordered white card (0.5px
  `border/default`, radius/lg, `12/16/12/8` padding) with a `drag` handle
  (20px), a **static** `label/default` label (12px gap to the handle — was
  16px before the 07-15 re-pull), and the existing `Toggle` on the right.
  **2026-07-15 re-pull of `475:1131`:** the inline-editing states ("start
  typing" / "Typing") were REMOVED from Figma — the component set collapsed
  to one Default variant with `dragIcon`/`toggle`/`remove` booleans and the
  title is a plain text node. Code changes: `editable`/`defaultEditing`/
  `onLabelChange` and the input-swap machinery are gone; the pencil is now an
  action button rendered when **`onEdit`** is set (same pattern as
  `onRemove`) — what "edit" means is the consumer's call. `editLabel`
  default changed "Edit title" → **"Edit block"**. The add-field flows
  (`605:2847` Job post / `629:3253` Interview types, re-pulled same day) now
  append a **static row titled "New block click to edit"** with a remove X —
  the per-field guidelines `ChatInput` is gone from both frames.
  `ReorderableToggleList` followed: `onOpenPreview` was replaced by
  **`onEditItem(id, label)`** (pencils render when set), add appends the
  static placeholder row, and the ChatInput flow was deleted. The Playbooks
  prototype wires `onEditItem` to open the guidelines preview (the old
  onOpenPreview handler); the Interview-Kit rubric rows lost inline rename
  (labels are now fixed to the seeded scale). Verified: stories + full
  prototype flow (login → editor → pencil opens preview → add block) with
  zero console errors, axe 0 violations.
  The `Toggle` renders its own label *after* the switch, so here the label is
  positioned on the left and linked to the toggle input via `htmlFor`/`id`
  (auto-generated with `useId`). The drag handle defaults to a visual affordance
  (cursor grab/grabbing, `aria-hidden`) — wire real DnD at the app level via
  `dragHandleProps`. **The handle's default `aria-hidden="true"` is now spread
  *first*, so `dragHandleProps` can override it** (pass `role`/`tabIndex`/
  `aria-label`/`aria-hidden={undefined}` + pointer/key handlers) to turn the
  grip into an operable reorder control — this is required because an
  `aria-hidden` element can't be focusable without tripping axe's
  `aria-hidden-focus`. Card is `width:100%` (Figma shows a fixed 400px example);
  `hideDragHandle` drops the grip.
  **Edit pencil (Figma `475:1131` — inline editing REMOVED 2026-07-15, see
  the re-pull note above).** With `onEdit`, an edit-pencil ghost button (the
  small "ghost hover with tooltip" CTA — 30×24, 14px glyph, ghost bg → pear
  on hover/focus) sits before the toggle inside a 12px-gap `.actions` group
  and fires the callback on click. The title stays a static `<label htmlFor>`
  (or `<span>` under `hideToggle`). `editLabel` sets the pen's tooltip +
  aria-label (default "Edit block"). Story
  `Components/ToggleOptionChat/EditAction`.
  **Remove variant (Figma `remove` boolean on `475:1131`, pulled 2026-07-07).**
  `onRemove` renders the existing `RemoveButton` (the Figma row nests the
  "Remove file component" symbol as instance `631:2270`) after the `Toggle` in
  the 12px-gap actions group and fires on click. Tooltip + aria-label default
  to **"Remove block"** (per the designer; the RemoveButton's own default
  stays "Remove item") — override via `removeLabel`. Story
  `Components/ToggleOptionChat/Removable`. Verified: tooltip copy, click
  removes, axe 0 violations.

- **Job-post drag-to-reorder lives in the consumer, not the components (Figma
  "Agent blocks → Job post" `488:1332`).** The Figma frame is a static list;
  reorder is wired in the `AgentBlock` story `JobPost (draggable)`
  (`components-agentblock--job-post-draggable`) via the `dragHandleProps`
  contract above — **dependency-free** (no dnd-kit; the repo still ships only
  `lottie-react`). A self-contained `DraggableJobPost` controller owns the
  option array and supports both **pointer drag** (handle grabs a row, moves it
  by clientY against row rects) and **keyboard** reorder (Space/Enter lifts,
  ↑/↓ move, Space/Enter drops, **Escape reverts** to the start index), with an
  `aria-live="polite"` status region announcing each move and focus retained on
  the handle across reorders. Per-row `Toggle` state is preserved through
  reorders (keyed by id). Verified: pointer + keyboard reorder, Escape revert,
  axe 0 violations.

- **`Sidebar` + `SidebarItem` — 64px icon rail.** `Sidebar` is the container
  (`<nav>`, white `bg/default`, 0.5px `sidebar/border` (neutral-10 `#E2E2E2` —
  changed from pistache on 2026-07-01 via MCP sync, node `153:19`) on the right,
  `space-between`, 40px/12px padding) with a `logo` slot, `children` (the nav
  group, 16px gap), and a `footer` slot pinned to the bottom (16px gap).
  The `logo` slot defaults to the 24px `st-icon` (the SocialTalent brand mark,
  `153:26` — added to `src/Icons/svg/` with a baked `#00A75D` fill, so the
  generator leaves it brand-coloured rather than rewriting to currentColor);
  pass any node to override or `null` to omit.
  `SidebarItem` is the ghost icon button (ghost bg → neutral-5 `#EDEDED` on
  hover/focus/`selected` — de-greened from pear `#E2FFDC` on 2026-07-01, radius/md)
  wrapped in `TooltipTrigger` (`size="sm"`).
  Two **sizes** (Figma "ghost hover with tooltip" `152:15`): `size="normal"`
  (default — 40×34, 16px glyph) and `size="small"` (30×24, 14px glyph). The
  tooltip placement is a prop — `tooltipPlacement="right"` (default, Hover side)
  or `"top"` (Hover top); both documented in the Figma frame and shown in the
  `Components/Sidebar/GhostButtonSizes` story. The item-hover frame `153:119` is
  just the normal ghost button + right tooltip. The bottom user avatar is the existing
  `Initials` component (emerald → forest on hover, per `494:1491`) wrapped in a
  right tooltip with the full name — composed in the story, not baked into the
  component. Icons are passed via the `icon` prop, so the component is generic;
  the story's specific glyphs are illustrative.
  **2026-07-15 re-pull of `153:319`:** geometry + tokens all unchanged (64px
  rail, 40/12 padding, 40px logo gap, 16px item gap, 40×34 items, ghost hover
  `#EDEDED`, 34px Initials) — no component code change. The canonical rail
  *content* changed: nav is now `playbook` (selected) / `lightning-bolt` /
  `integrations` / `organisation` / `user`, and the footer is the avatar only
  (the Agents/Settings ghost items are gone). Stories updated to mirror it.
  Note the Figma "Sidebar options" variant type names ("Templates", "Search"…)
  are STALE — icons are instance-swapped, so read the icon layers, not the
  variant names, on future pulls. **Canonical labels** come from the hover
  frame `153:119` tooltips (pulled 2026-07-15): playbook → "Playbooks",
  lightning-bolt → "Automations", integrations → "Connect", organisation →
  "Organisations", user → "Users"; the hover set also defines a sixth item —
  audit-logs → "Audit logs" (variant "Settings") — not composed into the rail
  frame, so it's not in the stories. **Icon colour variable:** the canonical
  ghost CTA symbol (`142:1744`) binds the glyph to `color/button/ghost/text`
  — exactly what `SidebarItem` uses (`--button-ghost-text`, ocean → white in
  dark). Some swapped icon instances in `153:119` carry stray `icon/default` /
  `brand/black` bindings — Figma inconsistencies, not the component's intent
  (all three resolve near-black light / white dark anyway).
  Verified both modes + axe 0 violations (Default + Static).

- **Motion/interaction components extracted from the prototypes (2026-07-14,
  all code-side — no Figma specs).** Four behaviours that lived only in
  `prototypes/` were promoted; the prototypes now consume them:
  - **`WordReveal` / `WordRevealBlock` / `WordRevealSequence`** — per-word
    brand-colour reveal sweep (emerald → settles to text colour; lime in dark),
    pure CSS delays (default 8ms/word; `stepMs` prop — the guidelines modal
    uses 13). `WordRevealSequence` shares ONE counter across a document so the
    sweep runs continuously; children claim indices in render order (the
    counter resets during provider render, so StrictMode double-renders are
    safe). `WordRevealBlock` claims N indices and reveals as one unit (list
    items, embedded rubric legends). Exports `countRevealWords` +
    `wordRevealMs` for consumers that sequence UI after a reveal.
  - **`Cascade`** — waterfall mount entrance: elements matching `selector`
    (default direct children) drop from `fromY` (−60px) staggered `stepMs`
    (60ms) apart in document order. Delays are assigned in a pre-paint layout
    effect (no flash); remount (key change) replays. The login pages pass a
    deeper selector reaching the leaves inside LoginBlock et al — the DOM-order
    × 60ms result reproduces the old hand-authored delays exactly.
  - **`Confetti`** — dependency-free canvas burst reading the 11 brand-green
    tokens at runtime; decorative (`aria-hidden`), click-through, `zIndex`
    prop (default 1090 = under the Playbooks toast at 1100). Skipped under
    reduced-motion.
  - **`ReorderableToggleList`** — the editors' drag-to-reorder
    `ToggleOptionChat` list (commit-on-drop pointer drag, keyboard
    Space/↑↓/Escape with aria-live announcements, add-field/remove flows;
    add-field per Figma `605:2847`/`629:3253` — since the 2026-07-15 re-pull
    it appends a static "New block click to edit" row and row editing goes
    through `onEditItem`; the rename + guidelines-ChatInput flow was
    removed). The AgentBlock `JobPost (draggable)` story keeps its own
    minimal controller as documentation of the raw `dragHandleProps`
    contract.
  All respect `prefers-reduced-motion`. Verified 2026-07-14: Storybook axe
  clean, and the Playbooks app exercised end-to-end on the extracted
  versions (login cascade → landing → editor → generation reveal → reorder)
  with zero console errors.

- **`SidebarItem` — `disabled` placeholder state (code-side, no Figma spec —
  added 2026-07-14 on user request).** A rail slot for a not-yet-available
  page: glyph → `icon/disabled` (`--color-icon-disabled`, neutral-50 — no dark
  override, per the token), no hover fill (bg pinned to `button/ghost/bg`),
  `cursor: default`, `selected`/`aria-current` ignored. Uses **`aria-disabled`
  + an onClick guard, NOT the native `disabled` attribute** — a natively
  disabled button swallows hover/focus events, which would kill the tooltip;
  keeping them alive lets the tooltip explain the state (pass e.g.
  `tooltip="Coming soon"`). The item stays keyboard-focusable (standard
  aria-disabled pattern) and keeps the focus-visible fill as its focus
  indicator. Story `Components/Sidebar/PlaceholderItem` — verified both modes
  (glyph `#8A8A89` vs ocean/white enabled; hover shows tooltip, no fill) +
  axe 0 violations. When the designer adds this state to the Figma ghost
  button (`152:15`), re-pull and reconcile.

- **`FileUploadCard` — composition of `UploadStatus` + `RemoveButton`.** The
  Figma "Document upload" component (`503:2333`) nests both smaller components,
  so the card just composes them rather than re-drawing: white `bg/default`
  card, 0.5px `border/subtle`, 8px radius/padding, 12px gap, items-start (so
  the X sits at the top). `UploadStatus` (`state`/`progress`) is forwarded;
  the filename is label/sm (Medium 12/16), the type line body/xs, both
  `text/primary`. Text column is a fixed **141px** (matches Figma's hug width
  → 221px card) with `word-break: break-word`; widen/make fluid if long names
  need it. Remove button's `aria-label` defaults to `Remove ${fileName}`.

- **`RemoveButton` — reuses `TooltipTrigger` for the hover tooltip.** The
  Figma "Remove file component" (`503:2324`/`503:2323`) bakes the hover
  tooltip ("Remove item", placement right) into the symbol; rather than
  re-draw it, the button is wrapped in the existing `TooltipTrigger`
  (`placement="right"`, `size="sm"` — which already matches Figma: ocean bg,
  snow text, body/xs, 4/8 padding, 4px radius). 12×12 ghost box (8px `x` icon
  + 2px padding), all colours from the **mode-aware** ghost-button tokens
  (`--button-ghost-bg` white/charcoal — dark is `neutral-90` `#343432`, matching
  `bg/default`; changed from Ocean on 2026-06-19, `--button-ghost-bg-hover`
  neutral-5/**neutral-75** — light de-greened from pear `#E2FFDC` → `#EDEDED` on
  2026-07-01; dark de-greened from forest `#124035` → `#545452` on 2026-08-07
  (variable-library sync),
  `--button-ghost-text` ocean/white) — so unlike the lime components, the X
  correctly flips for dark mode. Note the X glyph uses `button/ghost/text`
  (`#02271F`), **not** `icon/default`. `tooltip={null}` suppresses the tooltip.

- **`UploadStatus` — determinate progress ring.** Sits inside a larger
  file-upload component (e.g. a chat attachment chip), not a button. The
  Figma `Loading` frame (`503:1495`) is a static snapshot of a circular
  progress ring (white track `--color-brand-white` + black arc
  `--color-brand-black`, 16×16 viewBox, r=7.5, 1px stroke); the *fill* is
  runtime — driven by a `progress` (0–100) prop the parent sets during
  upload. Built as an inline SVG with `stroke-dasharray`/`stroke-dashoffset`,
  rotated −90° so the arc starts at 12 o'clock and fills clockwise (matching
  the Figma asset's arc direction). `state="ready"` (`503:1496`) swaps in the
  `submit-document` icon — a new icon added to `src/Icons/svg/` from the Figma
  "🦆 icon 'submit document'" asset; **not** the pre-existing `submit` glyph.
  Glyph colour is `--color-brand-black` in both modes (lime bg is
  mode-invariant; `--color-icon-default` would flip to white).

A couple of components carry runtime/responsive behaviour that the Figma file
doesn't specify — drove from real-app use in `Prototype 1`. Document here so
the next pull from Figma doesn't blow them away.

- **`LoginBlock` — email-format validation on blur + submit.** Runs three
  checks in order: (1) no `@` → "Email is missing an '@'"; (2) no `.` after
  the `@` → "Email is missing a domain extension (e.g. .com)"; (3) otherwise
  fails the full `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` regex → "Please enter a valid
  email address". Fires on blur (only if the field is non-empty) and again on
  submit. The matching hint is shown via `Input`'s `error` + `hint` props; on
  submit, `onSubmit` does NOT fire when invalid. Typing in the field clears
  the hint. No new styling.
- **`ForgotPasswordBlock` — email-format validation on blur + submit.** Same
  three-tier checks + error/hint behaviour as `LoginBlock`. The hint surfaces
  on blur (if non-empty) and again on submit; `onSubmit` does not fire when
  invalid. Typing clears the error.
- **`CreatePasswordBlock` — live internal rule checking.** Runs five
  regex/length checks against the new-password field on every keystroke
  (length ≥ 8, lowercase, uppercase, digit, non-alphanumeric). Each
  `RequirementItem` flips green/check the moment its rule is satisfied.
  The submit button only leaves the disabled "sleep" state when every rule
  passes AND the confirm field equals the new-password field. The rules grid
  is hidden until the user starts typing in the new-password field — matches
  Figma's "start" frame — and appears the moment the field becomes non-empty
  (the "entered" frame). The confirm field flips to error state with hint
  "Passwords do not match" the moment the two fields diverge.
- **`LoginWelcomeImage` — default headline re-pulled 2026-07-15
  (`406:1769`).** The copy is now three authored lines — "Building capacity. /
  Stay compliant. / Hire consistently." (was "Finding the right candidate has
  never been easier"). Shipped as the `headline` prop default with `\n`
  breaks (the headline renders `white-space: pre-wrap`); all consumers use
  the default, so they picked it up automatically. Everything else in the
  frame is unchanged — the photo is the same bundled `Find_Talent.png`
  (3701×2070 matches the Figma asset), and Figma's authored image crop
  (left −386, 1566×876 in the 795 card) is exactly `object-fit: cover;
  object-position: center`, which the code already uses. Position verified:
  60px left/bottom, 635px wide, display/lg pear.
- **`LoginWelcomeImage` — responsive headline at `<900px`.** The headline
  drops from `display/lg` (60/68) to `display/sm` (36/40) and switches from
  the fixed `width: 635px; left: 60px; bottom: 60px` to fluid
  `left: 24px; right: 24px; bottom: 24px; width: auto` so the text always
  fits inside the card no matter how narrow the viewport. The 900px breakpoint
  matches the consuming app's stack-layout breakpoint.
- **`LoginWelcomeImage` — short-viewport headline + new default copy
  (2026-07-23, Jens).** In the two-column layout (`≥900px` wide), viewports
  under 700px tall drop the headline one step, `display/lg` (60/68) →
  `display/md` (48/56), so the photo keeps breathing room on small laptop
  screens. Stacked mobile keeps its `<900px` `display/sm` rule. The default
  headline copy is now "Meet Cara. / The newest hire / on your talent team."
  (was the 2026-07-15 Figma pull "Building capacity. / Stay compliant. /
  Hire consistently."); authored by Jens, not yet re-pulled from Figma.
  **2026-09-28: default copy re-aligned to Figma** (per Jens) — both
  `406:1769` and `905:224` author "Build capacity. / Stay compliant. /
  Hire consistently." (note "Build", not the "Building" recorded in the
  2026-07-15 pull above), and that is now the `headline` default.
- **`LoginWelcomeImage` — `effect="ripple"`, the animated variant
  (`905:224`, added 2026-09-28).** Figma applies a custom **"Water ripple"**
  shader effect (`905:226`) to the photo: a one-shot diagonal displacement
  sweep over `sweepDuration` s after mount, then radial ripples that follow
  the pointer. Figma's export targets its own shader runtime, which needs
  **WebGPU plus the experimental HTML-in-Canvas API** — not available in
  stock browsers — so the WGSL fragment shader is ported line-for-line to
  **WebGL2 GLSL** in `rippleEffect.ts` and samples the photo directly as a
  texture. The authored params are copied verbatim into
  `FIGMA_RIPPLE_PARAMS` (sweepStrength 0.01, sweepDuration 1.9,
  hoverStrength 0.011, hoverFrequency 35, hoverSpeed 4, hoverFalloff 3);
  they are shader params, not motion tokens, so no token applies. The
  effect node is the full 1566×876 photo (wider than the 795 card), so the
  shader runs in **photo UV space**: the canvas covers the card and each
  pixel is mapped through the same cover/centre crop the `<img>` uses —
  verified pixel-identical to the static image at rest. The `<img>` stays
  underneath as the fallback and a11y element; the canvas is `aria-hidden`
  and only becomes visible after its first frame. Falls back to the static
  photo under `prefers-reduced-motion`, without WebGL2, if the photo exceeds
  `MAX_TEXTURE_SIZE`, or for a cross-origin `imageSrc` without CORS. The
  render loop **idles** once the sweep has run out and the pointer is away
  (verified: 0 frames after pointer-leave). **Gotcha:** starts on `load`
  rather than `img.decode()` — `decode()` never resolves in a hidden
  document, so the effect silently never started in the Browser pane (and
  would not in a background tab). The first frame is drawn synchronously
  for the same reason: the pane doesn't fire rAF.
- **`LoginWelcomeImage` — typewriter headline (code-side, 2026-09-28).**
  `typewriter` types the headline out at `typewriterSpeedMs` (default 28,
  ThinkingAgent's pace); `typewriterStarted` (default `true`) gates it — the
  headline stays hidden while `false` and starts typing when it flips, so a
  page can start the reveal after its own entrance. The untyped remainder is
  rendered `visibility: hidden` in the flow, so the bottom-anchored headline
  keeps its final box from frame one (verified: height constant throughout);
  the animated text is `aria-hidden` with the full headline in a
  visually-hidden span, so screen readers get it once, not per character.
  Reduced motion renders it complete. The login-flow prototype gates it on
  its Cascade landing (see that prototype's CLAUDE.md).
  **Shimmer (2026-09-28, per Jens: "it should all be standardized"):** the
  headline uses the same shared `textShimmer` band as `ThinkingAgent`.
  Because the headline is three lines and the band is horizontal, each line
  gets its own pass: delay = the line's typed-char offset × speed, duration
  = its length × speed, `--text-shimmer-iterations: 1` — so the band rides
  each line exactly as it types, then rests. Colours: base pear (the
  headline's own), band **lime** — the system's dark-surface highlight
  (ThinkingAgent's dark-mode band), used in both themes because the headline
  always sits on the forest fade.
- **`ChatInput` — keyboard, auto-resize, and state-driven right CTA.** The
  Figma frame shows a flat textarea + Add/Record/Send/Stop buttons, but doesn't
  encode the runtime behaviour. Implementation choices:
  - **Auto-grow textarea.** A `useLayoutEffect` resets `height: auto` then sets
    `height = scrollHeight` on every value change, so the box grows with the
    content (verified 1 line → 4 lines → 1 line). Empty box keeps a `min-height
    = body/sm line-height` so the input row never collapses below the placeholder.
  - **State-driven right control.** Single component handles three right-hand
    presentations: `Record` (ghost, mic icon) when empty + not recording;
    `Send` (primary, arrow-up) once `value.trim()` is non-empty; or
    `TalkingIndicator` + `Stop` (secondary outlined) when `recording={true}`.
    Add (ghost +) is always on the left.
  - **Enter to submit.** `Enter` without Shift calls `onSend(value)`; `Shift+Enter`
    inserts a newline. Composition events (`isComposing`) are respected so IMEs
    aren't broken. In uncontrolled mode the textarea auto-clears after send.
  - **Tooltips.** Each button is wrapped in `TooltipTrigger` (size `sm`,
    placement `top`) with the Figma copy — `"Add files"`, `"Click to record ⌘D"`,
    `"Send"`, `"Click to stop recording ⌘K"`. Each can be overridden or hidden
    via the `tooltips` prop.
  - **Disclaimer slot.** Optional `disclaimer` + `disclaimerHref` props render
    a centred `body/xs` line below the box (`<a>` when href is set, plain
    `<p>` otherwise). Matches the Cara wrapper variant.
  - **Attachments.** An `attachments: ChatAttachment[]` prop renders
    `FileUploadCard` chips as the first item(s) inside the box's inner column,
    above the textarea — matching Figma Variant5 (`503:1414`). Because the
    inner column already has a 20px (`space/6`) gap, a single chip lands
    exactly where Figma puts it. `onRemoveAttachment(id)` fires when a chip's
    X is clicked. Multiple chips wrap with an 8px gap (Figma only specs one).
    Each `ChatAttachment` forwards `{ fileName, fileType, state, progress }`
    straight to `FileUploadCard`.
- **`ThinkingAgent` — animation + cycling behaviour the Figma frame doesn't
  specify.** The Figma symbol (`335:1021`) is just the static logo + "Thinking..."
  label; everything dynamic was added for the chat-surface use case:
  - **Gradient shimmer** on the label, `--color-text-primary` → `--color-brand-emerald`
    (light) / `--color-green-lime` (dark), via `background-clip: text` +
    animated `background-position`. The animation duration is set inline per
    render as `--text-shimmer-duration: chars × typewriterSpeedMs`
    so one sweep ≈ one full type-out and the band tracks the typewriter.
    Sweep is left→right (`background-position: 100% → 0%`) matching the
    reveal direction. **Since 2026-09-28 the band lives in the shared
    `src/styles/textShimmer.module.css`** (extracted verbatim; computed
    gradient + timing re-verified identical in both modes) — the single
    source for every typewriter shimmer. Knobs: `--text-shimmer-base`,
    `-highlight`, `-duration`, `-delay`, `-iterations`. New typewriters must
    use it rather than restating the gradient.
  - **Typewriter** reveal of the label, char-by-char at `typewriterSpeedMs`
    (default 28 ms). On by default when `tasks` is provided, off for a static
    `label`.
  - **`tasks: string[]` cycle.** State machine `writing → holding → idle →
    writing(next)`. During `idle` the label fades opacity 1→0 over 220 ms
    (CSS transition; `chars` is held at full length so the OLD task is what's
    fading, not an empty span), then waits `taskGapMs` (default **2500 ms**)
    before resetting `chars=0`, advancing `taskIndex`, and fading the next
    task back in as it types. Hold time per task = `taskHoldMs` (default
    1600 ms).
  - **Logo behaviour during the idle gap.** Logo stays at full opacity
    (never dimmed). On entering idle we set `pendingStopRef = true` and let
    Lottie continue playing; on the next `onLoopComplete` event from Lottie
    (forwarded via `LogoLoop`'s new `onLoopComplete` prop), the handler calls
    `goToAndStop(0, true)` to park the icon at frame 0 for the rest of the
    gap. Default `taskGapMs` of 2500 ms was originally ≥ one full Lottie loop
    (2 s at native speed) so the icon reliably parked inside the gap — since
    the 2026-07-02 default speed change (0.75× → ~2.7 s/loop) a loop usually
    outlasts the gap, so the logo simply keeps playing through it (leaving
    idle clears the pending stop; no glitch, just no parking).
  - **Accessibility.** The animated/typing label is `aria-hidden`; a separate
    visually-hidden `aria-live="polite"` element carries the full current
    task so screen readers announce per-task (not per-keystroke).
    `@media (prefers-reduced-motion: reduce)` strips the shimmer + opacity
    transitions and renders flat text.

- **`Pagination` — the interactive half of "Total page footer nav"
  (`781:3797`, added 2026-08-04).** The Figma symbol is a **single static
  `Property 1=Default` variant** showing one state — 23 pages, page 1 — as flat
  text. Everything that makes it a control is code-side:
  - **The run.** `paginationItems(count, page, siblingCount)` (exported, so
    consumers can render their own run) returns a sliding window of
    `siblingCount * 2 + 1` pages centred on the current page, plus the first
    and last page, plus an ellipsis wherever pages are skipped. The window
    **slides rather than truncates** at the ends — that is what makes page 1 of
    23 render `1 2 3 … 23` (the Figma frame) at the default `siblingCount={1}`
    instead of the `1 2 … 23` a naive centre-and-clip gives. **A gap of exactly
    one page renders that page instead of an ellipsis**, so page 4 of 23 is
    `1 2 3 4 5 … 23`, never `1 … 3 4 5 … 23` — an ellipsis that hides a single
    number costs a click and saves nothing.
  - **Ends.** The arrows `disabled` at page 1 / page `count`; `count={0}`
    renders `null` rather than an empty landmark; `count={1}` renders a single
    number with both arrows dead. Figma has no disabled variant, and `Button`'s
    own disabled fill would drop a grey chip into the row, so `.arrow:disabled`
    keeps `button/ghost/bg` and dims only the glyph to `text/disabled`.
  - **`disabled` keeps the current page at `text/primary`** while everything
    else drops to `text/disabled`. Which page you are on is information, not an
    affordance. `text/secondary` would have been the softer middle ground but
    it resolves to the same primitive as `text/disabled` in both modes, so
    there is no third step to reach for (and per convention 3a none was
    invented).
  - **Focus ring.** Drawn on a `::after` inset to the **20px line box**, not the
    30px hit area — a ring around the full row reads as a tall empty slot next
    to a 7px-wide digit. `border-focus` Moss, 2px, `radius/sm`.
  - **A11y.** `<nav aria-label="Pagination">` landmark, `aria-current="page"`
    on the current number, `aria-label` per page (`"Go to page 4"` /
    `"Page 4"` for the current one, both overridable via `pageLabel`), and the
    ellipsis is an `aria-hidden` `<li>` with no button. Controlled (`page` +
    `onChange`) and uncontrolled (`defaultPage`) both supported, same shape as
    `Stepper`.

- **`InvitePopup` — states the frame doesn't author (added 2026-08-06).**
  - **`pending`** disables both fields and both CTAs while a submit is in
    flight — no spinner: `Button` has no loading state, so the consumer says
    "in flight" through `submitLabel` (a `ReactNode`) if it wants to.
  - **`errorMessage`** renders under the fields as body/xs
    `--color-danger-text` with `role="alert"` — the `Input` error-hint
    precedent (colour swap only, no border change), announced on arrival.
  - **`unavailableNote`** replaces both fields with body/sm copy when
    inviting is impossible (no organisation connected); the primary CTA
    stays asleep. The popup keeps its shape instead of collapsing.
  - **The completeness gate**: primary sleeps until BOTH fields hold a value
    (`email.trim()` + a chosen organisation) — deliberately not
    `AgentBlockEditing`'s differs-from-default gate; see the ledger row.
  - **Overlay caveat**: the popup is panel-only ("positioning is the
    consumer's job", like `AgentBlockEditing`) — do NOT nest it in `Modal`
    unchecked: `Modal`'s panel is `overflow: hidden` with its own chrome, so
    the full-width dropdown menu would clip against the panel edge and the
    shells would double up. It expects a chrome-less scrim.

## Method — how to add a new component

1. **Pull the Figma frame:** `get_screenshot` + `get_design_context` +
   `get_variable_defs` (in parallel) for the main symbol of the component.
2. **For dark mode**, locate a dark-mode frame for that component in the file
   (the Buttons page has `305:488 Dark mode`, e.g.). If none exists, pixel-sample
   the screenshot using the Python+Pillow snippet that lives in the conversation
   history — it scans rows for the dominant color and excludes anti-aliased edges.
3. **Add tokens** to `src/tokens/tokens.css` (both `:root` and
   `[data-theme="dark"]` blocks).
4. **Mirror to `tokens.json`** if the values are foundation-level (skip for
   component-level — JSON only tracks primitives + semantic foundations).
5. **Build the component** under `src/components/<Name>/` with:
   - `<Name>.tsx` (forwardRef, full TS types)
   - `<Name>.module.css`
   - `<Name>.stories.tsx`
   - `index.ts`
6. **Wire public exports** in `src/index.ts`.
7. **Verify in Storybook** — open the story, run `getComputedStyle` via the
   preview eval tool to compare bg / color / radius / padding to Figma. Run
   axe-core to confirm 0 violations.

## Figma authoring quirks (caught during extraction)

- `label/xs` actually resolves to `10px / lineHeight: 100` (100% of font-size),
  not `12/16`. The initial metadata text-scrape showed display labels not
  variable values — variable extract via `get_variable_defs` is authoritative.
- `label/sm` and `label/xs` look identical in the Foundations preview but are
  *different* in the variables (`sm` = 12/16, `xs` = 10/100).
- All `label/*` tokens are **TT Hoves Pro Medium (weight 500)**, not DemiBold
  (600) as the visual swatch first suggested.
- `color/text/disabled` has two different observed resolutions in the file
  (`#545452` from one frame, `#8A8A89` from foundations WCAG section). Likely
  a Figma authoring inconsistency.
- `radius/3xl 2` — RESOLVED 2026-08-07: renamed to **`radius/3xl`** via
  `use_figma`. It was never a duplicate — it is the ONLY 24px radius token
  (the scale is none/sm/md/lg/xl/2xl/3xl/full), bound to all four corner radii
  of the ChatInput CTA components `352:1660` (Send extended) + `352:1666`
  (Record); the odd name was a leftover of a deleted original. Code mirrors it
  as `--radius-3xl: 24px` in tokens.css + tokens.json.
- `space/lg` — RESOLVED 2026-08-07: the whole semantic space t-shirt scale
  (`space/xs`…`space/3xl`, 7 variables aliasing the numbered primitives) was
  **deleted from Figma** via `use_figma`. Six of the seven had zero canvas
  bindings; `space/lg` alone was bound — the 16px `itemSpacing` on the 18
  icon-only Button variants (`Icon=Alone`, all types × states × sizes), whose
  ~80 instance appearances across Sidebar/ChatInput/Playbook all inherited.
  Those 18 mains were re-bound to primitive `space/5` FIRST (verified: gap
  still 16, zero refs on every page), then the scale was removed. tokens.css
  dropped its matching t-shirt block the same day (no component CSS ever used
  it; tokens.json/tokens.ts never had it).
- `Radius` (a bare 4px variable) — RESOLVED 2026-08-10: the small icon-only
  CTA corners (surfaced by the `IdNumber` pull) bound a variable named
  `Radius` that is **not in this file at all** — it's a **remote** variable
  (`VariableID:…/588:108`) from an external library that is no longer even
  connected (`teamLibrary.getAvailableLibraryVariableCollectionsAsync()`
  returns empty), presumably a pre-radius-scale draft file. A 13-page scan
  found 300 bindings (75 nodes × 4 corners) across Buttons / small components
  / Input fieds / Play book, ALL inherited from **9 main components** — the
  Small/Icon=Alone CTA variants (Primary/Secondary/Ghost/Stop/Sleep,
  Default + Hover) on the Buttons page. Re-bound those 9 to primitive
  `radius/md` (`9:44`, same 4px — primitives are the canvas convention, the
  `space/lg` precedent) via `use_figma`; verified 0 refs remain on all four
  pages, every instance followed by inheritance. No code change — Button CSS
  always used `--radius-md`. **Deleting the variable itself must happen in
  whichever old file owns it** — not identifiable from here; harmless now
  that nothing references it. **Lesson:** a `get_variable_defs` key that
  matches no local variable isn't necessarily a rename — check `remote` on
  the binding before hunting the library for it.
- Tooltip `radius/2xl` and `radius/xl` are used as *padding* tokens in the
  generated CSS — that's intentional in the Figma file (resolved values are
  what matter: 16 / 12). Recently the big tooltip radius was changed from
  `radius/xl` (12px) → `space/3` (8px). Always re-pull when revisiting an
  older component.
- Two SVG files end with `[duplicate – review]` in the name — the icon
  generator skips them automatically.
- `body/sm` in the foundations table says "Inter Regular" but no Inter font
  file is shipped. The implementation uses TT Hoves Pro Regular as a fallback.
- The Foundations frame has only an explicit dark-mode preview for Buttons
  (`305:488`). Other components (tooltip, dropdown, menuItem, etc.) lack
  reachable dark-mode frames — their dark resolutions are marked `???` in
  `figma-variables.json`. Ask the designer to add dark-mode frames before
  refining those.

## Token map of note

- `--text-primary` light: `#1D1D1B`, dark: `#FFFFFF`
- `--bg-default` light: `#FFFFFF`, dark: `#343432` (Neutral-90 charcoal —
  changed from Ocean `#02271F` on 2026-06-19 via MCP sync; verified in dark
  frames `305:488` + `142:1638` + screenshot. Backed by the `--color-neutral-90`
  `#343432` primitive — canonical Figma name `neutral/90`, confirmed by the user
  2026-06-19. Also backs `button/ghost/bg`, `card/small/bg`, `dropdown/bg` in dark.)
- `--bg-subtle` light: `#F3F3F2` (Neutral-2-5 — de-greened from `green-snow`
  `#F2F6F2` on 2026-07-01; `tokens.css` had been aliasing green-snow while the
  `figma-variables.json` mirror already recorded neutral-2-5), dark: `#545452`
  (Neutral-75 — **corrected 2026-07-29 from the variable library; the code had
  shipped brand-black `#1D1D1B`**). The direction matters: at neutral-75 this is
  a band *lighter* than the dark `#343432` page, not darker. Backs the Playbooks
  editor preview pane, `MessageBox` (white text on it = 7.59:1) and the
  `AccessTable` header row. The wrong value is also why the AccessTable dark
  header was first written up as a design question about a too-heavy near-black
  band — it was a token bug, not a design choice.
- `--surface-action` light + dark: `#147D5C` (Emerald — same per Figma)
- `--color-border-focus` light: `#659A7E` (**Moss** — changed from Emerald
  `#147D5C` on 2026-06-17, confirmed via input + login frames), dark: `#00A75D`
  (Leaf). This is the active-stroke colour for text fields (see the input
  focus-stroke note below).
- `--button-primary-bg` light: `#147D5C` Emerald, dark: `#97F881` **Lime**
- `--button-primary-text` light: `#FFFFFF`, dark: `#02271F` (dark text on light bg)
- `--button-secondary-bg` light: `#FFFFFF`, dark: `#343432` (Neutral-90 — **changed
  from Forest `#124035` on 2026-07-29** via MCP sync of the dark buttons frame
  `305:488`). This is the same value as dark `bg/default`, so a dark secondary
  button is now a **lime outline directly on the page surface** rather than a
  filled forest chip — the same treatment `button/ghost/bg` already had. Verified
  live: bg `#343432`, border + label lime `#97F881` (9.54:1 on the surface), axe
  0 violations on `Components/Button/Matrix` in dark.
- **2026-10-07 dark re-points** (variable-library sweep): `--color-bg-muted`
  forest → `neutral-75` `#545452` (Input/Textarea/Stepper disabled fill;
  briefly `neutral-50`, rejected because disabled text `#C1C1C1` fell to 1.92:1 —
  now 4.22:1. Same value as dark `border/subtle` + `bg/subtle`, so a disabled
  field reads as a borderless filled block and would vanish on a `bg/subtle` surface),
  `--color-scrollbar-track` forest → `neutral-50` (ScrollArea, Modal, Dropdown),
  `--color-select-item-bg-selected` pastel → `lime` `#97F881` (SelectItem
  checked fill + ring), `--color-toggle-content-segment-active` forest →
  `brand-ocean` `#02271F` (SegmentedToggle), `--color-pill-strong-bg`
  pistache → `snow` `#F2F6F2` (Pill strong). Light mode unchanged.
- `--color-border-subtle` light: `#EDEDED` (Neutral-5), dark: `#545452`
  (Neutral-75 — **changed from Forest `#124035` on 2026-07-29** via `305:488`).
  Note this makes it **identical to `--color-border-default` in dark**, so the
  subtle-vs-default hairline distinction no longer exists there (in light the two
  were already only one step apart, neutral-5 vs neutral-10). Practical effect on
  the text fields, which use `border/subtle` for **disabled** and
  `border/default` for resting: in dark those strokes now match — but the
  disabled state stays unambiguous because its *fill* differs via `bg/muted`
  (forest until 2026-10-07, now `neutral-75` `#545452` — a filled block, 1.64:1
  against the `#343432` page vs forest's 1.08:1). Separately, and
  **pre-dating this change**: dark hairlines at `#545452` are only 1.64:1 on the
  `#343432` surface, and a dark text field is identified by that stroke alone
  (its fill matches the page) — below the 3:1 WCAG 1.4.11 asks of component
  boundaries. Forest was *worse* (~1.35:1), so this sync slightly improves it;
  flagging it as a system-level dark-mode question for the designer, not a
  regression introduced here.
- `--button-ghost-bg` light: `#FFFFFF`, dark: `#343432` (Neutral-90 — authored to
  match `bg/default`; followed it Ocean → charcoal on 2026-06-19)
- `--card-small-bg` light: `#FFFFFF`, dark: `#343432` (Neutral-90 — swapped from
  Ocean `#02271F` on 2026-06-19; read directly from `512:2131` in dark)
- `--dropdown-bg` light: `#FFFFFF` (solid white), dark: `#343432` (Neutral-90,
  solid). **Fully opaque in both modes** as of 2026-06-19 (node `215:243`) — was
  85% translucent white (`#FFFFFFD9`) + backdrop-blur; the component's
  `backdrop-filter` was removed 2026-06-19 (no effect on an opaque fill).
- `--tooltip-bg` light: `#02271F`, dark: `#F2F6F2` (Snow — inverted; Figma has no
  explicit dark resolution yet)
- `--color-shadow-glyph` light: `color-mix(brand-black 16%, transparent)`, dark:
  `color-mix(brand-white 16%, transparent)` — a soft, mode-flipping drop-shadow
  *colour* for glyphs sitting on a coloured chip (used by `SuccessBadge`'s
  check). **Not a Figma variable** — hand-curated in the `EXTRAS` section of
  `scripts/sync-tokens.mjs` (emitted into `:root` + `[data-theme=dark]` + the
  `@media` fallback) so a REST `tokens:sync` reproduces it. Geometry
  (`0 4px 2px`) stays in the component; only the colour flips. See the designer
  task below to promote it into Figma.
- **Info / link family** light: `#0038FF` (`status/link`), dark: `#87A0FF`
  (`status/link-dark`). `link-dark` was retuned `#6B8AFF` → `#87A0FF` on
  2026-06-19 to clear AA (5.05:1) on the new `#343432` bg. **The whole info/link
  family resolves to `link-dark` in dark mode** — `--color-text-link`,
  `--color-icon-info`, AND `--color-info-default/subtle/text`. The three
  `--color-info-*` tokens were previously left inheriting the light `#0038FF` in
  dark (a stale "Warning/Info identical across modes" assumption) — that scored
  1.79:1 on the dark surface (illegible) and was fixed 2026-06-19. **Caveat:**
  `--color-info-*` are code-side semantic tokens (no `color/info/*` variable
  seen in the Figma frame extracts — only `status/link` + `status/link-dark`),
  so after a `tokens:sync` (REST) confirm the info dark resolutions survived
  regeneration; if not, they belong in the hand-curated section of
  `scripts/sync-tokens.mjs`.
- Spacing scale `--space-0`..`--space-13` = `0, 2, 4, 8, 12, 16, 20, 24, 32,
  40, 48, 64, 80, 96 px`
- Radius scale `--radius-{none, sm, md, lg, xl, 2xl, full}` = `0, 2, 4, 8, 12,
  16, 9999 px`

## Storybook addon-a11y

The a11y panel surfaces axe-core violations per story. Two universal
violations apply to every story-as-an-isolated-page (`landmark-one-main`,
`page-has-heading-one`) — fix by wrapping the story render in `<main>` and
using `<h1>` for the top-level title. Foundations + Button + LoginButton
stories already do this.

When a story has a *real* contrast or overlap issue, prefer fixing the
geometry / token use rather than disabling the rule. Past culprits:

- `align-items: baseline` in grid rows where one column has tiny text and the
  other has 60-px display text — fix is `align-items: start`.
- Using `background:` shorthand (axe can't trace the chain reliably) — prefer
  `background-color` explicitly.

## Token sync workflow

The entire token layer comes directly from Figma — never hand-edit
`src/tokens/tokens.css`. When the Figma variable library changes:

```bash
npm run tokens:sync
```

Reads the file's local variables via the Figma REST API, resolves every alias
chain, and rewrites `tokens.css` (+ `figma-variables.json`) end-to-end. The
generated file contains:

1. **Primitives** as literal values in `:root`
2. **Semantic Light** as `var()` aliases in `:root`
3. **Semantic Dark** as `var()` aliases in `[data-theme="dark"]` — only for tokens whose alias differs from light
4. A `@media (prefers-color-scheme: dark)` fallback mirroring the dark block —
   this MUST include the **component-level** dark tokens too (button, card,
   toggle, menu-item, select-item, slider, input, dropdown, shadow…), not just
   the semantic ones. **If you hand-edit `[data-theme="dark"]`, mirror the same
   change here.** A consumer that sets no explicit `data-theme` (e.g. the
   Playbooks prototype) follows the OS via this block; if a component token is
   missing, that consumer renders a broken half-dark UI on a dark OS (dark
   surfaces, light components) while Storybook looks fine (it always forces
   `data-theme="light"`). Storybook can't catch this — verify OS-dark via a
   no-`data-theme` consumer or emulated `prefers-color-scheme`.
5. A **COMPAT** section that forwards legacy kebab-cased names (`--bg-default`, `--button-primary-bg`, …) to the new `--color-…` authoritative names
6. An **EXTRAS** section — hand-curated, mode-flipping tokens that don't yet
   exist as Figma variables. Defined in the `EXTRAS` array near the bottom of
   `scripts/sync-tokens.mjs` (`{name, light, dark}`), emitted into `:root`,
   `[data-theme="dark"]`, AND the `@media (prefers-color-scheme: dark)` fallback
   so OS-dark consumers flip too. Currently holds `--color-shadow-glyph`. When a
   token here is added to Figma, delete its `EXTRAS` entry so the generated
   value takes over.

The compat layer is hand-curated in `scripts/sync-tokens.mjs` (`COMPAT` + `TYPO`
arrays near the bottom). If a token is renamed in Figma, also update the compat
forward there — otherwise old component CSS breaks.

**Setup** — needs a Figma personal access token with `file_variables:read` scope:

```bash
echo "FIGMA_TOKEN=figd_xxx" > .env.local   # gitignored
npm run tokens:sync
```

### Trigger phrase: **"refresh token library"**

When the user says "refresh token library" (or "sync tokens" / "pull the latest
tokens"), do this:

1. **Try the REST script first.** Run `npm run tokens:sync`. If it succeeds,
   you're done — Storybook hot-reloads automatically.
2. **If it errors with "Missing FIGMA_TOKEN"**, fall back to the MCP path
   below. Tell the user the REST sync is authoritative and suggest they
   set up `.env.local` when convenient.

#### BEST no-PAT path: read the variable library via `use_figma` (found 2026-07-29)

**This supersedes the per-frame MCP fallback below and is very nearly as good as
the REST sync.** `use_figma` runs JavaScript in the file, so it can call the
Plugin API's variables endpoints directly:

```js
const collections = await figma.variables.getLocalVariableCollectionsAsync();
const all = await figma.variables.getLocalVariablesAsync();
// each variable has valuesByMode keyed by the Semantic collection's Light/Dark
// modeIds; VARIABLE_ALIAS entries resolve by following raw.id recursively.
```

That returns **every** variable in **every** mode with its alias chain — 86
primitives + 115 semantic colours as of 2026-07-29 — so it finds tokens no frame
consumes and dark values no dark frame exists for. Load `/figma-use` first (it's
a mandatory prerequisite) and keep the script read-only.

**Why this matters, learned the hard way:** the per-frame `get_variable_defs`
path below only ever returns the queried frame's **current mode**, which makes
an authored dark value indistinguishable from an absent one. That misled two
write-ups in a single session — `color/connector/*` was documented as having no
dark resolution when it had one, and the Pill variables were reported as
renamed-to-CSS-syntax when they were never touched. It also can't see a variable
no frame uses. Prefer the library read; drop to per-frame only for geometry.

Two caveats: alpha is lost if you convert paints to 6-digit hex (`overlay/35`
and `shadow/default` carry it — read `.a`), and Figma **gradient** variables
(`gradient/1..3`) still don't serialise.

#### Per-frame MCP fallback (superseded — see above)

Pulls resolved values per-frame via the Figma MCP, diffs against
`figma-variables.json`, and patches anything that changed. Less thorough
than REST (only catches variables consumed by the listed frames), but works
without credentials.

1. Call `get_variable_defs` in parallel for these nodes (these are the same
   nodes listed in `figma-variables.json` → `$meta.extractedFrom`):

   | Node       | Frame                          | Mode source |
   |------------|--------------------------------|-------------|
   | `18:2`     | Foundations main frame         | light       |
   | `55:1913`  | Buttons CTA matrix             | light       |
   | `305:488`  | Buttons dark-mode preview      | **dark**    |
   | `265:1052` | Input fields main frame        | light       |
   | `142:1638` | Small components main frame   | light *or* dark (current Figma mode) |
   | `182:276`  | Dropdown main frame            | light       |
   | `153:19`   | Sidebar main frame             | light       |
   | `153:119`  | Sidebar item hover/selected    | light       |
   | `152:15`   | Ghost hover w/ tooltip         | light       |
   | `401:694`  | Login components main frame    | light       |
   | `512:2130` | PlaybookOption featured        | light *or* dark (current Figma mode — resolved DARK on 2026-07-02) |
   | `512:2129` | PlaybookOption featured hover  | light *or* dark (ditto) |
   | `523:720`  | PlaybookOption small           | light *or* dark (ditto) |
   | `523:719`  | PlaybookOption small hover     | light *or* dark (ditto) |
   | `674:3381` | Pill (neutral/brand/strong)    | light *or* dark (current Figma mode — resolved DARK on 2026-07-14, LIGHT on 2026-07-29) |
   | `757:4`    | Connected / connector status    | light (added 2026-07-29 — the only frame exposing `color/connector/*`) |

   Skip node `12:2` — it's a page, not a frame, and the tool errors with
   "you need to select a layer first."

   **Why these last six were added (2026-07-01):** a "de-green" pass in Figma
   moved several hover/selected/badge states from green tints to neutrals
   (`button/ghost/bgHover` pear→neutral-5, `button/secondary/bgHover`
   pastel→neutral-2-5, and the `card/small/*` badge + hover tokens). The
   original 8-frame set exposed `button/ghost/bgHover` (via 55:1913/265:1052)
   but the card + sidebar-item hover tokens only live in these component frames
   — a first pass that scanned only the original 8 missed them. **Diff EVERY key
   in each payload — do not spot-check.**

2. **Diff every key** in the returned payloads against the equivalent entry
   in `figma-variables.json` (under `primitive`, `foundation`, `component`).
   The mapping is direct: Figma's `color/selectItem/bgSelected` → JSON's
   `component.selectItem.bgSelected.{light|dark}`. Ignore `space/*`,
   `radius/*`, and typography font defs — those rarely change and would
   bloat the diff.

3. **For each changed value, update both files:**
   - `src/tokens/tokens.css` — find the matching `--color-…` line in
     `:root` (light) or `[data-theme="dark"]` (dark). The rule from the
     "Core conventions" still applies: never use literal hex in a semantic
     or component-level token; alias an existing primitive.
   - `src/tokens/figma-variables.json` — update the `{ "light": ..., "dark": ... }`
     entry. Replace `"???"` with the now-resolved hex.

4. **Verify in Storybook** via the preview tools — pick a story that
   exercises the changed token (e.g. `components-selectitem--matrix` for
   `selectItem/*` changes). Confirm the rendered colour matches the new
   Figma resolution, in both light and dark mode if applicable.

#### Things to call out to the user after a sync

- **Number of changed tokens** — even "no changes" is worth saying, so the
  user knows it ran.
- **Any variables they may have edited that aren't in the scanned frames** —
  these won't be detected. For example, a brand-new component-level token
  that isn't yet used in any frame will be invisible to the MCP sync.
- **If a primitive renamed** — the compat layer in `scripts/sync-tokens.mjs`
  needs the new name forwarded too.

## Planned

- **Global focus-visible ring** — a single `:focus-visible` outline style applied
  across all interactively focusable elements (Input, Textarea, Dropdown trigger,
  Button, SelectRow indicator, etc.). Uses `--color-border-focus`. Until this
  lands, components rely on the browser default focus indicator on the native
  focusable element. **Do not add per-component focus rings** — they'll be
  unified by the global rule.

## Open TODOs (handed off to the user)

- **DONE (2026-08-04) — `Pagination` target size, fixed in Figma.** Raised and
  closed the same day, the `Pill` pattern again. `781:3797` shipped as 154×30
  with the page numbers in **one text node** separated by two literal spaces
  (6.44px at `body/sm`), giving page "1" an **11px** pointer target against the
  24px WCAG 2.2 SC 2.5.8 (AA) minimum. The designer re-cut the run as five
  **24×30 cells** at `space/0` and the frame is now **204×30**; code matches it
  exactly. **Worth remembering:** the obvious fix — widen the separator — does
  **not** work. 12px only reaches a ~19px target, and the criterion's *spacing
  exception* needs adjacent centres 24px apart, which for a "1" beside a "2"
  (4.69 and 7.49 of advance) means an ~18px separator: the same visual spread,
  a wider frame (208), and compliance that holds only as long as the glyph
  widths do. A fixed cell satisfies the criterion outright. Any future
  small-text control in this system will hit the same wall — reach for the cell
  first.

- **Designer task — `Pagination` (`781:3797`) still has one variant and no dark
  frame.** The symbol ships a single `Property 1=Default`, so hover, focus,
  disabled and the end-of-range arrow states are all code-side inventions
  (documented under Behaviour beyond Figma), and there is **no dark-mode
  frame** — the dark rendering is inherited from `text/primary` /
  `text/secondary` / `button/ghost/bg` and verified live (white on `#343432`,
  and `#C1C1C1` on `#343432` = 6.93:1), not read off a canvas.

- **DONE (2026-08-03) — neutral `Pill` dark contrast, fixed in Figma.** Raised
  and closed the same day: dark `color/pill/neutral/text` was `neutral/25`
  #C1C1C1 on the `neutral/75` #545452 chip = **4.21:1**, under the 4.5:1 AA
  minimum for 12px Regular, and it hit every `variant="neutral"` Pill (`Pill`'s
  own stories, `AccessTable`, `SkillsTable` — anything with a "Coming soon"
  badge). Per convention 3a no code-side value was invented; the designer
  re-pointed the variable to `neutral/2-5` **#F3F3F2** and it was pulled in via
  the library read. Now **6.84:1** — the same ratio the light pairing already
  had, since light is simply the inverse (#545452 on #F3F3F2). Re-verified axe
  **0 violations in both modes** on `Pill`, `AccessTable` and `SkillsTable`.
  **Worth remembering for the next contrast question:** Figma's checker reports
  the mode the frame is *currently* in, and the Pill has no dark preview frame —
  674:3381 sits in Light, so it showed 6.83:1 and looked fine while the Dark
  resolution of the same variable failed. Check the *variable library* per mode,
  not the frame, before concluding a pairing passes.

- **Designer task / WCAG re-check (2026-06-19):** dark `color/bg/default` changed
  from Ocean `#02271F` to charcoal `#343432` (pulled via MCP sync, verified in
  dark frames `305:488` + `142:1638`). The lighter surface drops contrast for
  anything sitting *directly* on the page default. **link-dark was fixed in Figma
  → `#87A0FF` (5.05:1 on `#343432`, passes AA) and pulled in here (2026-06-19).**
  Still outstanding on the new bg: **text/tertiary `#8A8A89` (4.63 → 3.61) fails
  AA (4.5:1)**, and stop-dark `#F87171` (5.78 → 4.51) is right at the edge — the
  whole reason it replaced `#D91919` was to clear 4.5 on the old Ocean bg.
  Re-verify these two dark pairings; if real, they need darker dark-mode
  resolutions in Figma. (The `#343432` primitive's canonical Figma name is
  `neutral/90`, confirmed 2026-06-19.) **2026-08-10: the text/tertiary failure
  is no longer theoretical — `Breadcrumb` ships as a live 12px consumer
  (ancestor crumbs + separators are tertiary), and axe flags it `serious` on
  both its stories in dark. The fix is the designer's dark re-point, not
  code (convention 3a).** **DONE same day (2026-08-10) — text/tertiary dark
  fixed in Figma.** Jens re-pointed `color/text/tertiary` Dark neutral/50 →
  **neutral/25 `#C1C1C1`** (3.61:1 → **6.93:1**, clears AA); pulled via the
  `use_figma` library read (full 143-colour diff: this was the ONLY change),
  tokens.css `[data-theme=dark]` + `@media` mirror + figma-variables.json all
  updated, and the Breadcrumb dark stories re-ran axe **clean**. Side effect
  worth knowing: `text/secondary`, `text/tertiary` and `text/disabled` now all
  resolve identically per mode (#545452 light / #C1C1C1 dark) — the three-way
  distinction is nominal only. **stop-dark at 4.51:1 stays the open edge
  case.**
- **Designer task:** add a `color/shadow/glyph` variable to Figma — a soft,
  mode-flipping drop-shadow colour (brand-black @ ~16% in light, brand-white @
  ~16% in dark) for glyphs on coloured chips (the `SuccessBadge` check). Code
  currently ships it via the hand-curated `EXTRAS` block in
  `scripts/sync-tokens.mjs` (mirrored into `tokens.css`). Once Figma adopts it,
  delete the `EXTRAS` entry and re-sync. Mirrors the `status-stop-dark` pattern.
- **DONE (confirmed 2026-07-29):** `color/status/stop-dark` now exists in Figma
  as `color/status/Stop dark` (capital S, space), and `color/danger/text`
  aliases it in Dark. `toCss()` folds that to `--color-status-stop-dark` — the
  name already shipped — so no code change is needed. Original ask, for history:
  Code currently ships `--color-status-stop-dark: #F87171` as a primitive because
  `#D91919` only gives 3.12:1 contrast on the dark `brand-ocean` background
  (WCAG AA needs 4.5:1; `#F87171` gives 5.70:1). Mirrors the existing
  `color/status/link-dark` pattern. Once Figma adopts it, the next
  `tokens:sync` run should match — no code change needed.


- **Designer task (2026-07-02):** on the redesigned gradient `PlaybookOption`
  featured card, consider AA contrast on `gradient/1`: white 14px body text
  approaches the leaf `#00A75D` end of the gradient (~2.5:1 against pure
  leaf; the text sits mostly on the emerald side, but tight). Also:
  `gradient/1..3` exist as Figma **gradient variables**, which neither the
  REST sync nor the MCP can serialise — code composes them from primitives in
  `PlaybookOption.module.css`, so gradient edits in Figma need a manual code
  touch, and their dark resolutions (if any) can't be read — the same
  gradients render in both modes. (The solid card tokens DO have dark
  resolutions — pulled 2026-07-02: lime badge / ocean glyph / lime-hover.)
- **Designer task:** add dark-mode preview frames for tooltip, dropdown,
  menuItem, slider, selectItem, sidebar — useful for spot-checking
  visually, though the variable system now resolves dark values regardless.
  **Toggle now HAS a dark resolution** (`470:526` in dark): ON track → Lime,
  knob → Ocean, OFF track unchanged (neutral-50) — added to the
  `[data-theme=dark]` block. Likewise `card/*` (`512:2131`) and
  `toggle/content/*` (`532:2625`) now have verified dark resolutions.
  **2026-06-17 MCP sync:** frame `142:1638` (small components) was in dark mode,
  so the previously-`???` dark resolutions for `tooltip/*`, `scrollbar/*`,
  `slider/*`, `bg/brandSubtle`, `border/default`, `button/ghost/bgHover`,
  `icon/default`, `icon/brand`, `shadow/default` are now filled in
  `figma-variables.json` (tokens.css already rendered them correctly — these
  were JSON-bookkeeping only). `menuItem/*` dark is still `???` (no reachable
  dark frame). `dropdown/bg` left as `#FFFFFFD9` (MCP strips the 85% alpha — use
  the REST sync to confirm).
- **DONE (2026-08-07) — `icon/danger` dark contrast, fixed same day.** The
  2026-08-07 variable sync applied two dark re-points from the library:
  `button/ghost/bgHover` forest → **neutral/75 `#545452`** (de-green, matches
  dark `bg/subtle`), and `icon/danger` Dark **Stop dark `#F87171` → status/stop
  `#D91919`** — the latter flagged as a likely accident (2.44:1 on `#343432`,
  under the 3:1 WCAG 1.4.11 asks of icons; `RequirementItem`'s unmet icon is a
  live consumer). Confirmed with Jens: they re-pointed `danger/default` +
  `danger/subtle` Dark → Stop dark in Figma, and `icon/danger` was completed
  via `use_figma` (`VariableID:47:7`, Dark → `color/status/Stop dark`) — the
  first WRITE to the Figma variable library from code in this repo. The whole
  danger family now resolves `#D91919` light / `#F87171` dark (4.51:1);
  verified in Storybook both modes + axe clean. **Same-day cleanup:** the junk
  Semantic variables `color/Color` and `Color` (both plain `#FFFFFF`, default
  names, accidental) were **deleted from Figma via `use_figma`** on Jens's
  request (`VariableID:756:2301` / `756:2302`, value-checked as plain white
  before removal, 0 matches after). `radius/3xl 2` turned out to be BOUND (ChatInput CTA corners) and the only
  24px radius token — renamed to `radius/3xl` instead of deleted, same day.

- **Designer task / WCAG (2026-07-14):** the dark-mode **neutral Pill** fails
  AA — `pill/neutral/text` `#C1C1C1` (neutral-25) on `pill/neutral/bg`
  `#545452` (neutral-75) is **4.21:1**; 12px body/xs text needs 4.5:1. Axe
  flags it on `Components/Pill/Variants` in dark (the only axe violation in
  the suite). Suggest re-pointing the dark text to neutral-10 `#E2E2E2`
  (≈5.8:1). Light mode passes (6.9:1). Code ships the Figma-authored values
  unchanged per the no-invented-values rule.
- **Designer task (2026-07-15):** on the new "Connecters block"
  (`678:3781`), the hover *card* fill is bound to `card/small/iconBg/default`
  — same #f3f3f2 as `card/small/bg/hover` in light, but in dark it would
  resolve to MOSS (the badge colour) instead of forest (the small-card hover).
  Code ships `card/small/bg/hover`; re-bind the Figma hover fill to match (or
  confirm moss is intended and update `PlaybookOption.module.css`).
- **Designer task (2026-07-14):** add a Disabled/placeholder variant to the
  Figma ghost-button component (`152:15`) — code shipped one ahead of spec
  (glyph `icon/disabled` neutral-50, no hover fill, tooltip retained). Once
  it exists in Figma, re-pull and reconcile the code state with the authored
  values.
- **Designer task:** decide canonical resolution for `color/text/disabled`
  (`#545452` vs `#8A8A89` — depends on which mode aliases through). Verify in
  the Figma Variables panel.
- **DONE (2026-08-07):** both variable-library cleanups are closed —
  `radius/3xl 2` renamed to `radius/3xl`, and the `space/lg`/`space/5`
  duplication resolved by re-binding + deleting the semantic space t-shirt
  scale (see the authoring-quirks section for both).
- **RESOLVED, was a false alarm (2026-07-29 -> corrected 2026-07-29) — the Pill
  variables are fine.** A per-frame `get_variable_defs` read of `674:3381` (and
  the Pill instances inside `142:1638`, `675:3389`, `678:3781`) returned keys
  named `var(--color-pill-neutral-bg)` etc., and I wrote this up as "the
  variables were renamed to CSS syntax and the next REST sync will emit invalid
  declarations". **That was wrong.** Reading the variable library directly
  (`use_figma` -> `getLocalVariablesAsync`) shows exactly six pill variables, all
  correctly named `color/pill/{neutral,brand,strong}/{bg,text}` in the Semantic
  collection with proper Light/Dark aliases, and all six Pill fills correctly
  bound to them. No `var(--color-pill-*)` variable exists anywhere in the file.
  Those keys were an artefact of how the MCP reports names, not Figma data — and
  since `tokens:sync` reads the variable **library**, never frame bindings, there
  was never any risk to the sync. **Lesson: never infer library state from a
  per-frame read; query the library.**
- **RESOLVED (2026-07-29) — `color/connector/*` DID have dark values all along.**
  The first pull shipped no dark override and filed a designer ask, on the
  grounds that "no dark twin of the frame exists". The frame reasoning was
  right but the conclusion was wrong: a per-frame `get_variable_defs` read only
  ever exposes the frame's **current mode**, so it cannot see the other mode's
  value even when one is authored. The library read shows
  `color/connector/Connected` -> `color/green/leaf` `#00A75D` in Dark and
  `color/connector/Not connected` -> `color/neutral/10` `#E2E2E2`. Both are now
  in the `[data-theme=dark]` block and the `@media` mirror. This also retires
  the contrast complaint: the dark connected dot measures **3.97:1** on
  `#343432` (was 2.45:1 with the light emerald inherited), clearing the 3:1
  WCAG 1.4.11 asks of graphical objects, and the not-connected dot is 9.63:1.
- **Component backlog:** Slider (`142:1637` — uses
  already-extracted `--color-slider-*` tokens), full Checkbox / Radio
  form controls built on top of `SelectItem` + `SelectRow` (the visual
  primitives exist; need labelled-group / RadioGroup wrappers if desired),
  Menu item rendered standalone (currently only consumed via `Dropdown`
  in single-select mode), and a `LoginPage` composition that lays out
  `LoginWelcomeImage` + `LoginBlock` + `LoginPageFooter` on a single canvas.
