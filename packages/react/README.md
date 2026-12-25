# @gremorie/react

The complete React edition of Gremorie, an AI native design system. This
meta package bundles every component category in a single install. The per
category packages stay available for granular installs and for the registry.

Full documentation lives at [gremorie.com](https://gremorie.com).

## Install

```bash
npm i @gremorie/react
```

Requires React 18 or 19.

## Styles

Import the pre compiled stylesheet once, at your app entry. It ships the design
tokens (colors, radius, light and dark themes) and every component's styles, so
the components work without Tailwind in your project.

```tsx
import '@gremorie/react/styles.css';
```

That file has only the classes the components use. To write your own Tailwind
classes (`md:hidden`, `lg:grid-cols-3`), install Tailwind CSS v4 and
`@gremorie/tokens`, and use this in your global stylesheet instead:

```css
@import 'tailwindcss';
@import '@gremorie/tokens/theme.css';
@source '../node_modules/@gremorie';
```

## In a page with no build step

`@gremorie/react/browser` is one ES module with every component, React and
`html`, which writes JSX without a compiler. It is made for prototypes: a
product should install the package.

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/@gremorie/react/dist/browser/gremorie.css"
/>
<div id="root"></div>
<script type="module">
  import {
    Button,
    html,
    mount,
  } from 'https://cdn.jsdelivr.net/npm/@gremorie/react/dist/browser/gremorie.js';

  mount(() => html`<${Button}>Save<//>`);
</script>
```

[gremorie.com/prototype.md](https://www.gremorie.com/prototype.md) teaches an AI
assistant to build with it.

## Usage

```tsx
'use client';

import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@gremorie/react';

export function Example() {
  return (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Welcome</CardTitle>
      </CardHeader>
      <CardContent>
        <Button>Get started</Button>
      </CardContent>
    </Card>
  );
}
```

Components that use React context (most overlays, AI primitives) are client
components. In the Next.js App Router, add `'use client'` to the file that
renders them.

## What is included

This package re exports every React category:

- `@gremorie/rx-core` (utilities)
- `@gremorie/rx-forms` (Button, Input, Select, Checkbox, and more)
- `@gremorie/rx-display` (Card, Badge, Table, Carousel, and more)
- `@gremorie/rx-overlays` (Dialog, Popover, Tooltip, Command, and more)
- `@gremorie/rx-feedback` (Alert, Progress, Skeleton)
- `@gremorie/rx-navigation` (Tabs, Sidebar, Breadcrumb, and more)
- `@gremorie/rx-containers` (ScrollArea, Resizable, AspectRatio, Stack)
- `@gremorie/rx-data` (recharts based charts)
- `@gremorie/rx-ai` (PromptInput, Message, Reasoning, and more)

## Optional add ons

Generative UI artifacts are shipped separately so they stay optional:

```bash
npm i @gremorie/rx-artifacts
```

See [@gremorie/rx-artifacts](https://www.npmjs.com/package/@gremorie/rx-artifacts).

## License

MIT. See [LICENSE](https://github.com/usegremorie/gremorie/blob/main/LICENSE).
