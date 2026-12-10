import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * AvatarGroup keeps its layout in three class strings that both editions must
 * share byte for byte (`groupClass`, `memberClass`, `chipClass`), and the four
 * parts must emit the same `data-slot`. A drift here means React and Angular
 * look different, and nothing else would notice.
 *
 * The strings are read from source, not imported: the editions live in
 * different packages with different runtimes. The scanner is string-aware, so
 * it survives prettier re-wrapping, quote changes and comments between args.
 */
const RX = resolve(__dirname, '../../../rx-display/src/lib/avatar/avatar.tsx');
const NG = resolve(__dirname, '../../../ng-display/src/lib/avatar/avatar.ts');

/** Literals of `const <name> = cn(...)`, joined and whitespace-normalised. */
function classString(source: string, name: string): string {
  const start = source.search(new RegExp(`const\\s+${name}\\s*=\\s*cn\\s*\\(`));
  if (start < 0) throw new Error(`const ${name} = cn(...) not found`);
  let i = source.indexOf('(', start) + 1;
  let depth = 1;
  const parts: string[] = [];
  while (i < source.length && depth > 0) {
    const ch = source[i];
    if (ch === '/' && source[i + 1] === '/') {
      i = source.indexOf('\n', i);
      if (i < 0) break;
    } else if (ch === '/' && source[i + 1] === '*') {
      i = source.indexOf('*/', i) + 2;
    } else if (ch === "'" || ch === '"' || ch === '`') {
      let j = i + 1;
      while (source[j] !== ch) j += source[j] === '\\' ? 2 : 1;
      parts.push(source.slice(i + 1, j));
      i = j + 1;
    } else {
      if (ch === '(') depth++;
      if (ch === ')') depth--;
      i++;
    }
  }
  return parts.join(' ').split(/\s+/).filter(Boolean).join(' ');
}

/** Every `data-slot` value starting with `avatar-group`, both JSX and host map. */
function slots(source: string): Set<string> {
  const found = new Set<string>();
  const re = /data-slot['"]?\s*[=:]\s*["'](avatar-group[a-z-]*)["']/g;
  for (const m of source.matchAll(re)) found.add(m[1]);
  return found;
}

const rx = readFileSync(RX, 'utf8');
const ng = readFileSync(NG, 'utf8');

describe('AvatarGroup parity (rx-display vs ng-display)', () => {
  it('the scanner reads a non-trivial string (guards against a vacuous pass)', () => {
    const s = classString(rx, 'groupClass');
    expect(s).toContain('group/avatar-group');
    expect(s.length).toBeGreaterThan(200);
  });

  it('the scanner ignores formatting: wrapping, quotes and comments', () => {
    const a = 'const x = cn(\'a b\', // note\n  "c");';
    const b = 'const x = cn(\n  `a`,\n  /* n */ "b c"\n);';
    expect(classString(a, 'x')).toBe(classString(b, 'x'));
  });

  it.each(['groupClass', 'memberClass', 'chipClass'])(
    '%s is identical in both editions',
    (name) => {
      expect(classString(ng, name)).toBe(classString(rx, name));
    },
  );

  it('both editions emit the same data-slot for the four parts', () => {
    const expected = [
      'avatar-group',
      'avatar-group-action',
      'avatar-group-count',
      'avatar-group-item',
    ];
    expect([...slots(rx)].sort()).toEqual(expected);
    expect([...slots(ng)].sort()).toEqual(expected);
  });
});

/** `key: 'classes'` pairs of the fallback color map, in source order. */
function colorMap(source: string, name: string): string[] {
  const start = source.search(new RegExp(`const\\s+${name}\\b`));
  if (start < 0) throw new Error(`const ${name} not found`);
  const body = source.slice(
    source.indexOf('{', source.indexOf('=', start)),
    source.indexOf('};', start),
  );
  return [...body.matchAll(/([a-z]+):\s*['"]([^'"]+)['"]/g)].map(
    (m) => `${m[1]}: ${m[2]}`,
  );
}

describe('Avatar fallback colors (rx-display vs ng-display)', () => {
  it('both editions map the same hues to the same token classes', () => {
    const react = colorMap(rx, 'fallbackColorClass');
    expect(react).toHaveLength(9);
    expect(react).toContain('neutral: bg-muted text-muted-foreground');
    expect(colorMap(ng, 'FALLBACK_COLOR_CLASS')).toEqual(react);
  });

  it('every hue uses its decorative token pair, no literal colors', () => {
    for (const entry of colorMap(rx, 'fallbackColorClass')) {
      const [hue, classes] = entry.split(': ');
      if (hue === 'neutral') continue;
      expect(classes).toBe(
        `bg-decorative-${hue} text-decorative-${hue}-foreground`,
      );
    }
  });
});
