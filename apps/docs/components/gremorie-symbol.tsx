import type { SVGProps } from 'react';

/**
 * The Gremorie symbol: a bar lifted from below, one square per grid unit. It
 * enters 2 units thick on the left, leaves 3 units thick on the right, and the
 * void underneath is the upper half of a four-point sparkle.
 *
 * Drawn on the standard 24 × 24 icon grid (20 wide live area, 2 margin), so it
 * sits on the same optical size as the Lucide/GitHub glyphs beside it. The
 * path is filled with `currentColor`, so it follows the theme the same way
 * text does: dark on the light theme, light on the dark one.
 *
 * Decorative by default (`aria-hidden`): callers wrap it in a labelled link.
 * The source masters (black, white, app icon) live in
 * `public/brand/`.
 */
export function GremorieSymbol({
  'aria-hidden': ariaHidden = true,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden={ariaHidden}
      {...props}
    >
      <path
        transform="translate(2 20) scale(2)"
        d="M4 -7.5146A0.3 0.3 0 0 1 4.4342 -7.7829L5.8342 -7.0829A0.3 0.3 0 0 1 6 -6.8146L6 -6A3 3 0 0 0 9 -3L9.5 -3A0.5 0.5 0 0 1 10 -2.5L10 -0.6225A0.5 0.5 0 0 1 9.3657 -0.1409A6.0828 6.0828 0 0 1 5 -5A6.0828 6.0828 0 0 1 0.4985 -0.1047A0.4 0.4 0 0 1 0 -0.4924L0 -1.6182A0.4 0.4 0 0 1 0.3636 -2.0166A4 4 0 0 0 4 -6Z"
      />
    </svg>
  );
}
