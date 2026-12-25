/**
 * Copies the browser file of @gremorie/react (built by the `react` project)
 * into public/browser, so a prototype can load it from this site.
 */
import { cpSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const from = new URL('../../../packages/react/dist/browser', import.meta.url);
const to = new URL('../public/browser', import.meta.url);

rmSync(to, { force: true, recursive: true });
cpSync(fileURLToPath(from), fileURLToPath(to), { recursive: true });
