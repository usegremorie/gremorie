/**
 * Bundles entry.js into dist/browser/gremorie.js, and its styles into
 * dist/browser/gremorie.css.
 *
 * Heavy parts that few screens use (syntax highlighting grammars, diagrams)
 * are already loaded on demand by the components. Shipping them here would
 * take the package from about 3 MB to 13 MB, so those imports point at the
 * exact installed version on jsDelivr. None of them uses React, so there is
 * still a single copy of it on the page.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { build } from 'esbuild';

const here = path.dirname(fileURLToPath(import.meta.url));
const outdir = path.join(here, '../dist/browser');
const CDN = 'https://cdn.jsdelivr.net/npm';

/** Version of the copy of `name` that `importer` resolves to. */
function versionFrom(importer, name) {
  let dir = path.dirname(importer);
  while (dir !== path.dirname(dir)) {
    try {
      const file = path.join(dir, 'node_modules', name, 'package.json');
      return JSON.parse(readFileSync(file, 'utf8')).version;
    } catch {
      dir = path.dirname(dir);
    }
  }
  throw new Error(`${name} is not installed for ${importer}`);
}

const onDemand = {
  name: 'on-demand-from-cdn',
  setup(builder) {
    builder.onResolve(
      { filter: /^(@shikijs\/(langs|themes)\/[\w-]+|mermaid)$/ },
      ({ path: id, importer, kind }) => {
        if (kind !== 'dynamic-import') return undefined;
        const name = id.startsWith('@')
          ? id.split('/').slice(0, 2).join('/')
          : id;
        const file =
          name === 'mermaid' ? 'mermaid.esm.min' : id.slice(name.length + 1);
        return {
          external: true,
          path: `${CDN}/${name}@${versionFrom(importer, name)}/dist/${file}.mjs`,
        };
      },
    );
  },
};

rmSync(outdir, { force: true, recursive: true });
const { metafile } = await build({
  bundle: true,
  chunkNames: 'chunks/[name]-[hash]',
  define: { 'process.env.NODE_ENV': '"production"' },
  entryPoints: { gremorie: path.join(here, 'entry.js') },
  format: 'esm',
  legalComments: 'linked',
  logLevel: 'warning',
  metafile: true,
  minify: true,
  outdir,
  plugins: [onDemand],
  splitting: true,
  target: 'es2022',
});

// Two copies of React break every component that uses state, and only once it
// renders. Fail here instead.
const reactCopies = Object.keys(metafile.inputs).filter((file) =>
  /node_modules\/react\/cjs\/react\.production\.js$/.test(file),
);
if (reactCopies.length !== 1) {
  throw new Error(`Expected one copy of React, found: ${reactCopies}`);
}

// Styles that the components import on their own (the workflow canvas) come
// out of the bundle; the tokens and classes come from Tailwind. One file.
const stylesheet = path.join(outdir, 'gremorie.css');
const hasStyles = Object.keys(metafile.outputs).some((file) =>
  file.endsWith('/gremorie.css'),
);
const imported = hasStyles ? readFileSync(stylesheet, 'utf8') : '';
const compiled = execFileSync(
  'tailwindcss',
  ['-i', path.join(here, 'gremorie.css'), '--minify'],
  {
    encoding: 'utf8',
    maxBuffer: 1024 ** 3,
    stdio: ['ignore', 'pipe', 'ignore'],
  },
);
writeFileSync(
  stylesheet,
  compiled + imported.replace(/\/\*# sourceMappingURL.*?\*\//g, ''),
);

const require = createRequire(import.meta.url);
const total = Object.values(metafile.outputs).reduce((n, o) => n + o.bytes, 0);
console.log(
  `browser file: React ${require('react/package.json').version}, ` +
    `${Object.keys(metafile.outputs).length} files, ${Math.round(total / 1024)} KB`,
);
