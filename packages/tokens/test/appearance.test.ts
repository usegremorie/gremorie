import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contrastRatio, luminance, toSrgb8 } from '../pipeline/color.ts';
import type { DtcgColor } from '../pipeline/model.ts';
import { PACKAGE_ROOT } from './support/paths.ts';

const css = readFileSync(join(PACKAGE_ROOT, 'styles', 'theme.css'), 'utf8');
const primitives = JSON.parse(
  readFileSync(join(PACKAGE_ROOT, 'tokens', 'primitive', 'color.json'), 'utf8'),
);
const palette = (primitives.color ?? primitives) as Record<
  string,
  Record<string, { $value: DtcgColor }>
>;

/** Bodies of every top-level rule whose selector is exactly `selector`. */
function block(selector: string, source = css): string {
  const bodies: string[] = [];
  let from = 0;
  for (;;) {
    const start = source.indexOf(`\n${selector} {`, from);
    if (start < 0) break;
    const open = source.indexOf('{', start);
    let depth = 0;
    for (let i = open; i < source.length; i++) {
      if (source[i] === '{') depth++;
      if (source[i] === '}' && --depth === 0) {
        bodies.push(source.slice(open + 1, i));
        from = i;
        break;
      }
    }
  }
  if (!bodies.length) throw new Error(`no ${selector} block`);
  return bodies.join('\n');
}

const decl = (body: string, prop: string) =>
  new RegExp(`(?:^|[;{\\s])${prop}:\\s*([^;]+);`)
    .exec(body)?.[1]
    ?.replace(/\s+/g, ' ')
    .replace(/\( /g, '(')
    .replace(/ \)/g, ')')
    .trim();

const props = (body: string) =>
  [...body.matchAll(/(--[\w-]+):/g)].map((m) => m[1]!).sort();

const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const ACCENTS = ['violet', 'blue', 'teal', 'green', 'orange', 'rose', 'red'];
const ACCENTED = ":root[data-accent]:not([data-accent='neutral'])";
const ACCENTED_DARK = ".dark[data-accent]:not([data-accent='neutral'])";
const IMMERSIVE = ":root[data-translucency='immersive']";
const IMMERSIVE_DARK = ".dark[data-translucency='immersive']";
const TONAL =
  ":root:where([data-tonal='on'][data-accent]:not([data-accent='neutral']))";
const TONAL_DARK =
  ".dark:where([data-tonal='on'][data-accent]:not([data-accent='neutral']))";

