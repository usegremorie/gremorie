import {
  converter,
  formatHex,
  modeHsv,
  useMode as registerMode,
} from 'culori/fn';

import {
  formatColor,
  parseColor,
  toSrgb,
  type Color,
  type ColorFormat,
} from './color';
import { DEFAULT_CHANNEL_LABELS, type ChannelLabels } from './channels';
import type { AreaStep } from './keyboard';

registerMode(modeHsv);

/**
 * HSV geometry for the saturation/brightness area, the hue ring, the hue disc
 * and the palette grid. The value is still stored as OKLCH; HSV is only the
 * coordinate system those parts draw and read.
 */

/** Hue 0..360, saturation and value (brightness) 0..1, alpha 0..1. */
export interface Hsv {
  h: number;
  s: number;
  v: number;
  alpha: number;
}

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

const toHsvMode = converter('hsv');
const EPS = 1e-4;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const round = (value: number, digits: number) => {
  const f = 10 ** digits;
  return Math.round(value * f) / f;
};

/**
 * The colour in HSV. Black has no hue or saturation and white or grey no hue,
 * so those come from `prev`: a picker keeps its place at the corners.
 */
export function toHsv(color: Color, prev?: Hsv): Hsv {
  const { r, g, b } = toSrgb(color);
  const o = toHsvMode({ mode: 'rgb', r, g, b });
  const v = o.v ?? 0;
  const s = v < EPS ? (prev?.s ?? 0) : (o.s ?? 0);
  const achromatic = v < EPS || (o.s ?? 0) < EPS;
  const h =
    achromatic || o.h === undefined || Number.isNaN(o.h) ? (prev?.h ?? 0) : o.h;
  return { h, s, v, alpha: color.alpha };
}

/**
 * The OKLCH colour of an HSV point. A grey takes the OKLCH hue of its HSV hue,
 * so switching back to an OKLCH part keeps the same hue.
 */
export function fromHsv(hsv: Hsv): Color {
  const pure = parseColor(
    formatHex({ mode: 'hsv', h: hsv.h, s: 1, v: 1 }),
  ) as Color;
  const exact = parseColor(
    `color(srgb ${hsvToRgb(hsv).join(' ')})`,
    pure.h,
  ) as Color;
  // Exact sRGB, not 8-bit hex, so a drag stays smooth.
  return { ...exact, alpha: hsv.alpha };
}

