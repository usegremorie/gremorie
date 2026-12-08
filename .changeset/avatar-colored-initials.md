---
'@gremorie/tokens': minor
'@gremorie/headless': minor
'@gremorie/rx-display': minor
'@gremorie/ng-display': minor
---

Colored avatar initials in both editions.

- `AvatarFallback` / `gr-avatar-fallback` color the initials by default: a soft fill with solid initials. New `color` prop (`auto` by default, one of eight hues, or `neutral` for the previous gray) and `seed`, the text that picks the hue (defaults to the fallback's text; pass the person's name). The same person keeps the same color everywhere. `data-color` exposes the resolved hue.
- New semantic tokens: eight decorative pairs, `--decorative-{red,orange,amber,green,teal,blue,violet,pink}` (soft fill) and `--decorative-*-foreground` (solid text), with Tailwind utilities (`bg-decorative-blue`, `text-decorative-blue-foreground`). Light uses steps 100 / 700, dark 900 / 300; every pair clears 4.5:1.
- New entry point `@gremorie/headless/avatar-color`: the palette and the stable hue for a name (FNV-1a).
- Angular: `gr-avatar-fallback` gains a `class` input, like React `className`.
