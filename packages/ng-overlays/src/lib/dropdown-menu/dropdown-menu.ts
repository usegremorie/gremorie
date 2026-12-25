import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { BrnPopover, BrnPopoverTrigger } from '@spartan-ng/brain/popover';
import { cn } from '@gremorie/ng-core';

/**
 * DropdownMenu — verb-led action menu attached to a trigger. Mirrors React
 * `DropdownMenu` from `@gremorie/rx-overlays`.
 *
 * Use for **actions** — Edit, Delete, Duplicate, Open in new tab. Distinct from
 * Select, which holds **values** (USA, Brazil, Japan). When the items read like
 * verbs, this is the right primitive.
 *
 * React parity:
 * - Every Radix sub-component is reproduced 1:1 with the same `data-slot` names
 *   and verbatim Tailwind class strings: `DropdownMenu`, `DropdownMenuPortal`,
 *   `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuGroup`,
 *   `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`,
 *   `DropdownMenuRadioItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`,
 *   `DropdownMenuShortcut`, `DropdownMenuSub`, `DropdownMenuSubTrigger`,
 *   `DropdownMenuSubContent`.
 * - `DropdownMenuItem` keeps the `variant` ('default' | 'destructive') and
 *   `inset` props plus the matching `data-variant` / `data-inset` attributes.
 *
 * DIVERGENCE — behavior library. React composes Radix `DropdownMenu`.
 * `@spartan-ng/brain` ships **no** dropdown-menu / menu primitive, so the
 * Angular edition builds the menu on `BrnPopover` (CDK overlay), exactly like
 * `OpenIn` in `@gremorie/ng-ai`. The trigger renders a
 * `<button [brnPopoverTriggerFor]="content()">`; the content/items are plain
 * styled `<div>` / `<button>` elements carrying the React menu Tailwind classes
 * and `data-slot` names. Brain's popover content must live in a
 * `<ng-template brnPopoverContent>` referenced by the trigger via
 * `brnPopoverTriggerFor`; the consumer wires those two.
 *
 * DIVERGENCE — sub-menus. Brain popover does not provide nested submenu
 * behavior, so `DropdownMenuSub` / `DropdownMenuSubTrigger` /
 * `DropdownMenuSubContent` are rendered as styled placeholders that still carry
 * the correct `data-slot` names and class strings. A true nested submenu would
 * require a second popover composed by the consumer.
 */
@Component({
  selector: 'gr-dropdown-menu',
  standalone: true,
  // Same names as React's `align` / `sideOffset`, bound on the root.
  hostDirectives: [{ directive: BrnPopover, inputs: ['align', 'sideOffset'] }],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: { 'data-slot': 'dropdown-menu', class: 'contents' },
})
export class DropdownMenu {}

@Component({
  selector: 'gr-dropdown-menu-portal',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: { 'data-slot': 'dropdown-menu-portal', class: 'contents' },
})
export class DropdownMenuPortal {}

@Component({
  selector: 'gr-dropdown-menu-trigger',
  standalone: true,
  imports: [BrnPopoverTrigger],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      brnPopoverTrigger
      [brnPopoverTriggerFor]="overlay()"
      [class]="class()"
      [attr.aria-label]="ariaLabel() || null"
    >
      <ng-content />
    </button>
  `,
  // The host stays out of layout: React's trigger IS the button, so a caller's
  // `class` must style only the inner button, never a wrapper too.
  host: { 'data-slot': 'dropdown-menu-trigger', class: 'contents' },
})
export class DropdownMenuTrigger {
  /**
   * Optional. The trigger opens the `BrnPopover` of the enclosing
   * `gr-dropdown-menu`, which picks up the sibling
   * `<ng-template brnPopoverContent>` on its own. Kept for compatibility: a
   * template ref here is ignored; a `BrnPopover` instance targets that popover.
   */
  readonly content = input<unknown>();
  readonly class = input<string>();
  /** Accessible name for icon-only triggers (forwarded to the button). */
  readonly ariaLabel = input<string>();
  // Brain's trigger calls `stateComputed()` on whatever `brnPopoverTriggerFor`
  // holds, so only a real popover may reach it; otherwise the trigger falls
  // back to the popover injected from the enclosing root.
  protected readonly overlay = computed(() => {
    const content = this.content();
    return content instanceof BrnPopover ? content : undefined;
  });
}

@Component({
  selector: 'gr-dropdown-menu-content',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'dropdown-menu-content',
    '[class]': 'hostClass()',
  },
})
export class DropdownMenuContent {
  readonly class = input<string>();
  protected readonly hostClass = computed(() =>
    cn(
      'z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-32 origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border bg-popover-surface p-1 text-popover-foreground shadow-md data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
      this.class(),
    ),
  );
}

@Component({
  selector: 'gr-dropdown-menu-group',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'dropdown-menu-group',
    class: 'contents',
    role: 'group',
  },
})
export class DropdownMenuGroup {}

@Component({
  selector: 'gr-dropdown-menu-item',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'dropdown-menu-item',
    '[attr.data-inset]': 'inset() ? "" : null',
    '[attr.data-variant]': 'variant()',
    '[class]': 'hostClass()',
  },
})
export class DropdownMenuItem {
  readonly inset = input<boolean>(false);
  readonly variant = input<'default' | 'destructive'>('default');
  readonly class = input<string>();
  protected readonly hostClass = computed(() =>
    cn(
      "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground data-[variant=destructive]:*:[svg]:text-destructive!",
      this.class(),
    ),
  );
}

@Component({
  selector: 'gr-dropdown-menu-checkbox-item',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center"
    >
      @if (checked()) {
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          class="size-4"
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      }
    </span>
    <ng-content />
  `,
  host: {
    'data-slot': 'dropdown-menu-checkbox-item',
    role: 'menuitemcheckbox',
    '[attr.aria-checked]': 'checked()',
    '[class]': 'hostClass()',
  },
})
export class DropdownMenuCheckboxItem {
  readonly checked = input<boolean>(false);
  readonly class = input<string>();
  protected readonly hostClass = computed(() =>
    cn(
      "relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      this.class(),
    ),
  );
}

