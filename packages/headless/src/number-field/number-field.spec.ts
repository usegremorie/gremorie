import { describe, expect, it } from 'vitest';

import {
  clampValue,
  keyToAction,
  parseNumber,
  stepValue,
} from './number-field';

describe('parseNumber', () => {
  it.each([
    ['12', 12],
    [' 12 ', 12],
    ['-3', -3],
    ['1.5', 1.5],
    ['1,5', 1.5],
    ['', null],
    ['   ', null],
  ])('%o -> %o', (text, value) => {
    expect(parseNumber(text)).toEqual({ ok: true, value });
  });

  it.each(['abc', '1.2.3', '--1', '1e'])('rejects %o', (text) => {
    expect(parseNumber(text).ok).toBe(false);
  });
});

describe('clampValue', () => {
  it('keeps the value inside min and max', () => {
    expect(clampValue(5, { min: 0, max: 10 })).toBe(5);
    expect(clampValue(-1, { min: 0, max: 10 })).toBe(0);
    expect(clampValue(11, { min: 0, max: 10 })).toBe(10);
  });

  it('leaves an open side unbounded', () => {
    expect(clampValue(1e9, { min: 0 })).toBe(1e9);
  });

  it('rounds to the precision of the step', () => {
    expect(clampValue(0.1 + 0.2, { step: 0.1 })).toBe(0.3);
    expect(clampValue(1.234, { step: 0.01 })).toBe(1.23);
  });
});

describe('stepValue', () => {
  it('adds and subtracts the step', () => {
    expect(stepValue(5, 1)).toBe(6);
    expect(stepValue(5, -1)).toBe(4);
    expect(stepValue(5, 1, { step: 5 })).toBe(10);
  });

  it('has no float drift', () => {
    expect(stepValue(0.2, 1, { step: 0.1 })).toBe(0.3);
  });

  it('stops at the limits', () => {
    expect(stepValue(10, 1, { max: 10 })).toBe(10);
    expect(stepValue(0, -1, { min: 0 })).toBe(0);
  });

  it('starts an empty field at min, or 0', () => {
    expect(stepValue(null, 1)).toBe(1);
    expect(stepValue(null, 1, { min: 5 })).toBe(5);
    expect(stepValue(null, -1, { min: 5 })).toBe(5);
  });

  it('takes a multiplier for the large step', () => {
    expect(stepValue(5, 1, { step: 1, multiplier: 10 })).toBe(15);
  });
});

describe('keyToAction', () => {
  it.each([
    ['ArrowUp', false, { type: 'step', direction: 1, large: false }],
    ['ArrowDown', false, { type: 'step', direction: -1, large: false }],
    ['ArrowUp', true, { type: 'step', direction: 1, large: true }],
    ['PageUp', false, { type: 'step', direction: 1, large: true }],
    ['PageDown', false, { type: 'step', direction: -1, large: true }],
    ['Home', false, { type: 'min' }],
    ['End', false, { type: 'max' }],
    ['Enter', false, { type: 'commit' }],
    ['a', false, null],
  ] as const)('%s (shift %s)', (key, shift, action) => {
    expect(keyToAction(key, shift)).toEqual(action);
  });
});
