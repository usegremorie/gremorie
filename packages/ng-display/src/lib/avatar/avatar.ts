import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  Directive,
  effect,
  ElementRef,
  inject,
  Injectable,
  input,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  type AvatarGroupOverflow,
  overflowAriaLabel,
  resolveOverflow,
} from '@gremorie/headless/avatar-group';
import {
  type AvatarColor,
  type ResolvedAvatarColor,
  resolveAvatarColor,
} from '@gremorie/headless/avatar-color';
import { cn } from '@gremorie/ng-core';

export type { AvatarColor, AvatarGroupOverflow };

/*
 * Fallback colors, same map as the React edition. Each hue is a decorative
 * token pair (soft fill + solid text); the theme maps it in light and dark,
 * so there is no `dark:` here. Written out in full so Tailwind sees them.
 */
const FALLBACK_COLOR_CLASS: Record<ResolvedAvatarColor, string> = {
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

export type AvatarSize = 'default' | 'sm' | 'lg';

/**
 * Shares the image-load lifecycle between the root, image and fallback so the
 * fallback renders while the source loads and stays if the load errors or no
 * `src` is given — matching the Radix Avatar behavior the React edition relies
 * on (an Avatar never shows a broken image or empty circle).
 */
@Injectable()
export class AvatarService {
  /** 'idle' | 'loading' | 'loaded' | 'error' */
  readonly status = signal<'idle' | 'loading' | 'loaded' | 'error'>('idle');
  readonly showImage = computed(() => this.status() === 'loaded');
  readonly showFallback = computed(() => this.status() !== 'loaded');
}

/**
 * Avatar — user / entity portrait with image + fallback. Mirrors React
 * `Avatar` from `@gremorie/rx-display`, which wraps `@radix-ui/react-avatar`.
 *
 * The image-load lifecycle is hand-rolled here (no spartan brain equivalent
 * exposes the `size` / badge / group anatomy) via `AvatarService`: while the
 * source loads the fallback renders; if the load errors or `src` is missing,
 * the fallback stays.
 *
 * Sizes are exposed as a `size` input (`sm | default | lg`) and propagated to
 * subcomponents via `data-size`. For an `xl` avatar pass `size-12`+ via class.
 *
 * @example
 * ```html
 * <gr-avatar size="lg">
 *   <gr-avatar-image src="/me.png" alt="Me" />
 *   <gr-avatar-fallback>CN</gr-avatar-fallback>
 * </gr-avatar>
 * ```
 */
@Component({
  selector: 'gr-avatar',
  standalone: true,
  providers: [AvatarService],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'avatar',
    '[attr.data-size]': 'size()',
    '[class]': 'mergedClass()',
  },
})
export class Avatar {
  /** Extra classes merged over the defaults via `cn`. Mirrors React `className`. */
  readonly class = input<string>();
  protected readonly mergedClass = computed(() =>
    cn(this.computedClass(), this.class()),
  );

  /** Avatar size. Mirrors React `size`. */
  readonly size = input<AvatarSize>('default');

  protected readonly computedClass = computed(() =>
    cn(
      'group/avatar relative flex size-8 shrink-0 overflow-hidden rounded-full select-none data-[size=lg]:size-10 data-[size=sm]:size-6',
    ),
  );
}

/**
 * AvatarImage — the portrait image. Mirrors React `AvatarImage`. Hidden until
 * the source loads; reports load/error to the shared `AvatarService`.
 */
@Component({
  selector: 'gr-avatar-image',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Same as the fallback: `class` is an input merged onto the <img>, and the
  // host is `contents` so the <img> is the avatar's flex item.
  host: { '[attr.class]': '"contents"' },
  template: `
    @if (src()) {
      <img
        data-slot="avatar-image"
        [src]="src()"
        [alt]="alt()"
        [class]="computedClass()"
        [style.display]="service.showImage() ? null : 'none'"
        (load)="service.status.set('loaded')"
        (error)="service.status.set('error')"
      />
    }
  `,
})
export class AvatarImage {
  protected readonly service = inject(AvatarService);

  /** Image source. Forwarded to the `<img>`. Mirrors React `src`. */
  readonly src = input<string>();
  /** Alt text. Mirrors React `alt`. */
  readonly alt = input<string>('');
  /** Extra classes merged over the defaults via `cn`. Mirrors React `className`. */
  readonly class = input<string>();

  protected readonly computedClass = computed(() =>
    cn('aspect-square size-full', this.class()),
  );

  constructor() {
    // Every source starts over, as in Radix: a new one shows the fallback
    // until it loads, and no source shows the fallback (never an empty
    // circle). The (load)/(error) handlers on the <img> then settle it.
    effect(() => {
      const hasSrc = !!this.src();
      untracked(() => this.service.status.set(hasSrc ? 'loading' : 'idle'));
    });
  }
}

/**
 * AvatarFallback — initials/icon shown while the image loads or on error.
 * Mirrors React `AvatarFallback`.
 */
