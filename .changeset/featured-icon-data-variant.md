---
'@gremorie/rx-display': patch
'@gremorie/ng-display': patch
---

FeaturedIcon: the look is now exposed as `data-variant` instead of `data-theme`. `data-theme` is the attribute that switches the page theme, so on a page whose stylesheet has a `[data-theme='light']` rule the icon kept the light colors in dark mode. If you styled it through `[data-theme]`, use `[data-variant]`. The `theme` prop is unchanged.
