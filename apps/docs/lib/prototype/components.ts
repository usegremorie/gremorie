import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const CONTENT = path.join(process.cwd(), 'content/components');

export interface PrototypeComponent {
  /** File name of the page, unique across categories: `prompt-input`. */
  name: string;
  title: string;
  description: string;
  /** Path on the site, without the locale: `/components/chatbot/...`. */
  url: string;
  mdx: string;
}

export interface PrototypeCategory {
  title: string;
  components: PrototypeComponent[];
}

interface Meta {
  title?: string;
  pages?: string[];
}

function readMeta(dir: string): Meta {
  return JSON.parse(readFileSync(path.join(dir, 'meta.json'), 'utf8')) as Meta;
}

function field(frontmatter: string, key: string): string {
  const value = new RegExp(`^${key}:\\s*(?:>-?\\s*)?(.+)$`, 'm').exec(
    frontmatter,
  )?.[1];
  return (value ?? '').trim().replace(/^(['"])(.*)\1$/, '$2');
}

function readComponent(file: string): PrototypeComponent {
  const mdx = readFileSync(file, 'utf8');
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(mdx)?.[1] ?? '';
  const page = path.relative(CONTENT, file).replace(/\.mdx$/, '');
  return {
    name: path.basename(page),
    title: field(frontmatter, 'title'),
    description: field(frontmatter, 'description'),
    url: `/components/${page.split(path.sep).join('/')}`,
    mdx,
  };
}

/** The component pages in the order of the docs sidebar. */
export function prototypeCategories(): PrototypeCategory[] {
  const single: PrototypeComponent[] = [];
  const categories: PrototypeCategory[] = [];

  for (const entry of readMeta(CONTENT).pages ?? []) {
    if (entry === 'index' || entry.startsWith('---')) continue;
    const dir = path.join(CONTENT, entry);
    if (readdirSync(CONTENT).includes(`${entry}.mdx`)) {
      single.push(readComponent(`${dir}.mdx`));
      continue;
    }
    const meta = readMeta(dir);
    categories.push({
      title: meta.title ?? entry,
      components: (meta.pages ?? [])
        .filter((page) => page !== 'index' && /^[\w-]+$/.test(page))
        .filter((page) => !page.startsWith('---'))
        .map((page) => readComponent(path.join(dir, `${page}.mdx`))),
    });
  }

  return [{ title: 'Forms', components: single }, ...categories];
}
