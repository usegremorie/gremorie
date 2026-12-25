import { describe, it, expect } from 'vitest';
import { applyChanges } from './apply-changes.js';

const input = `/* Header comment */
@theme {
  /* gray scale */
  --color-gray-50: oklch(0.985 0 0);
  --color-gray-900: oklch(0.205 0 0);
}

:root {
  --background: var(--color-gray-50); /* trailing */
}
`;

describe('applyChanges', () => {
  it('returns identical string when no changes', () => {
    expect(applyChanges(input, 'g.css', [])).toBe(input);
  });

  it('updates a single primitive value, preserves everything else', () => {
    const out = applyChanges(input, 'g.css', [
      {
        kind: 'primitive-value',
        tokenName: '--color-gray-50',
        newValue: 'oklch(0.99 0 0)',
      },
    ]);
    expect(out).toContain('--color-gray-50: oklch(0.99 0 0)');
    expect(out).toContain('/* Header comment */');
    expect(out).toContain('/* gray scale */');
    expect(out).toContain('--color-gray-900: oklch(0.205 0 0)');
    expect(out).toContain('/* trailing */');
  });

  it('updates a semantic reference', () => {
    const out = applyChanges(input, 'g.css', [
      {
        kind: 'semantic-value',
        tokenName: '--background',
        theme: 'default',
        mode: 'light',
        newValue: { kind: 'reference', targetName: '--color-gray-900' },
      },
    ]);
    expect(out).toContain('--background: var(--color-gray-900)');
    expect(out).toContain('/* trailing */');
  });
});
