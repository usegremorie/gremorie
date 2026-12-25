'use client';

import { ChevronLeftIcon } from 'lucide-react';
import { Slot } from 'radix-ui';
import * as React from 'react';

import { cn } from '@gremorie/rx-core';

/**
 * AppBar - the top of a phone screen: where you are, the way back and the
 * screen's actions.
 *
 *   <AppBar large>            header, sticky to the top, safe-area aware
 *   ├─ <AppBarBack />         optional: back to the previous screen
 *   ├─ <AppBarStart />        optional: a logo, an avatar, a menu button
 *   ├─ <AppBarTitle />        the screen's name, its h1
 *   └─ <AppBarActions />      optional: one to three actions
 *
 * With `large`, the title starts big and shrinks once the content scrolls past
 * `collapseAt`; it grows back under `expandAt`. The gap between the two keeps
 * it from flickering around one point. The header always reserves its full
 * height and only the painted surface shrinks, so the content never moves.
 *
 * It follows whatever it is sticky in: the closest scrolling ancestor, or the
 * page.
 */

/** The element whose scroll moves `node`, or null for the page. */
function scrollParent(node: HTMLElement): HTMLElement | null {
  let el = node.parentElement;
  while (el && el !== document.body && el !== document.documentElement) {
    if (/auto|scroll/.test(getComputedStyle(el).overflowY)) return el;
    el = el.parentElement;
  }
  return null;
}

function useScrollState(
  ref: React.RefObject<HTMLElement | null>,
  collapseAt: number,
  expandAt: number,
) {
  const [scrolled, setScrolled] = React.useState(false);
  const [collapsed, setCollapsed] = React.useState(false);
  React.useEffect(() => {
    if (!ref.current) return;
    const parent = scrollParent(ref.current);
    const target = parent ?? window;
    const update = () => {
      const y = parent ? parent.scrollTop : window.scrollY;
      setScrolled(y > 0);
      setCollapsed((was) => (was ? y > expandAt : y > collapseAt));
    };
    // The page may load already scrolled (back navigation, an anchor).
    update();
    target.addEventListener('scroll', update, { passive: true });
    return () => target.removeEventListener('scroll', update);
  }, [ref, collapseAt, expandAt]);
  return { scrolled, collapsed };
}

interface AppBarProps extends React.ComponentProps<'header'> {
  /** Start with a large title that shrinks as the content scrolls. */
  large?: boolean;
  /** Scroll offset, in pixels, past which the large title shrinks. */
  collapseAt?: number;
  /** Scroll offset, in pixels, under which it grows back. */
  expandAt?: number;
  /** Extra classes merged onto the header. */
  className?: string;
}

function AppBar({
  className,
  large = false,
  collapseAt = 24,
  expandAt = 8,
  children,
  ref,
  ...props
}: AppBarProps) {
  const inner = React.useRef<HTMLElement>(null);
  React.useImperativeHandle(ref, () => inner.current as HTMLElement);
  const { scrolled, collapsed } = useScrollState(inner, collapseAt, expandAt);

  return (
    <header
      {...props}
      ref={inner}
      data-scrolled={scrolled}
      data-size={large && !collapsed ? 'large' : 'default'}
      data-slot="app-bar"
      className={cn(
        'group/app-bar pointer-events-none sticky top-0 z-40',
        large
          ? 'h-[calc(env(safe-area-inset-top)+(--spacing(17)))]'
          : 'h-[calc(env(safe-area-inset-top)+(--spacing(14)))]',
        className,
      )}
    >
      <div
        data-slot="app-bar-surface"
        className="pointer-events-auto flex h-[calc(env(safe-area-inset-top)+(--spacing(14)))] items-center gap-2 border-b border-transparent bg-background-surface pt-[env(safe-area-inset-top)] pr-[max(env(safe-area-inset-right),--spacing(4))] pl-[max(env(safe-area-inset-left),--spacing(4))] transition-[height,border-color] duration-(--duration-normal) ease-standard group-data-[scrolled=true]/app-bar:border-border group-data-[size=large]/app-bar:h-[calc(env(safe-area-inset-top)+(--spacing(17)))] motion-reduce:transition-none"
      >
        {children}
      </div>
    </header>
  );
}

function AppBarStart({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="app-bar-start"
      className={cn('flex shrink-0 items-center gap-1', className)}
      {...props}
    />
  );
}

interface AppBarBackProps extends Omit<
  React.ComponentProps<'button'>,
  'aria-label'
> {
  /** Accessible name; say where it goes when you can ("Back to Inbox"). */
  label?: string;
  /** Render the child element (a router Link) instead of a button. */
  asChild?: boolean;
}

function AppBarBack({
  className,
  label = 'Back',
  asChild = false,
  children,
  ...props
}: AppBarBackProps) {
  const icon = (
    <ChevronLeftIcon aria-hidden="true" className="rtl:rotate-180" />
  );
  const shared = {
    ...props,
    'aria-label': label,
    // The title reads this slot to size itself, so it always wins.
    'data-slot': 'app-bar-back',
    // Pulled out so the chevron, not its 44px target, sits on the margin.
    className: cn(
      '-ms-2.5 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors outline-none select-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-6 [&_svg]:shrink-0',
      className,
    ),
  };
  if (asChild) {
    return (
      <Slot.Root {...shared}>
        {React.isValidElement(children)
          ? React.cloneElement(children, undefined, icon)
          : children}
      </Slot.Root>
    );
  }
  return (
    <button type="button" {...shared}>
      {icon}
    </button>
  );
}

interface AppBarTitleProps extends React.ComponentProps<'h1'> {
  /** The element to render. Keep one `h1` per page. */
  as?: 'h1' | 'h2' | 'h3' | 'div';
}

function AppBarTitle({
  className,
  as: Comp = 'h1',
  ...props
}: AppBarTitleProps) {
  return (
    <Comp
      data-slot="app-bar-title"
      className={cn(
        'min-w-0 flex-1 truncate text-lg/tight font-semibold tracking-tight transition-[font-size] duration-(--duration-normal) ease-standard group-data-[size=large]/app-bar:text-[length:--spacing(7)]/tight group-data-[size=large]/app-bar:group-has-data-[slot=app-bar-back]/app-bar:text-xl/tight motion-reduce:transition-none',
        className,
      )}
      {...props}
    />
  );
}

function AppBarActions({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="app-bar-actions"
      className={cn('ms-auto flex shrink-0 items-center gap-1', className)}
      {...props}
    />
  );
}

export { AppBar, AppBarStart, AppBarBack, AppBarTitle, AppBarActions };
export type { AppBarProps, AppBarBackProps, AppBarTitleProps };