describe('appearance: accent', () => {
  it('maps each accent to its primitive scale', () => {
    for (const a of ACCENTS) {
      const body = block(`:root[data-accent='${a}']`);
      for (const n of STEPS) {
        expect(decl(body, `--seed-${n}`)).toBe(`var(--color-${a}-${n})`);
      }
      expect(decl(body, '--seed')).toBe('var(--seed-500)');
    }
  });

  it('builds a custom scale from --seed', () => {
    const body = block(":root[data-accent='custom']");
    expect(decl(body, '--seed-500')).toBe(
      'oklch(from var(--seed) 0.64 calc(c * 1) h)',
    );
    expect(decl(body, '--seed-950')).toBe(
      'oklch(from var(--seed) 0.19 calc(c * 0.35) h)',
    );
  });

  it('moves only primary and what follows it: 600 in both modes', () => {
    const light = block(ACCENTED);
    expect(decl(light, '--primary')).toBe('var(--seed-600)');
    for (const p of [
      '--ring',
      '--switch-checked',
      '--sidebar-primary',
      '--sidebar-ring',
    ]) {
      expect(decl(light, p)).toBe('var(--primary)');
    }
    // One step for both modes, so there is no dark override.
    expect(css.includes(`\n${ACCENTED_DARK} {`)).toBe(false);
  });

  it('picks black or white primary text, whichever contrasts more, every accent and mode', () => {
    // The text follows the primary's real luminance (WCAG Y, the y of
    // xyz-d65): white below the point where both contrasts are equal.
    const fg = decl(block(ACCENTED), '--primary-foreground') ?? '';
    expect(fg).toMatch(/^color\(from var\(--primary\) xyz-d65 /);
    const threshold = Number(/\(([\d.]+) - y\)/.exec(fg)?.[1]);
    expect(threshold).toBeCloseTo(Math.sqrt(1.05 * 0.05) - 0.05, 4);
    const white: DtcgColor = { colorSpace: 'oklch', components: [1, 0, 0] };
    const black: DtcgColor = { colorSpace: 'oklch', components: [0, 0, 0] };
    for (const a of ACCENTS) {
      for (const step of ['600', '500']) {
        const primary = palette[a]![step]!.$value;
        const y = luminance(toSrgb8(primary));
        const text = y < threshold ? white : black;
        const best = Math.max(
          contrastRatio(white, primary),
          contrastRatio(black, primary),
        );
        expect(contrastRatio(text, primary), `${a}-${step}`).toBe(best);
        expect(best, `${a}-${step}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});

describe('appearance: neutral seed', () => {
  it('gives neutral (no data-accent) a gray seed scale, below every accent', () => {
    // Immersive and anything else reading --seed-* must never resolve to
    // nothing on the default accent.
    const body = block(':where(:root)');
    for (const n of STEPS) {
      expect(decl(body, `--seed-${n}`)).toBe(`var(--color-gray-${n})`);
    }
    expect(decl(body, '--seed')).toBe('var(--seed-500)');
  });
});

describe('appearance: control height', () => {
  it('is 32px by default and 36px with the attribute, on the spacing scale', () => {
    expect(css).toMatch(
      /\nhtml \{\n {2}--control-height: calc\(var\(--spacing\) \* 8\);/,
    );
    expect(
      decl(block(":root[data-control-height='36']"), '--control-height'),
    ).toBe('calc(var(--spacing) * 9)');
  });
});

describe('appearance: translucency', () => {
  it('solid paints floating surfaces opaque, without blur', () => {
    const body = block(":root[data-translucency='solid']");
    expect(decl(body, '--surface-opacity')).toBe('100%');
    expect(decl(body, '--surface-backdrop')).toBe('none');
  });

  it('keeps data-menu="solid" as an alias', () => {
    expect(decl(block(":root[data-menu='solid']"), '--surface-opacity')).toBe(
      '100%',
    );
  });

  it('immersive dark: page and menu on the 950 step, white 5% card at 70%', () => {
    const body = block(IMMERSIVE_DARK);
    expect(decl(body, '--card')).toBe('var(--color-white-a5)');
    expect(decl(body, '--popover')).toBe('var(--seed-950)');
    expect(decl(body, '--surface-opacity')).toBe('70%');
    expect(decl(body, '--background')).toBe('var(--seed-950)');
    expect(decl(block(IMMERSIVE), '--background')).toBe('var(--seed-100)');
  });

  it('immersive dark redeclares every token immersive light sets', () => {
    const light = props(block(IMMERSIVE));
    const dark = props(block(IMMERSIVE_DARK));
    expect(light.filter((p) => !dark.includes(p))).toEqual([]);
  });

  it('immersive text is white or black with alpha, never an opaque grey', () => {
    const expected = {
      [IMMERSIVE]: ['black-a90', 'black-a80', 'black-a50'],
      [IMMERSIVE_DARK]: ['white-a90', 'white-a80', 'white-a50'],
    };
    for (const [selector, [fg, secondary, muted]] of Object.entries(expected)) {
      const body = block(selector);
      expect(decl(body, '--foreground'), selector).toBe(`var(--color-${fg})`);
      expect(decl(body, '--secondary-foreground'), selector).toBe(
        `var(--color-${secondary})`,
      );
      expect(decl(body, '--muted-foreground'), selector).toBe(
        `var(--color-${muted})`,
      );
    }
  });

  // Immersive muted sits at a50 so icons read quieter than labels. That is
  // below 4.5:1 for small text, a decision taken on purpose; the floor kept
  // here is 3:1, the non-text contrast for icons (WCAG 1.4.11).
  it('immersive muted keeps 3:1 on the page and the card, every accent', () => {
    const alpha = (name: string) => {
      const [hue, step] = name.split('-') as [string, string];
      return palette[hue]![step]!.$value;
    };
    const ref = (body: string, prop: string) =>
      /var\(--color-([\w-]+)\)/.exec(decl(body, prop) ?? '')?.[1] ?? '';
    for (const selector of [IMMERSIVE, IMMERSIVE_DARK]) {
      const body = block(selector);
      // The page step is read from the CSS, so the test follows the token.
      const pages = [
        /var\(--seed-(\d+)\)/.exec(decl(body, '--background') ?? '')![1]!,
      ];
      const muted = alpha(ref(body, '--muted-foreground'));
      const card = alpha(ref(body, '--card'));
      for (const a of ACCENTS) {
        for (const step of pages) {
          const page = palette[a]![step]!.$value;
          const where = `${selector} ${a}-${step}`;
          expect(contrastRatio(muted, page), where).toBeGreaterThanOrEqual(3);
          expect(
            contrastRatio(muted, card, page),
            `${where} card`,
          ).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it('reduced transparency wins over immersive', () => {
    const at = css.indexOf(
      '@media (prefers-reduced-transparency: reduce)',
      css.indexOf(IMMERSIVE),
    );
    expect(at).toBeGreaterThan(css.indexOf(`\n${IMMERSIVE_DARK} {`));
    expect(css.slice(at, at + 600)).toMatch(/--surface-opacity:\s*100%/);
  });
});

describe('appearance: tonal', () => {
  it('tints neutrals from the seed hue, keeping their lightness', () => {
    const gray50 = palette.gray!['50']!.$value.components[0];
    expect(decl(block(TONAL), '--background')).toBe(
      `oklch(from var(--seed) ${gray50} calc(c * var(--tone)) h)`,
    );
    expect(decl(block(TONAL), '--tone')).toBe('0.06');
  });

  it('never applies with the neutral accent, nor without an accent', () => {
    expect(css).not.toMatch(/\n:root\[data-tonal='on'\] \{/);
    for (const rule of css.matchAll(/\n([^\n{]*data-tonal[^\n{]*) \{/g)) {
      expect(rule[1]).toContain("[data-accent]:not([data-accent='neutral'])");
    }
  });

  it('dark tonal covers every token light tonal sets', () => {
    // --tone is set once: the light rule also matches in dark.
    const light = props(block(TONAL)).filter((p) => p !== '--tone');
    const dark = props(block(TONAL_DARK));
    expect(light.filter((p) => !dark.includes(p))).toEqual([]);
  });

  it('stays below immersive: lower specificity than the immersive rule', () => {
    // :root:where(...) is (0,1,0); the immersive rule is (0,2,0).
    expect(css).toContain(`\n${TONAL} {`);
  });
});

describe('appearance: primitives', () => {
  it('keeps the black and white alpha scales symmetric, a3 to a90', () => {
    const steps = (c: string) => Object.keys(palette[c]!).sort();
    expect(steps('black')).toEqual(steps('white'));
    for (const a of [3, 5, 8, 10, 12, 15, 20, 30, 40, 50, 60, 70, 80, 90]) {
      expect(palette.black![`a${a}`]?.$value.alpha, `black-a${a}`).toBe(
        a / 100,
      );
      expect(palette.white![`a${a}`]?.$value.alpha, `white-a${a}`).toBe(
        a / 100,
      );
    }
  });

  it('never redeclares a primitive inside an appearance rule', () => {
    const rules = [
      ...css.matchAll(
        /\n([^\n{]*data-(?:accent|translucency|tonal)[^\n{]*) \{/g,
      ),
    ];
    expect(rules.length).toBeGreaterThan(5);
    for (const [, selector] of rules) {
      const body = block(selector!);
      expect(props(body).filter((p) => p.startsWith('--color-'))).toEqual([]);
    }
  });
});
