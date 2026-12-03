/**
 * How the trailing element of an avatar group shows the people left out.
 *
 * - `auto`: always the number. Up to 99 it fits the circle (`+8`); above that
 *   the element becomes a pill (`+328`), compact from 1000 (`+12K`).
 * - `cap`: the number up to `cap`, then `${cap}+` in a pill (`99+`).
 * - `icon`: never a number; the edition renders its ellipsis icon.
 */
export type AvatarGroupOverflow = 'auto' | 'cap' | 'icon';

export interface AvatarGroupOverflowView {
  /** `count` renders `label`; `icon` renders the edition's icon. */
  kind: 'count' | 'icon';
  /** Visible text, e.g. `+5`, `+328`, `99+`. `null` for the icon. */
  label: string | null;
  /** `pill` when the text no longer fits the avatar circle. */
  shape: 'circle' | 'pill';
}

export interface AvatarGroupOverflowOptions {
  /** Highest number shown before `cap` mode switches to `${cap}+`. Default 99. */
  cap?: number;
  /** BCP 47 locale for the compact format (`+12K`, `+12 mil`). */
  locale?: string;
}

/** Largest number that fits the avatar circle as `+N`. */
const CIRCLE_MAX = 99;
/** From here the number is written in compact notation. */
const COMPACT_FROM = 1000;

const ICON: AvatarGroupOverflowView = {
  kind: 'icon',
  label: null,
  shape: 'circle',
};

function toCount(count: number | undefined): number {
  if (count === undefined || !Number.isFinite(count)) return 0;
  return Math.max(0, Math.floor(count));
}

function formatNumber(n: number, locale?: string): string {
  if (n < COMPACT_FROM) return String(n);
  // Compact notation keeps two significant digits by default: 1.2K, 12K, 120K.
  // Backend-style locales (`pt_BR`) are accepted; an invalid one falls back to
  // the runtime default instead of breaking the render.
  const tag = locale?.replace(/_/g, '-');
  try {
    return new Intl.NumberFormat(tag, { notation: 'compact' }).format(n);
  } catch {
    return new Intl.NumberFormat(undefined, { notation: 'compact' }).format(n);
  }
}

/** Resolve what the trailing element shows for `count` hidden people. */
export function resolveOverflow(
  count?: number,
  overflow: AvatarGroupOverflow = 'auto',
  options: AvatarGroupOverflowOptions = {},
): AvatarGroupOverflowView {
  const n = toCount(count);
  if (n === 0 || overflow === 'icon') return { ...ICON };

  const cap = toCount(options.cap ?? CIRCLE_MAX) || CIRCLE_MAX;
  if (overflow === 'cap' && n > cap) {
    return {
      kind: 'count',
      label: `${formatNumber(cap, options.locale)}+`,
      shape: 'pill',
    };
  }

  return {
    kind: 'count',
    label: `+${formatNumber(n, options.locale)}`,
    shape: n > CIRCLE_MAX ? 'pill' : 'circle',
  };
}

/**
 * Accessible name for the trailing element. It contains the visible text, so
 * voice control ("click plus five") finds the button. English by default;
 * pass a translated `aria-label` to override it in the editions.
 */
export function overflowAriaLabel(
  count: number | undefined,
  view: AvatarGroupOverflowView,
  noun = 'people',
): string {
  if (view.kind === 'count' && view.label) return `${view.label} more ${noun}`;
  const n = toCount(count);
  return n > 0 ? `${n} more ${noun}` : `Show all ${noun}`;
}
