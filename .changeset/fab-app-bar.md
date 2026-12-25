---
'@gremorie/rx-forms': minor
'@gremorie/ng-forms': minor
'@gremorie/rx-navigation': minor
'@gremorie/ng-navigation': minor
'@gremorie/ng-overlays': minor
'@gremorie/tokens': patch
---

Fab and AppBar for phone screens, in both editions.

- New `Fab` (rx-forms) and `button[gr-fab]`, `a[gr-fab]` (ng-forms): the floating button for the one main action of a screen. Docked to the bottom corner or `position="static"`, with `busy` and `disabled`, and it works as a menu trigger.
- New `AppBar` with `AppBarBack`, `AppBarStart`, `AppBarTitle` and `AppBarActions` (rx-navigation), and `gr-app-bar` (ng-navigation): the top of a phone screen. With `large`, the title shrinks as the content scrolls, without moving the content.
- `TabBar` takes an `action` (Angular: `grTabBarAction`): a Fab beside the bar, outside the `<nav>`. The bar narrows to make room.
- The `floating` TabBar is now 64px tall (it was 58px), the same as the `ios` one and the Fab. `labels="never"` shows only the icons in any look.
- `gr-dropdown-menu` takes `align` and `sideOffset`, as `gr-popover` does, so a menu near the edge of the screen can open inside it.
- Inactive `TabBar` items use `--secondary-foreground` instead of `--muted-foreground`, so their labels keep AA contrast over colourful content.
- Inside a docked bar (`bg-background-surface`) the accent fill is now translucent, as it already is in menus, so the active tab and hovers no longer look opaque on a translucent bar.
