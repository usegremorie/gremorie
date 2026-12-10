'use client';

import {
  type AvatarGroupOverflow,
  type AvatarGroupOverflowView,
  overflowAriaLabel,
  resolveOverflow,
} from '@gremorie/headless/avatar-group';
import {
  type AvatarColor,
  type ResolvedAvatarColor,
  resolveAvatarColor,
} from '@gremorie/headless/avatar-color';
import { EllipsisIcon } from 'lucide-react';
import { Avatar as AvatarPrimitive, Slot } from 'radix-ui';
import * as React from 'react';

import { cn } from '@gremorie/rx-core';

/**
 * Avatar - user / entity portrait with image + fallback.
 *
 * Wraps `@radix-ui/react-avatar`
 * which handles the image-load lifecycle: while the source loads,
 * the fallback renders; if the load errors or `src` is missing,
 * the fallback stays. This guarantees an Avatar never renders as
 * a broken image or empty circle.
 *
 * Every color is a semantic token, so themes and dark mode flow through:
 * the fallback takes a `decorative-*` pair (or `muted` for `neutral`), the
 * badge `primary`, and the rings `background`.
 *
 * Sizes are a `size` prop on the root (`sm | default | lg`), propagated to
 * the parts via `data-size`. For an `xl` avatar pass `size-12` or larger via
 * `className`.
 */
function Avatar({
  className,
  size = 'default',
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & {
  size?: 'default' | 'sm' | 'lg';
}) {
  return (
    <AvatarPrimitive.Root
      data-size={size}
      className={cn(
        'group/avatar relative flex size-8 shrink-0 overflow-hidden rounded-full select-none data-[size=lg]:size-10 data-[size=sm]:size-6',
        className,
      )}
      {...props}
      // After the spread: an asChild trigger (Tooltip, HoverCard) must not
      // rename the avatar, or the group loses its ring and lift on it.
      data-slot="avatar"
    />
  );
}

function AvatarImage({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn('aspect-square size-full', className)}
      {...props}
    />
  );
}

/*
 * Fallback colors. Each hue is a decorative token pair (soft fill + solid
 * text); the theme maps it to primitives in light and dark, so there is no
 * `dark:` here. Written out in full so Tailwind sees every class.
 */
const fallbackColorClass: Record<ResolvedAvatarColor, string> = {
  neutral: 'bg-muted text-muted-foreground',
  red: 'bg-decorative-red text-decorative-red-foreground',
  orange: 'bg-decorative-orange text-decorative-orange-foreground',
  amber: 'bg-decorative-amber text-decorative-amber-foreground',
  green: 'bg-decorative-green text-decorative-green-foreground',
  teal: 'bg-decorative-teal text-decorative-teal-foreground',
  blue: 'bg-decorative-blue text-decorative-blue-foreground',
  violet: 'bg-decorative-violet text-decorative-violet-foreground',
  pink: 'bg-decorative-pink text-decorative-pink-foreground',
};

/**
 * Text children as a seed: the shown name or initials. Text split across
 * expressions (`{first[0]}{last[0]}`) arrives as a list and is joined, so the
 * seed matches the Angular edition, which reads the rendered text. Any
 * element child (an icon) means there is no text to seed from.
 */
const textOf = (children: React.ReactNode): string | undefined => {
  const parts = React.Children.toArray(children);
  if (!parts.every((p) => typeof p === 'string' || typeof p === 'number')) {
    return undefined;
  }
  return parts.join('');
};

function AvatarFallback({
  className,
  color = 'auto',
  seed,
  children,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback> & {
  /**
   * `auto` (default) picks a decorative hue from `seed`, so a person keeps
   * the same color everywhere. A hue fixes it; `neutral` is the gray fallback.
   */
  color?: AvatarColor;
  /**
   * A stable id for the person, like the user id, so the color survives a
   * name change. Defaults to the text shown, which suits prototypes; initials
   * collide ("Ana Lima" and "Andre Leal" are both "AL").
   */
  seed?: string;
}) {
  const resolved = resolveAvatarColor(color, seed ?? textOf(children));
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      data-color={resolved}
      className={cn(
        'flex size-full items-center justify-center rounded-full text-sm group-data-[size=sm]/avatar:text-xs',
        // In a group the next face covers the right edge (10px at the default
        // size, 6px at sm). The initials center in the part that stays
        // visible; at the default size they also drop to text-xs. lg fits.
        'in-data-[slot=avatar-group]:group-data-[size=default]/avatar:pe-1.5 in-data-[slot=avatar-group]:group-data-[size=default]/avatar:text-xs',
        'in-data-[slot=avatar-group]:group-data-[size=sm]/avatar:pe-1.5',
        fallbackColorClass[resolved],
        className,
      )}
      {...props}
    >
      {children}
    </AvatarPrimitive.Fallback>
  );
}