@Component({
  selector: 'gr-dropdown-menu-radio-group',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'dropdown-menu-radio-group',
    class: 'contents',
    role: 'radiogroup',
  },
})
export class DropdownMenuRadioGroup {}

@Component({
  selector: 'gr-dropdown-menu-radio-item',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center"
    >
      @if (checked()) {
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          class="size-2 fill-current"
        >
          <circle cx="12" cy="12" r="10" />
        </svg>
      }
    </span>
    <ng-content />
  `,
  host: {
    'data-slot': 'dropdown-menu-radio-item',
    role: 'menuitemradio',
    '[attr.aria-checked]': 'checked()',
    '[class]': 'hostClass()',
  },
})
export class DropdownMenuRadioItem {
  readonly checked = input<boolean>(false);
  readonly class = input<string>();
  protected readonly hostClass = computed(() =>
    cn(
      "relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      this.class(),
    ),
  );
}

@Component({
  selector: 'gr-dropdown-menu-label',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'dropdown-menu-label',
    '[attr.data-inset]': 'inset() ? "" : null',
    '[class]': 'hostClass()',
  },
})
export class DropdownMenuLabel {
  readonly inset = input<boolean>(false);
  readonly class = input<string>();
  protected readonly hostClass = computed(() =>
    cn('px-2 py-1.5 text-sm font-medium data-[inset]:pl-8', this.class()),
  );
}

@Component({
  selector: 'gr-dropdown-menu-separator',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ``,
  host: {
    'data-slot': 'dropdown-menu-separator',
    role: 'separator',
    '[class]': 'hostClass()',
  },
})
export class DropdownMenuSeparator {
  readonly class = input<string>();
  protected readonly hostClass = computed(() =>
    cn('-mx-1 my-1 h-px bg-border', this.class()),
  );
}

@Component({
  selector: 'gr-dropdown-menu-shortcut',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'dropdown-menu-shortcut',
    '[class]': 'hostClass()',
  },
})
export class DropdownMenuShortcut {
  readonly class = input<string>();
  protected readonly hostClass = computed(() =>
    cn('ml-auto text-xs tracking-widest text-muted-foreground', this.class()),
  );
}

@Component({
  selector: 'gr-dropdown-menu-sub',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: { 'data-slot': 'dropdown-menu-sub', class: 'contents' },
})
export class DropdownMenuSub {}

@Component({
  selector: 'gr-dropdown-menu-sub-trigger',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-content />
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      class="ml-auto size-4"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  `,
  host: {
    'data-slot': 'dropdown-menu-sub-trigger',
    '[attr.data-inset]': 'inset() ? "" : null',
    '[class]': 'hostClass()',
  },
})
export class DropdownMenuSubTrigger {
  readonly inset = input<boolean>(false);
  readonly class = input<string>();
  protected readonly hostClass = computed(() =>
    cn(
      "flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground data-[inset]:pl-8 data-[state=open]:bg-accent data-[state=open]:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
      this.class(),
    ),
  );
}

@Component({
  selector: 'gr-dropdown-menu-sub-content',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'dropdown-menu-sub-content',
    '[class]': 'hostClass()',
  },
})
export class DropdownMenuSubContent {
  readonly class = input<string>();
  protected readonly hostClass = computed(() =>
    cn(
      'z-50 min-w-32 origin-(--radix-dropdown-menu-content-transform-origin) overflow-hidden rounded-md border bg-popover-surface p-1 text-popover-foreground shadow-lg data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
      this.class(),
    ),
  );
}
