# @gremorie/rx-ai

## 0.13.1

## 0.13.0

### Minor Changes

- 2675bc5: Context: `ContextTrigger` takes `display` (`full`, `compact`, `auto`). `compact` shows the ring alone; `auto` drops the percentage once the PromptInput is narrower than 24rem. Angular selectors are now `gr-context`, `gr-context-trigger` and so on; the unprefixed names still work and are deprecated. The Angular ring now clamps at 100% and the trigger carries the same accessible name as React.

## 0.12.0

### Patch Changes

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

## 0.8.0

## 0.7.0

## 0.6.0

## 0.5.1

### Patch Changes

- Security and packaging hardening.
  - **ng-ai**: fix a stored XSS in `MessageResponse` — model markdown was rendered
    through `marked` and `bypassSecurityTrustHtml`, bypassing Angular's sanitizer.
    Output is now sanitized. (GHSA-6546-2p2g-rxhq)
  - **rx-core**: remove React and Storybook from runtime `dependencies` so
    consumers no longer get a duplicate React install.
  - **rx-data**: validate series color/key before interpolating into the chart
    `<style>` block, closing a CSS/HTML injection vector on model-supplied data.
  - **rx-artifacts / ng-artifacts**: drop `allow-same-origin` from the WebPreview
    iframe sandbox and validate iframe/citation URL schemes.
  - **rx-ai**: scheme-validate citation `href`s (blocks `javascript:`).
  - **ng-ai / ng-artifacts / ng-data / ng-navigation**: remove build-only tooling
    (`vite`, `@nx/vite`, `@analogjs/*`, `@angular/compiler`) from
    `peerDependencies`; consumers no longer see spurious unmet-peer warnings.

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
