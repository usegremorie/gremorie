# @gremorie/ng-display

## 0.13.1

### Patch Changes

- 3dad00b: Avatar: initials stay centered at their normal size inside an AvatarGroup. The group no longer restyles the avatars it holds; the next face simply covers the edge of the previous one.
  - @gremorie/headless@0.13.1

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

- 2a7f81c: Add QrCode (React) and gr-qr-code (Angular): a scannable code drawn as one SVG path and colored by tokens, with value, error correction level (L, M, Q, H), size (sm, md, lg), an accessible name and an optional centered icon. Encoded with uqr.

### Patch Changes

- Updated dependencies [000c92e]
- Updated dependencies [d6517f4]
- Updated dependencies [34b3b1f]
  - @gremorie/headless@0.13.0

## 0.12.0

### Patch Changes

- 538cacd: Background tokens: every component part paints with one semantic token, and the theme sets its value per mode.

  - Hover colours are derived from the fill itself: `bg-primary-hover`, `bg-secondary-hover`, `bg-destructive-hover` and `bg-field-hover` darken on light and lighten on dark, driven by `--hover-shift` and `--hover-opacity`. No hover token per colour.
  - New `--selected` (the active tab on its track); Card and PromptInput draw their contour with `--border`, plus a black and white alpha scale (`--color-black-a*`, `--color-white-a*`).
  - Fields, checkboxes, radios and input groups fill with `bg-field` (the input colour at 30%) in both modes.
  - `--destructive-foreground` is near-black in dark mode, so text on the lighter red fill reads.
  - PromptInput fills with `--card` in both modes. No component swaps a background or ring with `dark:` any more, and none paints a background with `--foreground`.

- 538cacd: Parity fixes between the React and Angular editions.

  - `gr-dropdown-menu` no longer crashes on render. The trigger handed a template ref to the brain popover trigger, which expects a popover; it now opens the popover of the enclosing root, and the sibling `<ng-template brnPopoverContent>` needs no ref. `[content]` stays accepted (a template ref is ignored). The same fix applies to `gr-popover-trigger`, `gr-context-menu-trigger` and `open-in-trigger`. `gr-dropdown-menu-trigger` gains an `ariaLabel` input for icon-only triggers.
  - `gr-accordion-content` hides closed panels (they kept their full height). Item, trigger and content take a `class` input merged with `cn`.
  - Checkbox draws a dash when indeterminate, in both editions (it drew a check). The `gr-checkbox` host no longer adds a text line box, so a checkbox row is as tall as in React (16px, was 24px).
  - `gr-input-group-input` stretches like React (`flex-1`), reaches the group's padding rules through its host, uses the React `Input` height (32px), and exposes `valueChange`, `ControlValueAccessor` and `inputmode`, like `gr-input`. `gr-input-group-textarea` lets its group grow, and an addon holding `gr-input-group-button` gets the same edge offset as in React.
  - `gr-*` hosts merge a consumer `class` with `cn`, so it overrides built-in classes as `className` does in React (badge outline border, card, sidebar group and menu button, toggle-group item, alert, avatar, item, table, tabs, pagination, breadcrumb, menubar, navigation menu, progress, skeleton, spinner, resizable and others). `gr-toggle-group-item` keeps the outer corners rounded only on the first and last item.
  - `gr-select-trigger` takes an `id`, so a `<label for>` points at the trigger button.
  - React `SidebarSeparator` no longer overflows its sidebar by 16px.
  - Angular AreaChart puts `aspect-video` on the padded frame, as React does, and strokes only the top edge (1px, the React default) instead of the whole closed area.
  - `gr-slider` keeps the per-thumb `thumbAriaLabel` (the brain thumb overwrote it).
  - `gr-switch` takes an `ariaLabel` input, forwarded to the switch button (React `aria-label`).
  - Angular Calendar shows the selected day: it styled `data-[selected]`, but the brain marks a picked day with `data-selected-single` (range start/end get the same fill, range middle the accent).
  - React Calendar root is `relative`, so the previous/next buttons stay inside the calendar instead of escaping to the page corners.
  - Angular bar charts key their bands by index, not label: repeated categories (J, F, M, A, M, J) keep one bar each, as in React.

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

### Minor Changes

- MediaRangePlayer and WordTimeline, the Angular editions of the React components
  in `@gremorie/rx-display` 0.10.0 (`gr-media-range-player`, `gr-word-timeline`).

  `gr-media-range-player` plays one clip of a longer source inside a context
  window, stops exactly at the out point, and exposes `seek`, `playRange` and
  `pause` as public methods (the React ref handle), so a sibling can drive it
  through a template reference. React `onTimeUpdate` is the `timeUpdate` output.

  `gr-word-timeline` picks clip in/out by clicking transcript words. The range
  never inverts, the strip is one tab stop with arrow-key navigation, and the
  clip state is carried in text and borders, not color alone. `value` pairs with
  the `valueChange` output, so `[(value)]` works; React `onSeek` is the `seek`
  output. Now depends on `@gremorie/ng-forms` (ToggleGroup) as a peer.

  Both are Storybook-only for now: no docs page or registry entry yet.

## 0.9.0

## 0.8.0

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

### Patch Changes

- 9764bf2: Packaging consistency fixes.

  - **@gremorie/angular** now includes the `ng-forms`, `ng-navigation` and
    `ng-overlays` categories (it previously shipped only 6 of 9, so the meta was
    missing forms, Sidebar/Tabs and Dialog/Popover/Command).
  - Fixed a broken `exports` map in `ng-core`, `ng-display`, `ng-feedback`,
    `ng-forms`, `ng-navigation`, `ng-overlays` and `@gremorie/angular`: the
    `import` condition pointed at a non-existent `./fesm2022/<name>.mjs` file
    (ng-packagr emits `gremorie-<name>.mjs`). ng-packagr now generates the correct
    map.
  - `@gremorie/ng-ai`: removed a stray `peerDependenciesMeta` block (`@angular/cdk`
    was never a dependency).
  - Unified internal `@gremorie/*` peer/dependency version floors to `>=0.5.1`.

## 0.5.1

## 0.4.0

### Minor Changes

- rx-ai AI Elements fidelity reimport, theming fixes (named themes in light mode, clay scale on the Claude brand), Fumadocs AI section + Storybook regroup, the component-docs audit, and the tabbed Preview/Code docs surface (ComponentPreview with build-time source extraction) on every component page.

## 0.3.0

## 0.2.0

## 0.1.0

### Minor Changes

- Initial public release of Gremorie — the AI-native design system, React and Angular editions.

  Highlights since the pre-release groundwork:
  - **Angular Carousel** (`@gremorie/ng-display`) — Embla-backed slide region (gn-carousel + content + item + previous + next), mirroring the React `Carousel` (shadcn pattern).
  - **Angular InlineCitation** (`@gremorie/ng-ai`) — footnote citation with a `@spartan-ng/brain` hover-card, `gn-badge` trigger and a `gn-carousel` for multi-source detail. Mirrors the React `InlineCitation`.
  - **React Storybook** for the `rx-*` packages, with stories across every shared AI primitive (Message, Conversation, Reasoning, PromptInput family, Sources, Suggestion, Task, Tool, ChainOfThought, CodeBlock, Toolbar, InlineCitation).
  - Registry items added for `ng-carousel` and `ng-inline-citation` (installable via `gremorie add`).
