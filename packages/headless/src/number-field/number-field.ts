/**
 * NumberField logic shared by the React and Angular editions: parsing what
 * people type, clamping, stepping without float drift, and the spinbutton keys
 * (WAI-ARIA spinbutton pattern).
 */

export interface NumberFieldBounds {
  min?: number;
  max?: number;
  /** Step of the arrows and buttons; also sets the rounding precision. */
  step?: number;
}

export type NumberFieldAction =
  | { type: 'step'; direction: 1 | -1; large: boolean }
  | { type: 'min' }
  | { type: 'max' }
  | { type: 'commit' };

const NUMBER = /^-?(\d+([.,]\d*)?|[.,]\d+)$/;

/** Parse what people typed. Accepts `,` or `.` as decimal mark; empty is null. */
export function parseNumber(
  text: string,
): { ok: true; value: number | null } | { ok: false } {
  const t = text.trim();
  if (t === '') return { ok: true, value: null };
  if (!NUMBER.test(t)) return { ok: false };
  return { ok: true, value: Number(t.replace(',', '.')) };
}

function decimals(n: number): number {
  const s = String(n);
  const dot = s.indexOf('.');
  return dot === -1 ? 0 : s.length - dot - 1;
}

/** Round to the step's precision, then keep inside min and max. */
export function clampValue(
  value: number,
  bounds: NumberFieldBounds = {},
): number {
  const { min, max, step = 1 } = bounds;
  const p = 10 ** decimals(step);
  let v = Math.round(value * p) / p;
  if (min !== undefined && v < min) v = min;
  if (max !== undefined && v > max) v = max;
  return v;
}

/**
 * One step up or down. An empty field starts at `min` (or 0 + step).
 * `multiplier` scales the step (the large step of PageUp/PageDown).
 */
export function stepValue(
  current: number | null,
  direction: 1 | -1,
  options: NumberFieldBounds & { multiplier?: number } = {},
): number {
  const { step = 1, multiplier = 1, min } = options;
  if (current === null) {
    return clampValue(min ?? direction * step, options);
  }
  return clampValue(current + direction * step * multiplier, options);
}

/** Map a key to what the field does; null leaves the key to the input. */
export function keyToAction(
  key: string,
  shift: boolean,
): NumberFieldAction | null {
  switch (key) {
    case 'ArrowUp':
      return { type: 'step', direction: 1, large: shift };
    case 'ArrowDown':
      return { type: 'step', direction: -1, large: shift };
    case 'PageUp':
      return { type: 'step', direction: 1, large: true };
    case 'PageDown':
      return { type: 'step', direction: -1, large: true };
    case 'Home':
      return { type: 'min' };
    case 'End':
      return { type: 'max' };
    case 'Enter':
      return { type: 'commit' };
    default:
      return null;
  }
}
