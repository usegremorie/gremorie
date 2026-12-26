import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@gremorie/rx-core';

/**
 * Empty - what a list, a table or a whole screen shows when there is nothing
 * in it yet: why it is empty and what to do next.
 *
 *   <Empty>                   centered column, fills the space it is given
 *   ├─ <EmptyHeader>          media, title and description, close together
 *   │  ├─ <EmptyMedia />      optional: an icon, an avatar, an illustration
 *   │  ├─ <EmptyTitle />      a heading, h2 unless `as` says otherwise
 *   │  └─ <EmptyDescription />
 *   ├─ <EmptyActions />       optional: one or two buttons, the main one first
 *   └─ <EmptyContent />       optional: anything else, such as a search field
 *
 * It has no frame of its own. Add `className="border"` for a dashed one.
 */
function Empty({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty"
      className={cn(
        'flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-lg border-dashed p-6 text-center text-balance md:p-12',
        className,
      )}
      {...props}
    />
  );
}

function EmptyHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty-header"
      className={cn(
        'flex max-w-sm flex-col items-center gap-2 text-center',
        className,
      )}
      {...props}
    />
  );
}

const emptyMediaVariants = cva(
  'mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        icon: "size-10 rounded-lg bg-muted text-foreground [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export type EmptyMediaVariant = NonNullable<
  VariantProps<typeof emptyMediaVariants>['variant']
>;

interface EmptyMediaProps extends React.ComponentProps<'div'> {
  /** `icon` puts a glyph on a small tile; `default` leaves the media as it is. */
  variant?: EmptyMediaVariant;
}

function EmptyMedia({
  className,
  variant = 'default',
  ...props
}: EmptyMediaProps) {
  return (
    <div
      data-slot="empty-media"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant }), className)}
      {...props}
    />
  );
}

interface EmptyTitleProps extends React.ComponentProps<'h2'> {
  /** The element to render. Pick the level that follows the heading above it. */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'div';
}

function EmptyTitle({ className, as: Comp = 'h2', ...props }: EmptyTitleProps) {
  return (
    <Comp
      data-slot="empty-title"
      className={cn('text-lg font-medium tracking-tight', className)}
      {...props}
    />
  );
}

function EmptyDescription({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        'text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
        className,
      )}
      {...props}
    />
  );
}

function EmptyActions({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty-actions"
      className={cn(
        'flex w-full max-w-sm min-w-0 flex-wrap items-center justify-center gap-2',
        className,
      )}
      {...props}
    />
  );
}

function EmptyContent({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        'flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm text-balance',
        className,
      )}
      {...props}
    />
  );
}

export {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyActions,
  EmptyContent,
  emptyMediaVariants,
};
export type { EmptyMediaProps, EmptyTitleProps };