function hsvToRgb({ h, s, v }: Hsv): [number, number, number] {
  const hh = (((h % 360) + 360) % 360) / 60;
  const ss = clamp01(s);
  const vv = clamp01(v);
  const f = (n: number) => {
    const k = (n + hh) % 6;
    return vv - vv * ss * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [round(f(5), 6), round(f(3), 6), round(f(1), 6)];
}

/** CSS for the fully saturated, fully bright colour of a hue. */
export const hueCss = (h: number): string => `hsl(${round(h, 2)} 100% 50%)`;

/** CSS gradient of every hue, left to right (or bottom to top). */
export const HUE_GRADIENT = 'red, yellow, lime, cyan, blue, magenta, red';

/** Thumb position 0..1 from the top-left of the area. */
export function hsvAreaPosition(hsv: Hsv): { x: number; y: number } {
  return { x: clamp01(hsv.s), y: 1 - clamp01(hsv.v) };
}

/** The HSV point under a pointer on the area, clamped. Hue is kept. */
export function hsvFromAreaPoint(
  hsv: Hsv,
  point: { x: number; y: number },
  rect: Rect,
  { dir = 'ltr' }: { dir?: 'ltr' | 'rtl' } = {},
): Hsv {
  let s = clamp01((point.x - rect.left) / rect.width);
  if (dir === 'rtl') s = 1 - s;
  const v = 1 - clamp01((point.y - rect.top) / rect.height);
  return { ...hsv, s, v };
}

/** Applies a keyboard move to the area: one step is one percent. */
export function stepHsvArea(hsv: Hsv, step: AreaStep): Hsv {
  const move = (value: number, by: AreaStep['x']) =>
    by === undefined
      ? value
      : by === 'min'
        ? 0
        : by === 'max'
          ? 1
          : clamp01(round(value + by / 100, 4));
  return { ...hsv, s: move(hsv.s, step.x), v: move(hsv.v, step.y) };
}

/** Hue at a point, by angle around the centre: 0 at the top, clockwise. */
export function hueFromRingPoint(
  point: { x: number; y: number },
  rect: Rect,
): number {
  const dx = point.x - (rect.left + rect.width / 2);
  const dy = point.y - (rect.top + rect.height / 2);
  const deg = (Math.atan2(dx, -dy) * 180) / Math.PI;
  return round((deg + 360) % 360, 4);
}

/** Where a hue sits on a ring, 0..1 from the top-left of its box. */
export function ringThumbPosition(
  h: number,
  radius = 0.5,
): { x: number; y: number } {
  const a = (h * Math.PI) / 180;
  return { x: 0.5 + radius * Math.sin(a), y: 0.5 - radius * Math.cos(a) };
}

/** Thumb position on the disc: hue by angle, saturation by radius. */
export function discPosition(hsv: Hsv): { x: number; y: number } {
  return ringThumbPosition(hsv.h, clamp01(hsv.s) / 2);
}

/** The HSV point under a pointer on the disc; outside clamps to the rim. */
export function hsvFromDiscPoint(
  hsv: Hsv,
  point: { x: number; y: number },
  rect: Rect,
): Hsv {
  const dx = point.x - (rect.left + rect.width / 2);
  const dy = point.y - (rect.top + rect.height / 2);
  const s = clamp01(Math.hypot(dx, dy) / (rect.width / 2));
  const h = s < EPS ? hsv.h : hueFromRingPoint(point, rect);
  return { ...hsv, h, s: round(s, 4) };
}

/** Hues of the grid columns, cool to warm to green. */
const GRID_HUES = [195, 215, 250, 275, 320, 355, 18, 32, 44, 54, 66, 95];
/** HSL lightness of the colour rows, dark to light. */
const GRID_LIGHTNESS = [0.14, 0.22, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];

/**
 * The default palette grid: a row of greys from white to black, then one row
 * per lightness step (dark to light) across twelve hues. Hex strings.
 */
export function paletteGrid(): string[][] {
  const greys = Array.from({ length: 12 }, (_, i) => {
    const v = 1 - i / 11;
    return formatHex({ mode: 'rgb', r: v, g: v, b: v });
  });
  const rows = GRID_LIGHTNESS.map((l) =>
    GRID_HUES.map((h) =>
      formatHex({ mode: 'hsl', h, s: l < 0.2 ? 0.85 : 1, l }),
    ),
  );
  return [greys, ...rows];
}

/** One editable field of a format: R, G, B, or H, S, L, or the hex text. */
export interface ChannelField {
  key: string;
  label: string;
  value: string;
  min?: number;
  max?: number;
  suffix?: string;
}

const FIELD_SPECS: Record<
  ColorFormat,
  {
    key: string;
    label: keyof ChannelLabels;
    min?: number;
    max?: number;
    suffix?: string;
  }[]
> = {
  hex: [{ key: 'hex', label: 'hex' }],
  rgb: [
    { key: 'r', label: 'red', min: 0, max: 255 },
    { key: 'g', label: 'green', min: 0, max: 255 },
    { key: 'b', label: 'blue', min: 0, max: 255 },
  ],
  hsl: [
    { key: 'h', label: 'hue', min: 0, max: 360 },
    { key: 's', label: 'saturation', min: 0, max: 100, suffix: '%' },
    { key: 'l', label: 'lightness', min: 0, max: 100, suffix: '%' },
  ],
  oklch: [
    { key: 'l', label: 'lightness', min: 0, max: 100, suffix: '%' },
    { key: 'c', label: 'chroma', min: 0, max: 0.4 },
    { key: 'h', label: 'hue', min: 0, max: 360 },
  ],
};

const fieldLabel = (key: keyof ChannelLabels, labels: ChannelLabels) =>
  labels[key] ?? DEFAULT_CHANNEL_LABELS[key];

const RGB_RE = /^rgba?\((\d+) (\d+) (\d+)/;
const HSL_RE = /^hsla?\((\d+) (\d+)% (\d+)%/;

/** The colour split into the fields of a format (alpha is separate). */
export function channelFields(
  color: Color,
  format: ColorFormat,
  labels: ChannelLabels = {},
): ChannelField[] {
  const opaque = { ...color, alpha: 1 };
  let values: string[];
  if (format === 'hex') values = [formatColor(opaque, 'hex')];
  else if (format === 'rgb')
    values = (RGB_RE.exec(formatColor(opaque, 'rgb')) ?? []).slice(1, 4);
  else if (format === 'hsl')
    values = (HSL_RE.exec(formatColor(opaque, 'hsl')) ?? []).slice(1, 4);
  else
    values = [
      String(Math.round(color.l * 100)),
      String(round(color.c, 3)),
      String(Math.round(color.h)),
    ];
  return FIELD_SPECS[format].map((spec, i) => ({
    ...spec,
    label: fieldLabel(spec.label, labels),
    value: values[i] ?? '',
  }));
}

/** Alpha as a percent field. */
export const alphaField = (
  color: Color,
  labels: ChannelLabels = {},
): ChannelField => ({
  key: 'alpha',
  label: fieldLabel('alpha', labels),
  value: String(Math.round(color.alpha * 100)),
  min: 0,
  max: 100,
  suffix: '%',
});

/**
 * The colour with one field changed, or null when the text is not a number
 * (or not a colour, for hex). Numbers clamp to the field's range; alpha and
 * the other channels are kept.
 */
export function colorFromFields(
  color: Color,
  format: ColorFormat,
  key: string,
  text: string,
): Color | null {
  const raw = text.trim().replace(/%$/, '');
  if (key === 'hex') {
    const hex = raw.startsWith('#') ? raw : `#${raw}`;
    const parsed = parseColor(hex, color.h);
    return parsed ? { ...parsed, alpha: color.alpha } : null;
  }
  const n = Number(raw);
  if (raw === '' || Number.isNaN(n)) return null;
  if (key === 'alpha') {
    return { ...color, alpha: clamp01(n / 100) };
  }
  const fields = channelFields(color, format);
  const spec = fields.find((f) => f.key === key);
  if (!spec) return null;
  const value = Math.min(spec.max ?? n, Math.max(spec.min ?? n, n));
  const nums = fields.map((f) => (f.key === key ? value : Number(f.value)));
  let css: string;
  if (format === 'rgb') css = `rgb(${nums.join(' ')})`;
  else if (format === 'hsl') css = `hsl(${nums[0]} ${nums[1]}% ${nums[2]}%)`;
  else css = `oklch(${nums[0] / 100} ${nums[1]} ${nums[2]})`;
  const parsed = parseColor(css, color.h);
  return parsed ? { ...parsed, alpha: color.alpha } : null;
}
