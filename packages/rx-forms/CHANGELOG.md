# @gremorie/rx-forms

## 0.13.1

### Patch Changes

- @gremorie/headless@0.13.1

## 0.13.0

### Minor Changes

- a08b32d: New Dropzone component in both editions: a drop target for files that also opens the native picker (click, Enter, Space), validates `accept`, `maxSize` and `maxFiles`, and reports accepted and rejected files. State in `data-drag-active`, `data-drag-reject`, `data-disabled` and `data-invalid`. React wraps `react-dropzone` (new dependency of `@gremorie/rx-forms`); Angular uses native drag and drop with the same rules and error codes, and `filesDropped` / `filesAccepted` / `filesRejected` outputs.
- 34b3b1f: NumberField in both editions.

  - New `NumberField` (rx-forms) and `gr-number-field` (ng-forms): a number input with step buttons, following the WAI-ARIA spinbutton pattern, with no browser spinner.
  - Typed text (`,` or `.`) commits on Enter or blur, rounded to `step` and kept inside `min`/`max`; invalid text reverts and an empty field is `null`.
  - Arrow keys step, PageUp/PageDown and Shift+Arrow take `largeStep`, Home/End go to the limits; the buttons stay out of the tab order and repeat while held.
  - Angular: `[(value)]`, `formControl` and `ngModel`.
  - New entry point `@gremorie/headless/number-field` with the shared parsing, clamping, stepping and keys.

### Patch Changes

- d401b45: Switch: every size follows one rule, track length = two thumbs plus a 2px gap on each side. The default track is 36px long instead of 44px (height stays 20px, thumb travels 16px); `sm` already matched (28 × 16px).
- Updated dependencies [000c92e]
- Updated dependencies [d6517f4]
- Updated dependencies [34b3b1f]
  - @gremorie/headless@0.13.0

## 0.12.0

### Minor Changes

- 0fa4309: ColorPicker in both editions.

  - New `ColorPicker` (rx-forms) and `gr-color-picker` (ng-forms) with the same parts: area, channel sliders for hue, alpha, lightness and chroma, a text field in oklch, hex, rgb or hsl, format select, eye dropper where the browser has one, swatches and saved colours. Popover or `inline`; the Angular edition also works with `formControl` and `ngModel`.
  - Values stay in OKLCH while editing, so a colour keeps its hue at chroma 0 and wide-gamut choices are not lost; hex, rgb and hsl print the closest sRGB colour.
  - New `@gremorie/headless` package (entry point `@gremorie/headless/color-picker`) with the shared logic (colour model, keyboard steps, area geometry, saved colours), installed with the component.

- 538cacd: Add the `Field` family, a port of shadcn/ui `Field`, to both editions: `Field`, `FieldLabel`, `FieldTitle`, `FieldDescription`, `FieldError`, `FieldContent`, `FieldGroup`, `FieldSet`, `FieldLegend` and `FieldSeparator` (Angular: `gr-field`, `gr-field-label`, and so on). It composes a label, a control, helper text and an error into one accessible field, with `vertical`, `horizontal` and `responsive` orientations, and a `Field` inside a `FieldLabel` becomes a choice card for a radio, checkbox or switch. The selected card takes the `--primary` border and the `--accent` fill, both existing semantic tokens, so no token changes.

  Angular fixes that Field depends on: `gr-input`, `gr-textarea`, `gr-checkbox`, `gr-switch`, `gr-radio-group-item` and the input-group controls no longer leave a duplicate `id` on the host element, so a `for` pointing at the control reaches it (a label click now focuses or toggles it). `gr-radio-group-item` exposes `data-state` (`checked` or `unchecked`), as the Radix item does.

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

- Updated dependencies [0fa4309]
  - @gremorie/headless@0.12.0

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
