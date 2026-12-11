# @gremorie/headless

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

- 34b3b1f: NumberField in both editions.

  - New `NumberField` (rx-forms) and `gr-number-field` (ng-forms): a number input with step buttons, following the WAI-ARIA spinbutton pattern, with no browser spinner.
  - Typed text (`,` or `.`) commits on Enter or blur, rounded to `step` and kept inside `min`/`max`; invalid text reverts and an empty field is `null`.
  - Arrow keys step, PageUp/PageDown and Shift+Arrow take `largeStep`, Home/End go to the limits; the buttons stay out of the tab order and repeat while held.
  - Angular: `[(value)]`, `formControl` and `ngModel`.
  - New entry point `@gremorie/headless/number-field` with the shared parsing, clamping, stepping and keys.

## 0.12.0

### Minor Changes

- 0fa4309: ColorPicker in both editions.

  - New `ColorPicker` (rx-forms) and `gr-color-picker` (ng-forms) with the same parts: area, channel sliders for hue, alpha, lightness and chroma, a text field in oklch, hex, rgb or hsl, format select, eye dropper where the browser has one, swatches and saved colours. Popover or `inline`; the Angular edition also works with `formControl` and `ngModel`.
  - Values stay in OKLCH while editing, so a colour keeps its hue at chroma 0 and wide-gamut choices are not lost; hex, rgb and hsl print the closest sRGB colour.
  - New `@gremorie/headless` package (entry point `@gremorie/headless/color-picker`) with the shared logic (colour model, keyboard steps, area geometry, saved colours), installed with the component.
