---
'@gremorie/headless': minor
'@gremorie/rx-forms': minor
'@gremorie/ng-forms': minor
---

NumberField in both editions.

- New `NumberField` (rx-forms) and `gr-number-field` (ng-forms): a number input with step buttons, following the WAI-ARIA spinbutton pattern, with no browser spinner.
- Typed text (`,` or `.`) commits on Enter or blur, rounded to `step` and kept inside `min`/`max`; invalid text reverts and an empty field is `null`.
- Arrow keys step, PageUp/PageDown and Shift+Arrow take `largeStep`, Home/End go to the limits; the buttons stay out of the tab order and repeat while held.
- Angular: `[(value)]`, `formControl` and `ngModel`.
- New entry point `@gremorie/headless/number-field` with the shared parsing, clamping, stepping and keys.
