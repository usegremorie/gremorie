'use client';

import { cva } from 'class-variance-authority';
import { Loader2Icon } from 'lucide-react';
import { Slot } from 'radix-ui';
import * as React from 'react';

import { cn } from '@gremorie/rx-core';

/**
 * Fab - the floating action button: the one main action of a phone screen, in
 * the bottom corner, within thumb reach.
 *
 *   <Fab label="New note" icon={PlusIcon} />
 *
 * `fixed` (default) docks it to the viewport corner, clear of the safe areas.
 * `static` leaves placement to the parent, e.g. the `action` of a TabBar. To
 * show a fixed one inside a frame, pass `className="absolute"` on a positioned
 * parent.
 *
 * It forwards props and ref, so it works as a menu trigger
 * (`<DropdownMenuTrigger asChild><Fab … /></DropdownMenuTrigger>`) and stays
 * tinted while the menu is open.
 *
 * Busy and disabled still take the tap: it must not fall through to the
 * content under the button.
 */

type FabPosition = 'fixed' | 'static';

const fabVariants = cva(
  'inline-flex size-16 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-[background-color,scale] duration-(--duration-fast) ease-standard outline-none select-none not-disabled:not-aria-disabled:hover:bg-primary-hover not-disabled:not-aria-disabled:active:scale-95 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default disabled:opacity-50 aria-disabled:cursor-default aria-disabled:not-aria-busy:opacity-50 aria-expanded:bg-primary-hover motion-reduce:transition-none motion-reduce:active:scale-100 [&_svg]:pointer-events-none [&_svg]:size-6 [&_svg]:shrink-0',
  {
    variants: {
      position: {
        fixed:
          'fixed right-[max(env(safe-area-inset-right),--spacing(4))] bottom-[max(env(safe-area-inset-bottom),--spacing(4))] z-40',
        static: '',
      },
    },
    defaultVariants: { position: 'fixed' },
  },
);

interface FabProps extends Omit<
  React.ComponentProps<'button'>,
  'aria-label' | 'children'
> {
  /** What the button does. Its accessible name, since only the icon shows. */
  label: string;
  /** Icon component, e.g. a lucide icon. */
  icon: React.ElementType;
  /** Docked to the viewport corner, or placed by the parent. */
  position?: FabPosition;
  /** The action is running: shows a spinner, keeps focus and ignores presses. */
  busy?: boolean;
  /** Disables the button. */
  disabled?: boolean;
  /** Render the child element (a router Link) instead of a button. */
  asChild?: boolean;
  /** Extra classes merged onto the button. */
  className?: string;
  /** The element to render when `asChild`, e.g. `<Link href="/new" />`. */
  children?: React.ReactNode;
}

const PRESS_KEYS = ['Enter', ' ', 'ArrowDown'];

function block(event: React.SyntheticEvent) {
  event.preventDefault();
  event.stopPropagation();
}

/** Capture handlers, so a menu trigger wrapping the button is held off too. */
const INERT = {
  'aria-disabled': true,
  onClickCapture: block,
  onPointerDownCapture: block,
  onKeyDownCapture: (event: React.KeyboardEvent) => {
    if (PRESS_KEYS.includes(event.key)) block(event);
  },
};

function Fab({
  className,
  label,
  icon: Icon,
  position = 'fixed',
  busy = false,
  disabled = false,
  asChild = false,
  children,
  ...props
}: FabProps) {
  const content = busy ? (
    <Loader2Icon aria-hidden="true" className="animate-spin" />
  ) : (
    <Icon aria-hidden="true" />
  );

  const shared = {
    ...props,
    // A native disabled button is inert on its own; a link or a busy button
    // (which keeps focus) is not.
    ...(busy || (disabled && asChild) ? INERT : null),
    'aria-busy': busy || undefined,
    'aria-label': label,
    'data-position': position,
    'data-slot': 'fab',
    className: cn(fabVariants({ position }), className),
  };

  if (asChild) {
    return (
      <Slot.Root {...shared} {...(disabled ? { tabIndex: -1 } : null)}>
        {React.isValidElement(children)
          ? React.cloneElement(children, undefined, content)
          : children}
      </Slot.Root>
    );
  }
  return (
    <button type="button" {...shared} disabled={disabled}>
      {content}
    </button>
  );
}

export { Fab, fabVariants };
export type { FabProps, FabPosition };