function AvatarBadge({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="avatar-badge"
      className={cn(
        'absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background select-none',
        'group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden',
        'group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2',
        'group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2',
        className,
      )}
      {...props}
    />
  );
}

/*
 * Group layout. Every member carries its own `-me-2` and the group pays it
 * back with `pe-2`: the overlap survives overlay roots that render as
 * `display: contents` (no `:first-child`, no `space-x` on direct children),
 * flips with `dir="rtl"`, and adds no offset to the leading edge.
 *
 * The lift (scale + raise) only runs while the group is `data-animated` and
 * the user allows motion. On interactive members it moves the inner element,
 * so the box under the pointer stays put and a hover card cannot flicker.
 */
const groupClass = cn(
  'group/avatar-group flex items-center pe-2',
  // Every direct child overlaps (wrapped avatars, links and triggers too);
  // members inside `display: contents` roots carry their own `-me-2`.
  '*:-me-2',
  // sm overlaps by 4px: 8px would hide a third of a 24px face.
  'has-data-[size=sm]:pe-1 has-data-[size=sm]:*:-me-1',
  // Bare avatars: ring and lift themselves (they open nothing).
  '*:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background',
  '*:data-[slot=avatar]:transition-transform *:data-[slot=avatar]:duration-(--duration-normal) *:data-[slot=avatar]:ease-(--ease-standard)',
  'data-[animated=true]:*:data-[slot=avatar]:hover:z-10',
  'motion-safe:data-[animated=true]:*:data-[slot=avatar]:hover:-translate-y-0.5 motion-safe:data-[animated=true]:*:data-[slot=avatar]:hover:scale-110',
);

/** Item and action: a static, focusable box whose inner element lifts. */
const memberClass = cn(
  'relative -me-2 flex shrink-0 rounded-full outline-none group-has-data-[size=sm]/avatar-group:-me-1',
  // Focus: the ring is drawn on the lifted child, so the background ring and
  // the neighbours can never cover it; raising on focus is stacking, not
  // motion, so it does not depend on `animated`.
  'focus-visible:z-10 focus-visible:*:ring-3 focus-visible:*:ring-ring',
  // Selected (aria-pressed, e.g. a filter): stays in front with the primary
  // ring, and keeps the lift while motion is allowed.
  'aria-pressed:z-10 aria-pressed:*:ring-primary',
  'motion-safe:group-data-[animated=true]/avatar-group:aria-pressed:*:-translate-y-0.5 motion-safe:group-data-[animated=true]/avatar-group:aria-pressed:*:scale-110',
  '*:ring-2 *:ring-background *:transition-transform *:duration-(--duration-normal) *:ease-(--ease-standard)',
  'group-data-[animated=true]/avatar-group:hover:z-10 group-data-[animated=true]/avatar-group:data-[state=open]:z-10',
  'motion-safe:group-data-[animated=true]/avatar-group:hover:*:-translate-y-0.5 motion-safe:group-data-[animated=true]/avatar-group:hover:*:scale-110',
  'motion-safe:group-data-[animated=true]/avatar-group:focus-visible:*:-translate-y-0.5 motion-safe:group-data-[animated=true]/avatar-group:focus-visible:*:scale-110',
  'motion-safe:group-data-[animated=true]/avatar-group:data-[state=open]:*:-translate-y-0.5 motion-safe:group-data-[animated=true]/avatar-group:data-[state=open]:*:scale-110',
);

/** The visible chip of the action and the count: a circle that grows into a pill. */
const chipClass = cn(
  'flex h-8 min-w-8 items-center justify-center rounded-full bg-muted text-sm text-muted-foreground',
  'data-[shape=pill]:max-w-20 data-[shape=pill]:px-2',
  'group-has-data-[size=lg]/avatar-group:h-10 group-has-data-[size=lg]/avatar-group:min-w-10',
  'group-has-data-[size=sm]/avatar-group:h-6 group-has-data-[size=sm]/avatar-group:min-w-6 group-has-data-[size=sm]/avatar-group:text-xs',
  '[&>svg]:size-4 group-has-data-[size=lg]/avatar-group:[&>svg]:size-5 group-has-data-[size=sm]/avatar-group:[&>svg]:size-3',
);

/**
 * The action reads as a secondary button: the same fill, text, hover and open
 * state. The count opens nothing, so it keeps the muted chip.
 */
const actionClass = cn(
  memberClass,
  'hover:*:bg-secondary-hover aria-expanded:*:bg-secondary-hover',
  '*:transition-[transform,translate,scale,background-color]',
);
const actionChipClass = cn(chipClass, 'bg-secondary text-secondary-foreground');

