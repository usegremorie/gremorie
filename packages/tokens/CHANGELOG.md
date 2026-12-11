# @gremorie/tokens

## 0.13.1

## 0.13.0

### Minor Changes

- 000c92e: Colored avatar initials in both editions.

  - `AvatarFallback` / `gr-avatar-fallback` color the initials by default: a soft fill with solid initials. New `color` prop (`auto` by default, one of eight hues, or `neutral` for the previous gray) and `seed`, the text that picks the hue (defaults to the fallback's text; pass the person's name). The same person keeps the same color everywhere. `data-color` exposes the resolved hue.
  - New semantic tokens: eight decorative pairs, `--decorative-{red,orange,amber,green,teal,blue,violet,pink}` (soft fill) and `--decorative-*-foreground` (solid text), with Tailwind utilities (`bg-decorative-blue`, `text-decorative-blue-foreground`). Light uses steps 100 / 700, dark 900 / 300; every pair clears 4.5:1.
  - New entry point `@gremorie/headless/avatar-color`: the palette and the stable hue for a name (FNV-1a).
  - Angular: `gr-avatar-fallback` gains a `class` input, like React `className`.

- d6517f4: Interactive AvatarGroup in both editions.

  - `AvatarGroup` lifts the hovered, focused or open member in front of the group (`animated`, on by default; no scaling with reduced motion) and renders `role="group"`.
  - New `AvatarGroupItem`: a focusable member (button, link with `href`, or `asChild`) to use as a hover card trigger.
  - New `AvatarGroupAction`: the trailing button. `overflow="auto"` shows the number (circle up to 99, then a pill, compact from 1000), `cap` shows `99+`, `icon` shows an ellipsis; children replace the content. It is a real button, so it opens any overlay composed around it (popover with a searchable list, hover card, dropdown, drawer).
  - `AvatarGroupCount` takes the same `count`, `overflow`, `cap` and `locale`, for a group that is one trigger (the mobile bottom sheet pattern).
  - Angular: the parts sit on native elements (`button[gr-avatar-group-item]`, `a[gr-avatar-group-item]`, `button[gr-avatar-group-action]`). New `grHoverCardTriggerFor` and `grPopoverTrigger` directives in ng-overlays make any element the trigger, and `BrnHoverCardContent`, `BrnPopoverContent` and `BrnDrawerContent` are re-exported, so nothing is imported from the engine.
  - New motion tokens: `--duration-fast`, `--duration-normal` and `--ease-standard`.
  - New entry point `@gremorie/headless/avatar-group` with the shared overflow rule and accessible name.

### Patch Changes

- 7c53599: Chart decisions.

  - The tooltip `dashed` indicator is a 3px left border (`border-l-3`) in both editions: at 1px or 2px it read as a solid line.
  - The sequential palette is one scale for both themes: `--chart-seq-1` to `--chart-seq-5` are blue 100/300/500/700/900, and a bigger value is always darker. The dark override is gone.
  - Angular line and area charts key their points by index, not label: repeated x labels (J, F, M, A, M, J...) keep one point each, as in React. The label is only the tick text.

## 0.12.0

### Minor Changes

- 109508f: Appearance presets and a responsive drawer.

  - Tokens: three optional attributes on `<html>`. `data-accent` (neutral, violet, blue, teal, green, orange, rose, red or `custom` with your own `--seed`) moves primary, ring and the checked switch onto the colour's scale (`--seed-50` to `--seed-950`); `data-translucency` switches floating surfaces between `solid`, `subtle` (default) and `immersive` (page on the colour, translucent surfaces); `data-tonal="on"` tints the neutral semantics with the colour's hue. `data-menu="solid"` stays as an alias.
  - `useIsMobile()` (rx-overlays) and `injectIsMobile()` (ng-overlays) to open a menu as a popover on desktop and a bottom drawer on a phone; the Drawer page documents the pattern.
  - Angular Drawer now drags to dismiss, built on the brain Drawer. Breaking for Angular: set `direction` on `gr-drawer` (was `side`) and render the panel from `<ng-template brnDrawerContent>`.
  - The React sidebar uses the shared `useIsMobile`.

- 538cacd: Background tokens: every component part paints with one semantic token, and the theme sets its value per mode.

  - Hover colours are derived from the fill itself: `bg-primary-hover`, `bg-secondary-hover`, `bg-destructive-hover` and `bg-field-hover` darken on light and lighten on dark, driven by `--hover-shift` and `--hover-opacity`. No hover token per colour.
  - New `--selected` (the active tab on its track); Card and PromptInput draw their contour with `--border`, plus a black and white alpha scale (`--color-black-a*`, `--color-white-a*`).
  - Fields, checkboxes, radios and input groups fill with `bg-field` (the input colour at 30%) in both modes.
  - `--destructive-foreground` is near-black in dark mode, so text on the lighter red fill reads.
  - PromptInput fills with `--card` in both modes. No component swaps a background or ring with `dark:` any more, and none paints a background with `--foreground`.

