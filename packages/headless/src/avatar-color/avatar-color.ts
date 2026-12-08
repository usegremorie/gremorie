/**
 * Avatar color: the decorative hue an avatar's initials take.
 *
 * The hue comes from the person, not from the position: a 32-bit FNV-1a hash
 * of a seed (the person's name) picks one of the 8 decorative hues, so the
 * same person keeps the same color in every group, list and screen. Seed the
 * hash with something that identifies the person; initials alone collide
 * ("Ana Lima" and "Andre Leal" are both "AL").
 */

/** The decorative hues, in palette order. Each maps to the tokens
 *  `decorative-<hue>` (soft background) and `decorative-<hue>-foreground`. */
export const AVATAR_COLORS = [
  'red',
  'orange',
  'amber',
  'green',
  'teal',
  'blue',
  'violet',
  'pink',
] as const;

export type AvatarHue = (typeof AVATAR_COLORS)[number];

/** What a consumer passes: `auto` hashes the seed, a hue fixes it,
 *  `neutral` keeps the gray fallback. */
export type AvatarColor = 'auto' | 'neutral' | AvatarHue;

/** The color an avatar ends up with. */
export type ResolvedAvatarColor = 'neutral' | AvatarHue;

const encoder = new TextEncoder();

/** 32-bit FNV-1a over the UTF-8 bytes of `text`. */
export function fnv1a(text: string): number {
  let hash = 0x811c9dc5;
  for (const byte of encoder.encode(text)) {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/** The hue for a seed. Surrounding space and case do not change it. */
export function avatarColorFromSeed(seed: string): AvatarHue {
  const hash = fnv1a(seed.trim().toLowerCase());
  return AVATAR_COLORS[hash % AVATAR_COLORS.length] as AvatarHue;
}

/** Resolves the `color` option against a seed. `auto` with no usable seed
 *  stays neutral rather than coloring every unnamed avatar the same. */
export function resolveAvatarColor(
  color: AvatarColor = 'auto',
  seed?: string | null,
): ResolvedAvatarColor {
  if (color !== 'auto') return color;
  if (!seed || !seed.trim()) return 'neutral';
  return avatarColorFromSeed(seed);
}