@Component({
  selector: 'gr-avatar-fallback',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // `class` is an input merged onto the inner span, so the host drops it (a
  // passed fill would paint twice). The host is `contents`: the span is then
  // the flex item of the avatar and `size-full` fills the circle.
  host: { '[attr.class]': '"contents"' },
  template: `
    @if (service.showFallback()) {
      <span
        data-slot="avatar-fallback"
        [attr.data-color]="resolved()"
        [class]="computedClass()"
      >
        <ng-content />
      </span>
    }
  `,
})
export class AvatarFallback {
  protected readonly service = inject(AvatarService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * `auto` (default) picks a decorative hue from `seed`, so a person keeps
   * the same color everywhere. A hue fixes it; `neutral` is the gray
   * fallback. Mirrors React `color`.
   */
  readonly color = input<AvatarColor>('auto');
  /**
   * A stable id for the person, like the user id, so the color survives a
   * name change. Defaults to the text shown, which suits prototypes; initials
   * collide. Mirrors React `seed`.
   */
  readonly seed = input<string>();
  /** Extra classes merged over the defaults via `cn`. Mirrors React `className`. */
  readonly class = input<string>();

  /** The projected text (the content is not an input), kept current by a
   *  MutationObserver rather than a read after every render of the app. */
  private readonly text = signal('');

  protected readonly resolved = computed(() =>
    resolveAvatarColor(this.color(), this.seed() ?? this.text()),
  );

  protected readonly computedClass = computed(() =>
    cn(
      'flex size-full items-center justify-center rounded-full text-sm group-data-[size=sm]/avatar:text-xs',
      // In a group the next face covers the right edge (10px at the default
      // size, 6px at sm). The initials center in the part that stays
      // visible; at the default size they also drop to text-xs. lg fits.
      'in-data-[slot=avatar-group]:group-data-[size=default]/avatar:pe-1.5 in-data-[slot=avatar-group]:group-data-[size=default]/avatar:text-xs',
      'in-data-[slot=avatar-group]:group-data-[size=sm]/avatar:pe-1.5',
      FALLBACK_COLOR_CLASS[this.resolved()],
      this.class(),
    ),
  );

  constructor() {
    afterNextRender(() => {
      const el = this.host.nativeElement;
      const read = () => this.text.set(el.textContent?.trim() ?? '');
      read();
      const observer = new MutationObserver(read);
      observer.observe(el, {
        childList: true,
        characterData: true,
        subtree: true,
      });
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}

/**
 * AvatarBadge — small status dot anchored bottom-right. Mirrors React
 * `AvatarBadge`. Sizes track the parent Avatar via `group-data-[size=…]`.
 */
@Component({
  selector: 'gr-avatar-badge',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'avatar-badge',
    '[class]': 'mergedClass()',
  },
})
export class AvatarBadge {
  /** Extra classes merged over the defaults via `cn`. Mirrors React `className`. */
  readonly class = input<string>();
  protected readonly mergedClass = computed(() =>
    cn(this.computedClass(), this.class()),
  );

  protected readonly computedClass = computed(() =>
    cn(
      'absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-full bg-primary text-primary-foreground ring-2 ring-background select-none',
      'group-data-[size=sm]/avatar:size-2 group-data-[size=sm]/avatar:[&>svg]:hidden',
      'group-data-[size=default]/avatar:size-2.5 group-data-[size=default]/avatar:[&>svg]:size-2',
      'group-data-[size=lg]/avatar:size-3 group-data-[size=lg]/avatar:[&>svg]:size-2',
    ),
  );
}

/*
 * Group layout, identical to React `AvatarGroup`. Every member carries its own
 * `-me-2` and the group pays it back with `pe-2`: the overlap survives overlay
 * roots that render as `display: contents` (gr-hover-card, gr-popover), flips
 * with `dir="rtl"`, and adds no offset to the leading edge.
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

/**
 * AvatarGroup - an overlapping row of people. Mirrors React `AvatarGroup`.
 * Renders `role="group"`; give it an `aria-label` (e.g. "Speakers").
 * `animated` (default `true`) lifts the hovered, focused or open member.
 */
@Component({
  selector: 'gr-avatar-group',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'avatar-group',
    role: 'group',
    '[attr.data-animated]': "animated() ? 'true' : 'false'",
    '[class]': 'mergedClass()',
  },
})
export class AvatarGroup {
  /** Extra classes merged over the defaults via `cn`. Mirrors React `className`. */
  readonly class = input<string>();
  /** Lifts the hovered, focused or open member. Mirrors React `animated`. */
  readonly animated = input(true, { transform: booleanAttribute });
  protected readonly mergedClass = computed(() => cn(groupClass, this.class()));
}

/**
 * AvatarGroupItem - a member people can reach. Mirrors React
 * `AvatarGroupItem`. Applied to a native element: `<button gr-avatar-group-item>`
 * (hover card trigger, with `grHoverCardTriggerFor` from ng-overlays) or
 * `<a gr-avatar-group-item href>` (link; the React `href` prop). It is the only
 * focusable member, so it needs a name (`aria-label`). Wrap one `gr-avatar`.
 */
@Component({
  selector: 'button[gr-avatar-group-item], a[gr-avatar-group-item]',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'avatar-group-item',
    '[attr.type]': "isButton ? 'button' : null",
    '[class]': 'mergedClass()',
  },
})
export class AvatarGroupItem {
  /** Extra classes merged over the defaults via `cn`. Mirrors React `className`. */
  readonly class = input<string>();
  protected readonly isButton =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName ===
    'BUTTON';
  protected readonly mergedClass = computed(() =>
    cn(memberClass, this.class()),
  );
}

/** Inputs shared by the action and the count (the overflow rule). */
@Directive()
abstract class AvatarGroupOverflowBase {
  /** How many people are not shown. 0 or missing shows the icon. */
  readonly count = input<number>();
  /** `auto` (number, pill past 99), `cap` (`99+`) or `icon`. */
  readonly overflow = input<AvatarGroupOverflow>('auto');
  /** Highest number before `overflow="cap"` switches to `${cap}+`. */
  readonly cap = input<number>();
  /** BCP 47 locale for the compact number (+12K, +12 mil). */
  readonly locale = input<string>();
  protected readonly view = computed(() =>
    resolveOverflow(this.count(), this.overflow(), {
      cap: this.cap(),
      locale: this.locale(),
    }),
  );
}

/**
 * AvatarGroupAction - the trailing button. Mirrors React `AvatarGroupAction`.
 * Applied to a native `<button gr-avatar-group-action>`: shows the people left
 * out (`+8`, `+328` in a pill, `99+`, or the ellipsis) and opens what you
 * compose around it (`grPopoverTrigger`, `grHoverCardTriggerFor`). Projected
 * content replaces the default (e.g. an arrow icon). The default name is
 * English ("+5 more people"): pass `aria-label` to translate it.
 */
@Component({
  selector: 'button[gr-avatar-group-action]',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span [attr.data-shape]="shape()" [class]="chipClass">
      <ng-content>
        @if (view().kind === 'icon') {
          <!-- lucide ellipsis, inline: the Angular edition ships no icon package -->
          <svg
            #fallback
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="1" />
            <circle cx="19" cy="12" r="1" />
            <circle cx="5" cy="12" r="1" />
          </svg>
        } @else {
          <span #fallback class="truncate">{{ view().label }}</span>
        }
      </ng-content>
    </span>
  `,
  host: {
    'data-slot': 'avatar-group-action',
    type: 'button',
    '[attr.data-shape]': 'shape()',
    '[attr.aria-label]': 'label()',
    '[class]': 'mergedClass()',
  },
})
export class AvatarGroupAction extends AvatarGroupOverflowBase {
  /** Extra classes merged over the defaults via `cn`. Mirrors React `className`. */
  readonly class = input<string>();
  /** Accessible name. Defaults to "+N more people" (contains the visible text). */
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  /** Present only while the default content renders (nothing projected). */
  private readonly fallback = viewChild<ElementRef>('fallback');
  protected readonly chipClass = actionChipClass;
  protected readonly shape = computed(() =>
    this.fallback() ? this.view().shape : 'circle',
  );
  protected readonly label = computed(
    () => this.ariaLabel() ?? overflowAriaLabel(this.count(), this.view()),
  );
  protected readonly mergedClass = computed(() =>
    cn(actionClass, this.class()),
  );
}

/**
 * AvatarGroupCount - a static chip, not a button. Mirrors React
 * `AvatarGroupCount`. Use it when the whole group is one trigger (e.g. a
 * mobile button that opens a drawer), where nothing inside may be focusable.
 * With `count` it follows the same rule as `gr-avatar-group-action`; without
 * it, it renders its content.
 */
@Component({
  selector: 'gr-avatar-group-count',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (count() === undefined) {
      <ng-content />
    } @else if (view().kind === 'icon') {
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
        <circle cx="5" cy="12" r="1" />
      </svg>
    } @else {
      <span class="truncate">{{ view().label }}</span>
    }
  `,
  host: {
    'data-slot': 'avatar-group-count',
    '[attr.data-shape]': 'count() === undefined ? null : view().shape',
    '[class]': 'mergedClass()',
  },
})
export class AvatarGroupCount extends AvatarGroupOverflowBase {
  /** Extra classes merged over the defaults via `cn`. Mirrors React `className`. */
  readonly class = input<string>();
  protected readonly mergedClass = computed(() =>
    cn(
      'relative -me-2 shrink-0 ring-2 ring-background group-has-data-[size=sm]/avatar-group:-me-1',
      chipClass,
      this.class(),
    ),
  );
}
