---
'@gremorie/tokens': minor
'@gremorie/headless': minor
'@gremorie/rx-display': minor
'@gremorie/ng-display': minor
'@gremorie/ng-overlays': minor
---

Interactive AvatarGroup in both editions.

- `AvatarGroup` lifts the hovered, focused or open member in front of the group (`animated`, on by default; no scaling with reduced motion) and renders `role="group"`.
- New `AvatarGroupItem`: a focusable member (button, link with `href`, or `asChild`) to use as a hover card trigger.
- New `AvatarGroupAction`: the trailing button. `overflow="auto"` shows the number (circle up to 99, then a pill, compact from 1000), `cap` shows `99+`, `icon` shows an ellipsis; children replace the content. It is a real button, so it opens any overlay composed around it (popover with a searchable list, hover card, dropdown, drawer).
- `AvatarGroupCount` takes the same `count`, `overflow`, `cap` and `locale`, for a group that is one trigger (the mobile bottom sheet pattern).
- Angular: the parts sit on native elements (`button[gr-avatar-group-item]`, `a[gr-avatar-group-item]`, `button[gr-avatar-group-action]`). New `grHoverCardTriggerFor` and `grPopoverTrigger` directives in ng-overlays make any element the trigger, and `BrnHoverCardContent`, `BrnPopoverContent` and `BrnDrawerContent` are re-exported, so nothing is imported from the engine.
- New motion tokens: `--duration-fast`, `--duration-normal` and `--ease-standard`.
- New entry point `@gremorie/headless/avatar-group` with the shared overflow rule and accessible name.
