# @gremorie/react

## 0.13.1

### Patch Changes

- Updated dependencies [3dad00b]
  - @gremorie/rx-display@0.13.1
  - @gremorie/rx-core@0.13.1
  - @gremorie/rx-ai@0.13.1
  - @gremorie/rx-forms@0.13.1
  - @gremorie/rx-overlays@0.13.1
  - @gremorie/rx-feedback@0.13.1
  - @gremorie/rx-containers@0.13.1
  - @gremorie/rx-data@0.13.1
  - @gremorie/rx-navigation@0.13.1

## 0.13.0

### Patch Changes

- Updated dependencies [000c92e]
- Updated dependencies [d6517f4]
- Updated dependencies [7c53599]
- Updated dependencies [2675bc5]
- Updated dependencies [a08b32d]
- Updated dependencies [34b3b1f]
- Updated dependencies [2a7f81c]
- Updated dependencies [d401b45]
  - @gremorie/rx-display@0.13.0
  - @gremorie/rx-data@0.13.0
  - @gremorie/rx-ai@0.13.0
  - @gremorie/rx-forms@0.13.0
  - @gremorie/rx-core@0.13.0
  - @gremorie/rx-overlays@0.13.0
  - @gremorie/rx-feedback@0.13.0
  - @gremorie/rx-containers@0.13.0
  - @gremorie/rx-navigation@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies [109508f]
- Updated dependencies [538cacd]
- Updated dependencies [0fa4309]
- Updated dependencies [538cacd]
- Updated dependencies [538cacd]
- Updated dependencies [538cacd]
- Updated dependencies [538cacd]
- Updated dependencies [538cacd]
- Updated dependencies [538cacd]
  - @gremorie/rx-overlays@0.12.0
  - @gremorie/rx-navigation@0.12.0
  - @gremorie/rx-forms@0.12.0
  - @gremorie/rx-ai@0.12.0
  - @gremorie/rx-display@0.12.0
  - @gremorie/rx-data@0.12.0
  - @gremorie/rx-containers@0.12.0
  - @gremorie/rx-feedback@0.12.0
  - @gremorie/rx-core@0.12.0

## 0.11.0

### Patch Changes

- Updated dependencies [4a6e62f]
  - @gremorie/rx-ai@0.11.0
  - @gremorie/rx-data@0.11.0
  - @gremorie/rx-display@0.11.0
  - @gremorie/rx-feedback@0.11.0
  - @gremorie/rx-forms@0.11.0
  - @gremorie/rx-navigation@0.11.0
  - @gremorie/rx-overlays@0.11.0
  - @gremorie/rx-core@0.11.0
  - @gremorie/rx-containers@0.11.0

## 0.10.0

### Patch Changes

- Updated dependencies [0a6bae4]
- Updated dependencies [713e550]
  - @gremorie/rx-display@0.10.0
  - @gremorie/rx-core@0.10.0
  - @gremorie/rx-ai@0.10.0
  - @gremorie/rx-forms@0.10.0
  - @gremorie/rx-overlays@0.10.0
  - @gremorie/rx-feedback@0.10.0
  - @gremorie/rx-containers@0.10.0
  - @gremorie/rx-data@0.10.0
  - @gremorie/rx-navigation@0.10.0

## 0.9.0

### Patch Changes

- @gremorie/rx-core@0.9.0
- @gremorie/rx-ai@0.9.0
- @gremorie/rx-display@0.9.0
- @gremorie/rx-forms@0.9.0
- @gremorie/rx-overlays@0.9.0
- @gremorie/rx-feedback@0.9.0
- @gremorie/rx-containers@0.9.0
- @gremorie/rx-data@0.9.0
- @gremorie/rx-navigation@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [5e43998]
- Updated dependencies [29a979d]
- Updated dependencies [db8ed7d]
  - @gremorie/rx-data@0.8.0
  - @gremorie/rx-core@0.8.0
  - @gremorie/rx-ai@0.8.0
  - @gremorie/rx-display@0.8.0
  - @gremorie/rx-forms@0.8.0
  - @gremorie/rx-overlays@0.8.0
  - @gremorie/rx-feedback@0.8.0
  - @gremorie/rx-containers@0.8.0
  - @gremorie/rx-navigation@0.8.0

## 0.7.0

### Minor Changes

- b6ca882: Badge: add `warning` (amber) and `success` (green) status variants

  The Badge now ships the full trio of status fills — `destructive` (error),
  `warning` (attention) and `success` (ok) — so a state chip (e.g. a 50/30/20
  budget "Ok / Attention / Over" indicator) no longer has to fall back to
  `secondary`/`default`. Both editions get the variants (React
  `@gremorie/rx-display`, Angular `@gremorie/ng-display`); the shared Badge
  contract is updated to match.

  Tokens: adds semantic `--warning` / `--warning-foreground` (amber, bound to the
  `amber-500`/`amber-400` primitives) and rebinds `--success` to the `green-700`
  (light) / `green-400` (dark) primitives so the solid fill clears **WCAG AA
  4.5:1** for small text in both themes — the previous hand-tuned `--success`
  value failed contrast in light mode. `FeaturedIcon`'s `success` variant
  inherits the fix.

