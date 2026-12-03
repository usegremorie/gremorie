import { describe, expect, it } from 'vitest';

import {
  type AvatarGroupOverflow,
  overflowAriaLabel,
  resolveOverflow,
} from './overflow';

const ICON = { kind: 'icon', label: null, shape: 'circle' } as const;

describe('resolveOverflow', () => {
  it.each<
    [
      number | undefined,
      AvatarGroupOverflow | undefined,
      object | undefined,
      object,
    ]
  >([
    [5, undefined, undefined, { kind: 'count', label: '+5', shape: 'circle' }],
    [99, 'auto', undefined, { kind: 'count', label: '+99', shape: 'circle' }],
    [328, 'auto', undefined, { kind: 'count', label: '+328', shape: 'pill' }],
    [
      12345,
      'auto',
      { locale: 'en' },
      { kind: 'count', label: '+12K', shape: 'pill' },
    ],
    [150, 'cap', undefined, { kind: 'count', label: '99+', shape: 'pill' }],
    [50, 'cap', undefined, { kind: 'count', label: '+50', shape: 'circle' }],
    [150, 'cap', { cap: 200 }, { kind: 'count', label: '+150', shape: 'pill' }],
    [5, 'icon', undefined, ICON],
    [4.7, 'auto', undefined, { kind: 'count', label: '+4', shape: 'circle' }],
  ])('count %s, overflow %s, options %o', (count, overflow, options, view) => {
    expect(resolveOverflow(count, overflow, options)).toEqual(view);
  });

  it.each([0, -3, Number.NaN, undefined, Number.POSITIVE_INFINITY])(
    'treats %s as nothing to count and shows the icon',
    (count) => {
      expect(resolveOverflow(count, 'auto')).toEqual(ICON);
      expect(resolveOverflow(count, 'cap')).toEqual(ICON);
    },
  );

  it('formats the compact count in the given locale', () => {
    expect(resolveOverflow(12345, 'auto', { locale: 'pt-BR' }).label).toBe(
      '+12 mil',
    );
  });

  it('does not throw on a malformed locale and keeps a compact label', () => {
    expect(() =>
      resolveOverflow(12345, 'auto', { locale: 'pt_BR' }),
    ).not.toThrow();
    expect(resolveOverflow(12345, 'auto', { locale: 'pt_BR' }).label).toMatch(
      /^\+12/,
    );
  });

  it('compacts a large cap too', () => {
    expect(
      resolveOverflow(5000, 'cap', { cap: 1000, locale: 'en' }).label,
    ).toBe('1K+');
  });
});

describe('overflowAriaLabel', () => {
  it('contains the visible text', () => {
    expect(overflowAriaLabel(5, resolveOverflow(5))).toBe('+5 more people');
    expect(overflowAriaLabel(150, resolveOverflow(150, 'cap'))).toBe(
      '99+ more people',
    );
  });

  it('names the hidden count when only the icon shows', () => {
    expect(overflowAriaLabel(328, resolveOverflow(328, 'icon'))).toBe(
      '328 more people',
    );
  });

  it('falls back to "Show all" when there is nothing to count', () => {
    expect(overflowAriaLabel(undefined, resolveOverflow())).toBe(
      'Show all people',
    );
  });

  it('takes the noun', () => {
    expect(overflowAriaLabel(5, resolveOverflow(5), 'speakers')).toBe(
      '+5 more speakers',
    );
  });
});
