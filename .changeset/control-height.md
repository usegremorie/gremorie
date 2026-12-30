---
'@gremorie/tokens': minor
'@gremorie/ng-core': minor
'@gremorie/rx-forms': minor
'@gremorie/ng-forms': minor
'@gremorie/rx-ai': patch
'@gremorie/ng-ai': patch
'@gremorie/rx-artifacts': patch
'@gremorie/ng-overlays': patch
---

The default height of controls is now a theme setting, in both editions.

- New token `--control-height`, 32px by default. It sets Button, Toggle, Input, InputGroup, NumberField, Select and the ColorPicker fields at once, so they always line up.
- Add `data-control-height="36"` to `<html>` for 36px controls, or set `--control-height` to any other value. InputGroup and NumberField were 36px tall before this version.
- The `xs`, `sm` and `lg` sizes keep their own height, and so do the controls of PromptInput and Context (32px).

Angular: the OpenInChat trigger and the DialogFooter close button now have this same height. They were 36px tall, out of line with the buttons next to them.

Update `@gremorie/tokens` together with the component packages: without the new token the controls have no height of their own.
