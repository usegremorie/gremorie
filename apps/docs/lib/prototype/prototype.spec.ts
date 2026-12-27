import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { componentText } from './component-text';
import { prototypeCategories } from './components';
import {
  componentList,
  LIST_PAGE,
  pageTemplate,
  prototypeGuide,
  TEMPLATE_PAGE,
} from './guide';

const SITE = 'https://example.test';
const REPO = path.join(process.cwd(), '../..');
const components = prototypeCategories().flatMap((c) => c.components);
const pages = components.map((c) => ({
  name: c.name,
  text: componentText(c.mdx, SITE),
}));

/** Every name the module exports, read from the packages' sources. */
function exportedNames(): Set<string> {
  const names = new Set<string>();
  const visit = (file: string) => {
    const source = readFileSync(file, 'utf8');
    for (const [, name] of source.matchAll(
      /^export (?:declare )?(?:async )?(?:const|function|class|type|interface) (\w+)/gm,
    )) {
      if (name) names.add(name);
    }
    for (const [, list] of source.matchAll(/^export (?:type )?\{([^}]*)\}/gm)) {
      for (const item of (list ?? '').split(',')) {
        const name = item
          .replace(/^\s*type\s/, '')
          .split(/\sas\s/)
          .pop();
        if (name?.trim()) names.add(name.trim());
      }
    }
    for (const [, from] of source.matchAll(/^export \* from '(\.[^']+)'/gm)) {
      const base = path.join(
        path.dirname(file),
        (from ?? '').replace(/\.js$/, ''),
      );
      const next = [`${base}.ts`, `${base}.tsx`, `${base}/index.ts`].find(
        (candidate) => existsSync(candidate),
      );
      if (next) visit(next);
    }
  };
  const react = readFileSync(
    path.join(REPO, 'packages/react/src/index.ts'),
    'utf8',
  );
  const packages = [
    ...react.matchAll(/^export \* from '@gremorie\/([\w-]+)'/gm),
  ];
  for (const name of [...packages.map((m) => m[1] ?? ''), 'rx-artifacts']) {
    visit(path.join(REPO, 'packages', name, 'src/index.ts'));
  }
  return names;
}

describe('the pages an assistant reads', () => {
  it('has one page per component, with unique names', () => {
    expect(components.length).toBeGreaterThan(80);
    expect(new Set(components.map((c) => c.name)).size).toBe(components.length);
  });

  it.each(pages)('$name covers the React edition only', ({ text }) => {
    expect(text).not.toMatch(/@gremorie\/(ng|rx)-|\bgr-[a-z]|\bng-content/);
    expect(text).toContain('```tsx');
    expect(text.match(/^```/gm)?.length ?? 0).toSatisfy(
      (n: number) => n % 2 === 0,
    );
  });

  it('only imports names that the module exports', () => {
    const exported = exportedNames();
    const missing = pages.flatMap(({ name, text }) =>
      [...text.matchAll(/import \{([^}]*)\} from ["']@gremorie\/react["']/g)]
        .flatMap(([, list]) => (list ?? '').split(','))
        .map(
          (item) =>
            item
              .replace(/^\s*type\s/, '')
              .trim()
              .split(/\sas\s/)[0] ?? '',
        )
        .filter((item) => item && !exported.has(item))
        .map((item) => `${name}: ${item}`),
    );
    expect(missing).toEqual([]);
  });
});

describe('the guide', () => {
  const guide = prototypeGuide(prototypeCategories(), SITE);

  const list = componentList(prototypeCategories(), SITE);

  it('names every component, and the list links each page', () => {
    const named = guide.slice(guide.indexOf('## Components')).split(/[\s,]+/);
    for (const { name } of components) {
      expect(named).toContain(name);
      expect(list).toContain(`(${SITE}/prototype/${name}.md)`);
    }
  });

  it('keeps the template page short, whole and equal to the guide', () => {
    const code = /```html\n[\s\S]*?\n```/.exec(guide)?.[0];
    expect(code).toContain('mount(App);');
    expect(pageTemplate(SITE)).toContain(code);
    expect(pageTemplate(SITE).length).toBeLessThan(3500);
    const names = components.map((c) => c.name);
    expect(names).not.toContain(TEMPLATE_PAGE);
    expect(names).not.toContain(LIST_PAGE);
  });

  it('names only tokens that the theme defines', () => {
    const theme = readFileSync(
      path.join(REPO, 'packages/tokens/styles/theme.css'),
      'utf8',
    );
    const defined = new Set(
      [...theme.matchAll(/^\s*(--[\w-]+):/gm)].map(([, name]) => name),
    );
    const used = [...guide.matchAll(/var\((--[\w-]+)\)/g)].map(
      ([, name]) => name,
    );
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((name) => !defined.has(name))).toEqual([]);
  });

  it('links only to pages that exist', () => {
    const names = new Set([
      TEMPLATE_PAGE,
      LIST_PAGE,
      ...components.map((c) => c.name),
    ]);
    const all = [
      guide,
      list,
      pageTemplate(SITE),
      ...pages.map((p) => p.text),
    ].join('\n');
    const broken = [...all.matchAll(/\/prototype\/([\w-]+)\.md/g)]
      .map((m) => m[1] ?? '')
      .filter((name) => !names.has(name));
    expect(broken).toEqual([]);
  });
});
