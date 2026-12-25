---
'@gremorie/rx-forms': minor
'@gremorie/ng-forms': minor
'@gremorie/rx-navigation': minor
'@gremorie/ng-navigation': minor
---

Fab and AppBar for phone screens, in both editions.

- New `Fab` (rx-forms) and `button[gr-fab]`, `a[gr-fab]` (ng-forms): the floating button for the one main action of a screen. Docked to the bottom corner or `position="static"`, with `busy` and `disabled`, and it works as a menu trigger.
- New `AppBar` with `AppBarBack`, `AppBarStart`, `AppBarTitle` and `AppBarActions` (rx-navigation), and `gr-app-bar` (ng-navigation): the top of a phone screen. With `large`, the title shrinks as the content scrolls, without moving the content.
- `TabBar` takes an `action` (Angular: `grTabBarAction`): a Fab beside the bar, outside the `<nav>`. The bar narrows to make room.
