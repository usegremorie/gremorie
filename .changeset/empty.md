---
'@gremorie/rx-feedback': minor
'@gremorie/ng-feedback': minor
---

New `Empty` (rx-feedback) and `gr-empty` (ng-feedback): what a list, a table or a whole screen shows when there is nothing in it yet.

- `EmptyMedia` takes an icon, on a small tile with `variant="icon"`, or any illustration.
- `EmptyTitle` is a real heading. Pick its level with `as`, from `h1` to `h6`, or `div`; the look stays the same.
- `EmptyActions` lines up one or two buttons and wraps them when they do not fit.
- `EmptyContent` holds anything else, such as a search field.
- `@gremorie/ng-feedback` now lists `@angular/common` as a peer dependency. Every Angular app already has it.