type AvatarGroupOverflowProps = {
  /** How many people are not shown. 0 or missing shows the icon. */
  count?: number;
  /** `auto` (number, pill past 99), `cap` (`99+`) or `icon`. */
  overflow?: AvatarGroupOverflow;
  /** Highest number before `overflow="cap"` switches to `${cap}+`. */
  cap?: number;
  /** BCP 47 locale for the compact number (+12K, +12 mil). */
  locale?: string;
};

function OverflowContent({ view }: { view: AvatarGroupOverflowView }) {
  if (view.kind === 'icon') return <EllipsisIcon aria-hidden="true" />;
  return <span className="truncate">{view.label}</span>;
}

/**
 * AvatarGroup - an overlapping row of people. Renders `role="group"`; give it
 * an `aria-label` (e.g. "Speakers"). `animated` (default `true`) lifts the
 * hovered, focused or open member in front of the others.
 */
function AvatarGroup({
  className,
  animated = true,
  ...props
}: React.ComponentProps<'div'> & { animated?: boolean }) {
  return (
    <div
      data-slot="avatar-group"
      role="group"
      data-animated={animated ? 'true' : 'false'}
      className={cn(groupClass, className)}
      {...props}
    />
  );
}

/**
 * AvatarGroupItem - a member people can reach: a button (hover card trigger),
 * a link with `href`, or your own element with `asChild` (router links). It is
 * the only focusable member, so it needs a name: `aria-label` or the person's
 * name. Wrap one `Avatar`.
 */
function AvatarGroupItem({
  className,
  asChild = false,
  href,
  ...props
}: React.ComponentProps<'button'> & { asChild?: boolean; href?: string }) {
  // `data-slot` goes after the spread: an asChild trigger around the item
  // must not rename it.
  const own = {
    className: cn(memberClass, className),
    'data-slot': 'avatar-group-item',
  };
  if (asChild) return <Slot.Root {...props} {...own} />;
  if (href) {
    return <a href={href} {...(props as React.ComponentProps<'a'>)} {...own} />;
  }
  return <button type="button" {...props} {...own} />;
}

/**
 * AvatarGroupAction - the trailing button. Shows the people left out (`+8`,
 * `+328` in a pill, `99+`, or the ellipsis) and opens whatever you compose
 * around it: `HoverCardTrigger`, `PopoverTrigger`, `DropdownMenuTrigger` or
 * `DrawerTrigger` with `asChild`. Children replace the content (e.g. an arrow
 * icon). The default name is English ("+5 more people"): pass `aria-label`.
 */
function AvatarGroupAction({
  className,
  count,
  overflow = 'auto',
  cap,
  locale,
  children,
  'aria-label': ariaLabel,
  ...props
}: React.ComponentProps<'button'> & AvatarGroupOverflowProps) {
  const view = resolveOverflow(count, overflow, { cap, locale });
  // `{show && <Icon />}` passes `false`: only real content replaces the default.
  const custom = React.Children.toArray(children).some((c) => c !== '');
  const shape = custom ? 'circle' : view.shape;
  return (
    <button
      type="button"
      data-shape={shape}
      aria-label={ariaLabel ?? overflowAriaLabel(count, view)}
      className={cn(actionClass, className)}
      {...props}
      // After the spread: an asChild trigger must not rename the action.
      data-slot="avatar-group-action"
    >
      <span data-shape={shape} className={actionChipClass}>
        {custom ? children : <OverflowContent view={view} />}
      </span>
    </button>
  );
}

/**
 * AvatarGroupCount - a static chip, not a button. Use it when the whole group
 * is one trigger (e.g. a mobile button that opens a Drawer), where nothing
 * inside may be focusable. With `count` it follows the same rule as
 * `AvatarGroupAction`; without it, it renders its children.
 */
function AvatarGroupCount({
  className,
  count,
  overflow = 'auto',
  cap,
  locale,
  children,
  ...props
}: React.ComponentProps<'div'> & AvatarGroupOverflowProps) {
  const view =
    count === undefined
      ? null
      : resolveOverflow(count, overflow, { cap, locale });
  return (
    <div
      data-slot="avatar-group-count"
      data-shape={view?.shape}
      className={cn(
        'relative -me-2 shrink-0 ring-2 ring-background group-has-data-[size=sm]/avatar-group:-me-1',
        chipClass,
        className,
      )}
      {...props}
    >
      {view ? <OverflowContent view={view} /> : children}
    </div>
  );
}

export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  AvatarBadge,
  AvatarGroup,
  AvatarGroupItem,
  AvatarGroupAction,
  AvatarGroupCount,
};
export type { AvatarColor, AvatarGroupOverflow };