- 538cacd: Components in both editions style with tokens instead of hard-coded values.

  - New tokens: `--radius-xs` (`calc(var(--radius-base) * 0.2)`, `rounded-xs`), `--text-2xs` (0.625rem, `text-2xs`), `--animate-pop-in` and `--animate-fade-in`.
  - Checkbox corners use `rounded-xs` (2px at the default base, was 4px). Chart-artifact legend swatches go from 3px to `rounded-xs`.
  - InputGroup addon `kbd`, InputGroup `xs`/`icon-xs` buttons and the Angular PromptInput header/footer referenced an undefined `--radius`, which rendered square corners; they now use `rounded-sm`.
  - The Toaster (Sonner) set `--border-radius: var(--radius)`, an undefined token, so toasts had square corners; both editions now use `var(--radius-md)`, like Popover and DropdownMenu.
  - The outline SidebarMenuButton wrapped its oklch border token in `hsl()`, which dropped the outline; it now uses the token directly.
  - Pixel values moved to the spacing scale with the same rendered size (`ring-3`, `min-w-32`, `w-60`, `text-2xs`, ...); InputGroup negative offsets snap to the scale (under 1px of difference).

## 0.11.0

### Minor Changes

- 4a6e62f: Visual refinement across the system, in both editions.

  - Surfaces: menus, selects, popovers and hover cards are translucent by default (`bg-popover-surface`, opt out with `<html data-menu="solid">`); cards drop the border for a 1px ring with a shadow (lighter in light mode); the Assistant reads on `--background` with cards in white.
  - Controls: 32px default height, filled inputs and textareas, softer secondary foreground, hover changes the background only, no negative letter-spacing.
  - Switch: 20x44 / 16x28 with 2px around a round white thumb; new `switch-checked` token (primary by default, foreground 60% in the neutral dark, each colour theme's own primary).
  - PromptInput: `layout="inline"` (one row with a "+" menu), tools collapse into an overflow menu (`collapse`, `PromptInputToolsExpanded` / `Collapsed`), action menu submenus, radio, checkbox, switch and separator parts, `PromptInputSubmit` `label`. Angular: the action menu is now a compound (`ariaLabel` and `tooltip` live on `prompt-input-action-menu-trigger`).
  - Assistant: `composerLayout`, `toolsCollapse`; the conversation reads in a centred column of at most 768px.
  - Charts and artifacts: `BarChart` `maxBarSize` (default 48); the chart in `ChartArtifact` keeps 16:9 up to 288px and drops its own frame; `CodeBlockCopyButton` `tooltip`; code blocks show scrollbars on hover; the artifact view toggle shows its selected state.
  - Fixes: Toggle shows its on state under a Tooltip; Angular `Label` no longer draws a passed box twice; Angular `RadioGroupItem` keeps its 16px size in flex rows; React gains `PromptInputActionMenuSeparator`.

## 0.10.0

## 0.9.0

### Minor Changes

- 92be03d: One token source, every platform: `@gremorie/tokens` now builds from W3C DTCG

  The tokens moved from hand-written CSS to **W3C DTCG 2025.10 JSON**, compiled by
  Style Dictionary. `theme.css` and the theme files keep every value they had in
  0.8.0 (a test compares them token by token). The CSS text does change where the
  value does not: OKLCH lightness is written as a number (`0.971` instead of
  `97.1%`), alpha too (`0.1` instead of `10%`), font names are quoted, some
  comments are reworded, and three hex comments moved by one step because their
  colours sit outside sRGB.

  The same source now ships for native and JavaScript platforms:

  - **`@gremorie/tokens/tokens.json`** and **`import { themes } from '@gremorie/tokens'`**:
    every theme and mode, each colour as sRGB hex and OKLCH, radius and font stacks.
  - **`@gremorie/tokens/compose/GremorieColorSchemes.kt`**: a complete Material 3
    `ColorScheme` (all 48 roles) per theme and mode. Twelve roles take a semantic
    token (the shadcn `secondary` fills `secondaryContainer`); the other 36 are
    derived with Material Color Utilities, from the theme's primary, except the
    surface ladder, which is anchored to the theme background.
  - **`@gremorie/tokens/swift/GremorieTokens.swift`**: the semantic colours for
    SwiftUI.

  A seventh theme, **Purple**, adapts the Fumadocs Purple preset, with two
  foregrounds corrected so every text pair clears WCAG AA. It is available in both
  the React and Angular editions through `data-theme="purple"`. Every
  theme and mode is now checked for contrast; the pairs that 0.8.0 already shipped
  under AA are listed with their reason in `contrast-deviations.json`.

## 0.8.0

### Minor Changes

- 5e43998: A real categorical scale for charts: `--chart-cat-1..5`

  The `--chart-1..5` tokens were declared categorical, used as categorical, and
  built as neither. Measured against the data-viz palette checks they failed in
  both modes: `chart-3` read close to gray in light (chroma 0.07), `chart-4` and
  `chart-5` were two ambers a full-colour reader could barely tell apart (ΔE 7.4),
  and light and dark used entirely different hues — series 1 was orange in light
  and blue in dark, so a reader's colour memory died on a theme switch.

  `--chart-cat-1..5` replaces them: blue, amber, green, cyan, pink, one primitive
  family per slot, the same family in both modes with only the step changing
  (500 light, 600 dark). Every pair is checked for lightness band, chroma floor,
  separation under simulated protanopia and deuteranopia, separation for full
  colour vision, and contrast. `--chart-1..5` now alias the new scale, so nothing
  breaks.

  Five is where these ramps stop separating — a sixth family collapses against one
  of the five under colour-vision deficiency whichever one it is. Past the fifth
  series the scale repeats, which is what Notion's categorical scheme does and for
  the same reason.

  The scale is no longer themeable. Every theme was overriding it into a single
  hue family — three clay steps, five greens — which encodes order rather than
  identity and left two series differing only in lightness. Brand colour stays on
  the chrome.

- 5e43998: The four remaining chart schemes, and a Brand ramp

  `/tokens/chart/` documented five schemes and shipped none of them — the pages
  described `--color-chart-seq-*`, `-div-*`, `-status-*` and `-cmp-*` tokens that
  existed nowhere in the CSS. All four now exist, in light and dark.

  - **Sequential** — one hue, light to dark, read by lightness so it survives
    colour-vision deficiency by construction. Steps 200/400/600/800/950: the
    documented 600→700 measured ΔL 0.058, under the 0.06 the eye needs.
  - **Divergent** — blue against red around a neutral pivot, for data with a
    meaningful middle. Inner stops moved to 300; at 200 the three central values
    sat within ΔL 0.04 and the pivot read as a brightness spike.
  - **Status** — success, warning and error alias the semantic tokens rather than
    restating them, so "green means ok" has one answer. Info and neutral are new.
  - **Comparison** — one highlight over neutral backdrops. The highlight is the
    brand colour, and the backdrop inverts in dark mode, where a light grey would
    read as the highlight.

  `--color-brand-50..950` is new: the consumer's own colour, shipped ready so a
  brand can be applied by overriding eleven steps rather than by building a ramp
  first. It defaults to indigo's values — a placeholder with a real value, far
  enough from `--chart-cat-1` that the two do not read as the same blue before
  anyone customises anything.

### Patch Changes

- 5e43998: Nudge `amber-500` inside the chart lightness band

  `oklch(76.9% …)` quantises to L 0.7724 in 8-bit sRGB, just over the 0.77
  ceiling a categorical chart slot has to sit under — so the colour on screen
  failed a check the declared value appeared to pass. 76.6% lands at 0.7682 with
  margin. The shift is one step in the blue channel (`#fe9a00` → `#fc9900`), and
  `--warning`, the only other token on this step, keeps 9.14:1 against its
  foreground where the floor is 4.5.

  With this the categorical scale passes every check in both modes.

## 0.7.0

### Minor Changes

- b6ca882: Badge: add `warning` (amber) and `success` (green) status variants

  The Badge now ships the full trio of status fills — `destructive` (error),
  `warning` (attention) and `success` (ok) — so a state chip (e.g. a 50/30/20
  budget "Ok / Attention / Over" indicator) no longer has to fall back to
  `secondary`/`default`. Both editions get the variants (React
  `@gremorie/rx-display`, Angular `@gremorie/ng-display`); the shared Badge
  contract is updated to match.

  Tokens: adds semantic `--warning` / `--warning-foreground` (amber, bound to the
  `amber-500`/`amber-400` primitives) and rebinds `--success` to the `green-700`
  (light) / `green-400` (dark) primitives so the solid fill clears **WCAG AA
  4.5:1** for small text in both themes — the previous hand-tuned `--success`
  value failed contrast in light mode. `FeaturedIcon`'s `success` variant
  inherits the fix.

## 0.6.0

### Minor Changes

- ae4db57: Consistent, themed scrollbars across both editions.

  - **`@gremorie/tokens`**: adds a scrollbar baseline (`scrollbar-width: thin` +
    `scrollbar-color` on the `--border` token). Every scroll area in both the React
    and Angular editions inherits a thin, themed bar automatically — no
    per-component wiring — and it re-themes in light and dark.
  - **`@gremorie/ng-containers`**: `ScrollArea` is now a real component,
    `<gr-scroll-area>`, at name, anatomy and behaviour parity with React's
    `<ScrollArea>`. It renders its own overlay scrollbar (the bar floats over the
    content, takes no layout space, fades in on hover) with a draggable thumb and
    click-to-jump on the track.

    **Breaking (surface):** the previous `ng-scrollbar[gremorie]` directive is
    gone — use `<gr-scroll-area class="h-64 w-56 rounded-md border">` instead. The
    `ngx-scrollbar` peer dependency was removed (it has no Angular 21 release and
    never initialised, so the overlay never actually rendered).

## 0.5.1
