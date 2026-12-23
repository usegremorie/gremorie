import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, posix } from 'node:path';

import kleur from 'kleur';

import { ITEMS } from './items.js';
import { REGISTRY_ITEM_SCHEMA } from './schema.js';
import type {
  ItemConfig,
  RegistryFile,
  RegistryFileType,
  RegistryIndex,
  RegistryIndexEntry,
  RegistryItem,
} from './types.js';
import { readUsage } from './usage.js';

const SCHEMA_URL = 'https://gremorie.com/schema/registry-item.json';
const INDEX_SCHEMA_URL = 'https://gremorie.com/schema/registry.json';

export interface GenerateOptions {
  /** Repo root. Defaults to process.cwd(). */
  cwd?: string;
  /** Where the JSON files land. Defaults to `apps/docs/public/r`. */
  outDir?: string;
  /** Where the JSON Schema lands. Defaults to `apps/docs/public/schema`. */
  schemaDir?: string;
  /** Whether to clear the output directory before writing. Defaults to true. */
  clean?: boolean;
}

export interface GenerateResult {
  outDir: string;
  itemsWritten: number;
  indexPath: string;
  schemaPath: string;
}

export async function generate(
  options: GenerateOptions = {},
): Promise<GenerateResult> {
  const cwd = options.cwd ?? process.cwd();
  const outDir = join(cwd, options.outDir ?? 'apps/docs/public/r');
  const schemaDir = join(cwd, options.schemaDir ?? 'apps/docs/public/schema');
  const clean = options.clean ?? true;

  console.log();
  console.log(kleur.bold().cyan('gremorie registry: generate'));
  console.log(kleur.dim(`  repo:   ${cwd}`));
  console.log(kleur.dim(`  out:    ${outDir}`));
  console.log(kleur.dim(`  schema: ${schemaDir}`));
  console.log();

  if (clean && existsSync(outDir)) {
    rmSync(outDir, { recursive: true, force: true });
  }
  mkdirSync(outDir, { recursive: true });
  mkdirSync(schemaDir, { recursive: true });

  // 1. JSON schema (single source of truth for what an item looks like).
  const schemaPath = join(schemaDir, 'registry-item.json');
  writeFile(schemaPath, JSON.stringify(REGISTRY_ITEM_SCHEMA, null, 2));
  console.log(kleur.green('+'), kleur.dim('schema/registry-item.json'));

  // 2. Per-item JSONs.
  const built = ITEMS.map((item) => ({ item, json: buildItem(cwd, item) }));
  assertRelativeImportsResolve(built.map(({ json }) => json));

  const indexEntries: RegistryIndexEntry[] = [];
  for (const { item, json } of built) {
    const target = join(outDir, item.framework, `${item.name}.json`);
    writeFile(target, JSON.stringify(json, null, 2));
    console.log(
      kleur.green('+'),
      kleur.dim(`r/${item.framework}/${item.name}.json`),
      kleur.gray(`(${json.files.length} files)`),
    );
    indexEntries.push({
      name: item.name,
      type: json.type,
      framework: item.framework,
      title: json.title,
      description: json.description,
      categories: json.categories,
      registryDependencies: json.registryDependencies,
    });
  }

  // 3. Index.
  const index: RegistryIndex = {
    $schema: INDEX_SCHEMA_URL,
    name: 'gremorie',
    homepage: 'https://gremorie.com',
    items: indexEntries,
  };
  const indexPath = join(outDir, 'registry.json');
  writeFile(indexPath, JSON.stringify(index, null, 2));
  console.log(kleur.green('+'), kleur.dim('r/registry.json'));
  console.log();
  console.log(
    kleur.bold().green('OK'),
    `wrote ${indexEntries.length} item(s) to ${outDir}`,
  );
  console.log();

  return {
    outDir,
    itemsWritten: indexEntries.length,
    indexPath,
    schemaPath,
  };
}

function buildItem(cwd: string, item: ItemConfig): RegistryItem {
  const srcStrip = item.srcStrip ?? 'src/';
  const stripPrefix = (rel: string): string =>
    rel.startsWith(srcStrip) ? rel.slice(srcStrip.length) : rel;

  const files: RegistryFile[] = [];
  for (const rel of item.sourceFiles) {
    const abs = join(cwd, item.packageRoot, rel);
    if (!existsSync(abs)) {
      throw new Error(
        `Item "${item.name}": expected source file not found at ${abs}`,
      );
    }
    const content = normaliseLineEndings(readFileSync(abs, 'utf-8'));
    files.push({
      path: rel,
      content,
      type: inferFileType(rel),
      target: join(item.targetPrefix, stripPrefix(rel)).replace(/\\/g, '/'),
    });
  }
  for (const rel of item.assetFiles ?? []) {
    const abs = join(cwd, item.packageRoot, rel);
    if (!existsSync(abs)) continue;
    const content = normaliseLineEndings(readFileSync(abs, 'utf-8'));
    files.push({
      path: rel,
      content,
      type: 'registry:style',
      target: join(item.targetPrefix, rel).replace(/\\/g, '/'),
    });
  }

  const usage = readUsage(join(cwd, item.packageRoot), item.name);

  return {
    $schema: SCHEMA_URL,
    name: item.name,
    type: 'registry:block',
    framework: item.framework,
    title: item.title,
    description: item.description,
    categories: item.categories,
    dependencies: withDetectedGremorieDeps(item.dependencies, files),
    devDependencies: item.devDependencies ?? [],
    registryDependencies: item.registryDependencies,
    files,
    cssVars: item.cssVars ?? {},
    usage,
  };
}

