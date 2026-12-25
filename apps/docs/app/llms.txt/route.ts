import { DEPLOYMENT_URL } from '@/lib/site';
import { source } from '@/lib/source';

/**
 * /llms.txt — machine-readable index of the docs for LLM agents
 * (https://llmstxt.org). Leads with the npm install path so an assistant
 * can install and use Gremorie directly, then lists every doc page.
 */
export const revalidate = false;
export const dynamic = 'force-static';

const ORIGIN = 'https://gremorie.com';

export function GET() {
  const lines: string[] = [];

  lines.push('# Gremorie');
  lines.push('');
  lines.push(
    '> The AI-native design system for React and Angular. Copy-paste components served through a registry + MCP, and versioned npm packages for projects that want updates.',
  );
  lines.push('');

  lines.push('## Build a prototype');
  lines.push('');
  lines.push(
    `Asked for a prototype, screen, mockup or artifact with Gremorie? Read ${DEPLOYMENT_URL}/prototype.md and follow it. It works in a single HTML page, with nothing to install.`,
  );
  lines.push('');

  lines.push('## Install');
  lines.push('');
  lines.push('Two ways to consume Gremorie — choose per project:');
  lines.push('');
  lines.push('1. npm packages (versioned, get updates with `npm update`):');
  lines.push('   - React, complete edition: `npm i @gremorie/react`');
  lines.push('     ```tsx');
  lines.push(
    '     // 1. Import the pre-compiled stylesheet ONCE, in your app entry',
  );
  lines.push(
    '     //    (app/layout.tsx or src/main.tsx). It ships tokens + all',
  );
  lines.push('     //    component styles; the components need no Tailwind.');
  lines.push('     import "@gremorie/react/styles.css";');
  lines.push(
    '     // 2. Import components (Next.js App Router: file needs "use client").',
  );
  lines.push(
    '     import { Button, Card, CardHeader, CardTitle, Message } from "@gremorie/react";',
  );
  lines.push('     ```');
  lines.push(
    '     Writing your own Tailwind classes (`md:hidden`, `lg:grid-cols-3`)? `styles.css` has only the classes the components use, so yours would do nothing. Install Tailwind v4 and `@gremorie/tokens`, and use this in your global stylesheet INSTEAD of `styles.css`:',
  );
  lines.push('     ```css');
  lines.push("     @import 'tailwindcss';");
  lines.push("     @import '@gremorie/tokens/theme.css';");
  lines.push("     @source '../node_modules/@gremorie';");
  lines.push('     ```');
  lines.push('   - Angular, complete edition: `npm i @gremorie/angular`');
  lines.push('     ```ts');
  lines.push(
    '     // Angular emits Tailwind utility classes and ships NO compiled CSS,',
  );
  lines.push(
    '     // so the consumer project needs Tailwind v4 + these three lines in',
  );
  lines.push('     // src/styles.css:');
  lines.push("     //   @import 'tailwindcss';");
  lines.push("     //   @import '@gremorie/tokens/theme.css';");
  lines.push("     //   @source '../node_modules/@gremorie';");
  lines.push(
    '     // The @source line is REQUIRED: Tailwind v4 skips node_modules by',
  );
  lines.push(
    '     // default, so without it every component renders completely unstyled.',
  );
  lines.push('     import { Badge, Carousel } from "@gremorie/angular";');
  lines.push('     ```');
  lines.push(
    '   - Optional artifacts (Artifact, CodeBlock, WebPreview): `npm i @gremorie/rx-artifacts`',
  );
  lines.push(
    '   - Or a single category: `@gremorie/rx-forms`, `@gremorie/rx-display`, `@gremorie/rx-overlays`, `@gremorie/rx-ai`, `@gremorie/rx-data` (React) / `@gremorie/ng-display`, `@gremorie/ng-ai` (Angular). React categories share the same pre-compiled `@gremorie/rx-core/styles/globals.css` stylesheet.',
  );
  lines.push(
    '   - React: components are interactive — in Next.js App Router add `"use client"` to files that render them.',
  );
  lines.push(
    '2. Copy-paste source via the registry (you own the code): `npx gremorie add <name>` (e.g. `rx-button`, `ng-carousel`, `ng-inline-citation`).',
  );
  lines.push('');

  lines.push('## Machine interfaces');
  lines.push('');
  lines.push(
    '- MCP server: `POST https://www.gremorie.com/api/mcp` (streamable HTTP). Tools: list_components, search_components, get_component, get_block, get_guidelines.',
  );
  lines.push(
    '- Registry index: https://www.gremorie.com/r/registry.json (every item with name, framework, categories).',
  );
  lines.push(
    '- Registry items: https://www.gremorie.com/r/rx/<item>.json (React) and https://www.gremorie.com/r/ng/<item>.json (Angular). Each item carries full source, dependencies, and target paths.',
  );
  lines.push('');

  lines.push('## Documentation');
  lines.push('');
  for (const page of source.getPages()) {
    const title = page.data.title ?? page.url;
    const desc = page.data.description ? `: ${page.data.description}` : '';
    lines.push(`- [${title}](${ORIGIN}${page.url})${desc}`);
  }
  lines.push('');

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
