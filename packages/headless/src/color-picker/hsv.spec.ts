import { describe, expect, it } from 'vitest';

import { formatColor, parseColor } from './color';
import {
  alphaField,
  colorFromFields,
  channelFields,
  discPosition,
  fromHsv,
  hsvFromAreaPoint,
  hsvFromDiscPoint,
  hueFromRingPoint,
  paletteGrid,
  ringThumbPosition,
  stepHsvArea,
  toHsv,
} from './hsv';

const rect = { left: 0, top: 0, width: 100, height: 100 };

describe('hsv', () => {
  it('round-trips a colour through HSV', () => {
    const blue = parseColor('#3b5bdb')!;
    const hsv = toHsv(blue);
    expect(formatColor(fromHsv(hsv), 'hex')).toBe('#3b5bdb');
  });

  it('keeps hue and saturation at black and white', () => {
    const prev = { h: 220, s: 0.7, v: 0.6, alpha: 1 };
    expect(toHsv(parseColor('#000000')!, prev)).toMatchObject({
      h: 220,
      s: 0.7,
      v: 0,
    });
    const white = toHsv(parseColor('#ffffff')!, prev);
    expect(white.h).toBe(220);
    expect(white.s).toBeCloseTo(0, 4);
    expect(white.v).toBeCloseTo(1, 4);
  });

  it('gives a grey the OKLCH hue of its HSV hue', () => {
    const grey = fromHsv({ h: 240, s: 0, v: 0.5, alpha: 1 });
    const pure = fromHsv({ h: 240, s: 1, v: 1, alpha: 1 });
    expect(grey.c).toBeLessThan(1e-4);
    expect(grey.h).toBeCloseTo(pure.h, 3);
  });

  it('maps the area: saturation right, brightness up', () => {
    const hsv = { h: 120, s: 0, v: 0, alpha: 1 };
    expect(hsvFromAreaPoint(hsv, { x: 100, y: 0 }, rect)).toMatchObject({
      h: 120,
      s: 1,
      v: 1,
    });
    expect(hsvFromAreaPoint(hsv, { x: -20, y: 150 }, rect)).toMatchObject({
      s: 0,
      v: 0,
    });
    expect(
      hsvFromAreaPoint(hsv, { x: 25, y: 0 }, rect, { dir: 'rtl' }).s,
    ).toBeCloseTo(0.75);
  });

  it('steps the area by one percent, ten with Shift, and to the ends', () => {
    const hsv = { h: 10, s: 0.5, v: 0.5, alpha: 1 };
    expect(stepHsvArea(hsv, { x: 1 }).s).toBeCloseTo(0.51);
    expect(stepHsvArea(hsv, { y: -10 }).v).toBeCloseTo(0.4);
    expect(stepHsvArea(hsv, { x: 'max' }).s).toBe(1);
    expect(stepHsvArea(hsv, { y: 100 }).v).toBe(1);
  });

  it('reads the hue ring clockwise from the top', () => {
    const r = { left: 0, top: 0, width: 200, height: 200 };
    expect(hueFromRingPoint({ x: 100, y: 0 }, r)).toBeCloseTo(0);
    expect(hueFromRingPoint({ x: 200, y: 100 }, r)).toBeCloseTo(90);
    expect(hueFromRingPoint({ x: 100, y: 200 }, r)).toBeCloseTo(180);
    expect(hueFromRingPoint({ x: 0, y: 100 }, r)).toBeCloseTo(270);
    const top = ringThumbPosition(0);
    expect(top.x).toBeCloseTo(0.5);
    expect(top.y).toBeCloseTo(0);
  });

  it('maps the disc: hue by angle, saturation by radius', () => {
    const hsv = { h: 0, s: 0, v: 0.8, alpha: 1 };
    const edge = hsvFromDiscPoint(hsv, { x: 100, y: 50 }, rect);
    expect(edge.h).toBeCloseTo(90);
    expect(edge.s).toBeCloseTo(1);
    expect(edge.v).toBe(0.8);
    const centre = hsvFromDiscPoint(hsv, { x: 50, y: 50 }, rect);
    expect(centre.s).toBe(0);
    // Outside the disc clamps to the rim.
    expect(hsvFromDiscPoint(hsv, { x: 50, y: -40 }, rect).s).toBe(1);
    const pos = discPosition({ h: 180, s: 0.5, v: 1, alpha: 1 });
    expect(pos.x).toBeCloseTo(0.5);
    expect(pos.y).toBeCloseTo(0.75);
  });

  it('builds a 12-column grid: a grey row, then hues from dark to light', () => {
    const grid = paletteGrid();
    expect(grid).toHaveLength(10);
    for (const row of grid) expect(row).toHaveLength(12);
    expect(grid[0][0]).toBe('#ffffff');
    expect(grid[0][11]).toBe('#000000');
    const l = (hex: string) => parseColor(hex)!.l;
    expect(l(grid[1][0])).toBeLessThan(l(grid[9][0]));
    for (const row of grid)
      for (const c of row) expect(c).toMatch(/^#[0-9a-f]{6}$/);
  });

  it('splits a colour into the fields of each format', () => {
    const c = parseColor('rgb(10 20 30 / 0.5)')!;
    expect(channelFields(c, 'rgb').map((f) => f.value)).toEqual([
      '10',
      '20',
      '30',
    ]);
    expect(channelFields(c, 'hex').map((f) => f.value)).toEqual(['#0a141e']);
    expect(channelFields(c, 'hsl').map((f) => f.key)).toEqual(['h', 's', 'l']);
    expect(channelFields(c, 'oklch').map((f) => f.key)).toEqual([
      'l',
      'c',
      'h',
    ]);
  });

  it('names each field with the given labels, English by default', () => {
    const c = parseColor('rgb(10 20 30 / 0.5)')!;
    const pt = {
      red: 'Vermelho',
      green: 'Verde',
      blue: 'Azul',
      hex: 'Hexadecimal',
      hue: 'Matiz',
      saturation: 'Saturação',
      lightness: 'Luminosidade',
      chroma: 'Intensidade',
      alpha: 'Opacidade',
    };
    expect(channelFields(c, 'rgb', pt).map((f) => f.label)).toEqual([
      'Vermelho',
      'Verde',
      'Azul',
    ]);
    expect(channelFields(c, 'hex', pt)[0].label).toBe('Hexadecimal');
    expect(channelFields(c, 'hsl', pt).map((f) => f.label)).toEqual([
      'Matiz',
      'Saturação',
      'Luminosidade',
    ]);
    expect(channelFields(c, 'oklch', pt).map((f) => f.label)).toEqual([
      'Luminosidade',
      'Intensidade',
      'Matiz',
    ]);
    expect(alphaField(c, pt).label).toBe('Opacidade');
    expect(channelFields(c, 'rgb').map((f) => f.label)).toEqual([
      'Red',
      'Green',
      'Blue',
    ]);
    expect(alphaField(c).label).toBe('Alpha');
  });

  it('builds a colour back from edited fields, keeping alpha', () => {
    const c = parseColor('rgb(10 20 30 / 0.5)')!;
    const next = colorFromFields(c, 'rgb', 'g', '200')!;
    expect(formatColor(next, 'rgb')).toBe('rgb(10 200 30 / 0.5)');
    expect(colorFromFields(c, 'rgb', 'r', 'abc')).toBeNull();
    expect(
      formatColor(colorFromFields(c, 'hex', 'hex', 'ff0000')!, 'hex'),
    ).toBe('#ff000080');
    expect(formatColor(colorFromFields(c, 'rgb', 'alpha', '25')!, 'rgb')).toBe(
      'rgb(10 20 30 / 0.25)',
    );
    // Out of range clamps.
    expect(formatColor(colorFromFields(c, 'rgb', 'b', '999')!, 'rgb')).toBe(
      'rgb(10 20 255 / 0.5)',
    );
  });
});