/**
 * Matches the package name in `import`/`export ... from`, bare side-effect
 * imports, dynamic `import()` and `require()` specifiers that point at a
 * `@gremorie/*` package. Captures only the scope + first path segment, so
 * sub-path imports (`@gremorie/rx-core/foo`) still resolve to the npm name.
 */
const GREMORIE_IMPORT_RE =
  /\b(?:from\s+|import\s+|import\s*\(\s*|require\s*\(\s*)['"](@gremorie\/[a-z0-9-]+)/g;

/**
 * The copied source is a verbatim copy, so any `@gremorie/*` import it carries
 * must be installable from npm in the consumer project. Scan every bundled
 * file at build time and merge the detected packages into the item's declared
 * npm `dependencies` (deduped; declared order preserved, detected packages
 * appended sorted). This keeps the emitted item JSON self-contained even when
 * the hand-maintained config forgets a workspace import.
 *
 * Follow-up (option A, copy-in style): rewrite `@gremorie/rx-core` cn imports
 * to the locally copied `rx-utils` file and map bundle-entrypoint imports
 * (e.g. `@gremorie/rx-forms` -> the copied rx-button) to registry items so
 * consumers do not need the npm packages at all. Until then the rx-utils /
 * ng-utils copies installed via registryDependencies are not imported by the
 * copied code (dead files) - the npm packages carry cn().
 */
function withDetectedGremorieDeps(
  declared: string[],
  files: RegistryFile[],
): string[] {
  const detected = new Set<string>();
  for (const file of files) {
    if (file.type === 'registry:style') continue;
    for (const match of file.content.matchAll(GREMORIE_IMPORT_RE)) {
      detected.add(match[1]);
    }
  }
  const merged = [...declared];
  for (const pkg of [...detected].sort()) {
    if (!merged.includes(pkg)) merged.push(pkg);
  }
  return merged;
}

const RELATIVE_IMPORT_RE =
  /\b(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g;

/**
 * An item is copied into the consumer project together with its
 * registryDependencies and nothing else, so every relative import must land on
 * a file in that set. Fails the generate step otherwise: the consumer would get
 * code that does not compile.
 */
export function assertRelativeImportsResolve(items: RegistryItem[]): void {
  const byName = new Map(items.map((item) => [item.name, item]));
  const problems: string[] = [];

  for (const item of items) {
    const installed = new Set<string>();
    const visited = new Set<string>();
    const queue = [item.name];
    while (queue.length > 0) {
      const name = queue.pop() as string;
      if (visited.has(name)) continue;
      visited.add(name);
      const current = byName.get(name);
      if (!current) {
        problems.push(`${item.name}: unknown registry dependency "${name}"`);
        continue;
      }
      for (const file of current.files) installed.add(file.target ?? file.path);
      queue.push(...current.registryDependencies);
    }

    for (const file of item.files) {
      if (file.type === 'registry:style') continue;
      const target = file.target ?? file.path;
      for (const match of file.content.matchAll(RELATIVE_IMPORT_RE)) {
        const base = posix.join(posix.dirname(target), match[1]);
        const candidates = [
          base,
          `${base}.ts`,
          `${base}.tsx`,
          `${base}/index.ts`,
          `${base}/index.tsx`,
          base.replace(/\.js$/, '.ts'),
        ];
        if (!candidates.some((path) => installed.has(path))) {
          problems.push(`${item.name}: ${target} imports "${match[1]}"`);
        }
      }
    }
  }

  if (problems.length > 0) {
    throw new Error(
      `Registry items with imports that would not resolve once installed:\n  ${problems.join('\n  ')}`,
    );
  }
}

function inferFileType(path: string): RegistryFileType {
  if (path.endsWith('.css')) return 'registry:style';
  if (path.endsWith('.types.ts')) return 'registry:lib';
  if (path.endsWith('.utils.ts')) return 'registry:lib';
  if (path.endsWith('utils.ts')) return 'registry:lib';
  if (path.endsWith('index.ts')) return 'registry:lib';
  return 'registry:component';
}

function writeFile(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, 'utf-8');
}

function normaliseLineEndings(content: string): string {
  return content.replace(/\r\n/g, '\n');
}
