import { describe, expect, it } from 'vitest';
import { buildOutputs } from '../pipeline/build.ts';
import { PACKAGE_ROOT } from './support/paths.ts';

const outputs = await buildOutputs(PACKAGE_ROOT);
const css = outputs['styles/theme.css'] ?? '';
const themeBlock = css.slice(css.indexOf('@theme'), css.indexOf(':root'));

describe('motion tokens', () => {
  it.each([
    ['--duration-fast', '150ms'],
    ['--duration-normal', '200ms'],
    ['--ease-standard', 'cubic-bezier(0.2, 0, 0, 1)'],
  ])('%s is %s in @theme', (name, value) => {
    expect(themeBlock).toContain(`${name}: ${value};`);
  });
});