### Patch Changes

- Updated dependencies [b6ca882]
  - @gremorie/rx-display@0.7.0
  - @gremorie/rx-core@0.7.0
  - @gremorie/rx-ai@0.7.0
  - @gremorie/rx-forms@0.7.0
  - @gremorie/rx-overlays@0.7.0
  - @gremorie/rx-feedback@0.7.0
  - @gremorie/rx-containers@0.7.0
  - @gremorie/rx-data@0.7.0
  - @gremorie/rx-navigation@0.7.0

## 0.6.0

### Patch Changes

- @gremorie/rx-core@0.6.0
- @gremorie/rx-ai@0.6.0
- @gremorie/rx-display@0.6.0
- @gremorie/rx-forms@0.6.0
- @gremorie/rx-overlays@0.6.0
- @gremorie/rx-feedback@0.6.0
- @gremorie/rx-containers@0.6.0
- @gremorie/rx-data@0.6.0
- @gremorie/rx-navigation@0.6.0

## 0.5.1

### Patch Changes

- Updated dependencies
  - @gremorie/rx-core@0.5.1
  - @gremorie/rx-data@0.5.1
  - @gremorie/rx-ai@0.5.1
  - @gremorie/rx-display@0.5.1
  - @gremorie/rx-forms@0.5.1
  - @gremorie/rx-overlays@0.5.1
  - @gremorie/rx-feedback@0.5.1
  - @gremorie/rx-containers@0.5.1
  - @gremorie/rx-navigation@0.5.1

## 0.4.0

### Minor Changes

- rx-ai AI Elements fidelity reimport, theming fixes (named themes in light mode, clay scale on the Claude brand), Fumadocs AI section + Storybook regroup, the component-docs audit, and the tabbed Preview/Code docs surface (ComponentPreview with build-time source extraction) on every component page.

## 0.3.0

### Patch Changes

- Updated dependencies
  - @gremorie/rx-data@0.3.0
  - @gremorie/rx-overlays@0.3.0
  - @gremorie/rx-core@0.3.0
  - @gremorie/rx-ai@0.3.0
  - @gremorie/rx-display@0.3.0
  - @gremorie/rx-forms@0.3.0
  - @gremorie/rx-feedback@0.3.0
  - @gremorie/rx-containers@0.3.0
  - @gremorie/rx-navigation@0.3.0

## 0.2.0

### Minor Changes

- 2944b9d: Ship pre-compiled, self-contained CSS so components are styled on `npm i`.

  The token theme is authored as Tailwind v4 `@theme`, but a consumer app's
  bundler (Next 16 / Turbopack, Vite) does not reliably process `@theme` from an
  imported `node_modules` stylesheet — and the documented token import used a
  monorepo-relative path that 404'd in a published package. Result: components
  rendered with no brand color or radius. This release fixes that at the source.
  - **`@gremorie/react` now exports `./styles.css`** — a pre-compiled stylesheet
    carrying the design tokens (as plain `:root` custom properties) **and** every
    component's utility classes. Import it once in your app entry:
    `import "@gremorie/react/styles.css";`. No Tailwind, `@theme`, or `@source`
    config required in the consumer.
  - **`@gremorie/rx-core/styles/globals.css` is now pre-compiled too**, so the
    per-category install path is styled out of the box and no longer 404s on the
    old `../../../ng-core/styles/theme.css` relative import.
  - CSS files are marked side-effectful (`sideEffects: ["**/*.css"]`) so bundlers
    don't tree-shake the stylesheet import.

  Docs and `llms.txt` updated to the single-import flow, plus a note that
  Gremorie components are Client Components (`"use client"` in Next.js App Router).

### Patch Changes

- Updated dependencies [2944b9d]
  - @gremorie/rx-core@0.2.0
  - @gremorie/rx-ai@0.2.0
  - @gremorie/rx-display@0.2.0
  - @gremorie/rx-forms@0.2.0
  - @gremorie/rx-overlays@0.2.0
  - @gremorie/rx-feedback@0.2.0
  - @gremorie/rx-containers@0.2.0
  - @gremorie/rx-data@0.2.0
  - @gremorie/rx-navigation@0.2.0

## 0.1.0

### Patch Changes

- Updated dependencies []:
  - @gremorie/rx-core@0.1.0
  - @gremorie/rx-ai@0.1.0
  - @gremorie/rx-display@0.1.0
  - @gremorie/rx-forms@0.1.0
  - @gremorie/rx-overlays@0.1.0
  - @gremorie/rx-feedback@0.1.0
  - @gremorie/rx-containers@0.1.0
  - @gremorie/rx-data@0.1.0
  - @gremorie/rx-navigation@0.1.0
