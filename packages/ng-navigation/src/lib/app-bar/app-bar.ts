import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { cn } from '@gremorie/ng-core';

/**
 * AppBar - the top of a phone screen: where you are, the way back and the
 * screen's actions. Mirrors React `AppBar` from `@gremorie/rx-navigation`.
 *
 * Anatomy: `gr-app-bar` (a `<header>`, sticky to the top, safe-area aware)
 * → `a[gr-app-bar-back]` or `button[gr-app-bar-back]` (optional)
 * → `gr-app-bar-start` (optional: a logo, an avatar, a menu button)
 * → `gr-app-bar-title` (the screen's name, its h1)
 * → `gr-app-bar-actions` (optional: one to three actions).
 *
 * With `large`, the title starts big and shrinks once the content scrolls past
 * `collapseAt`; it grows back under `expandAt`. The gap between the two keeps
 * it from flickering around one point. The header always reserves its full
 * height and only the painted surface shrinks, so the content never moves.
 *
 * It follows whatever it is sticky in: the closest scrolling ancestor, or the
 * page.
 *
 * Divergence vs. React: there is no `asChild`; the back button is an attribute
 * on a native `<a>` or `<button>`.
 *
 * @example
 * ```html
 * <gr-app-bar large>
 *   <gr-app-bar-title>Notes</gr-app-bar-title>
 *   <gr-app-bar-actions>…</gr-app-bar-actions>
 * </gr-app-bar>
 * ```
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

@Component({
  selector: 'gr-app-bar',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      data-slot="app-bar"
      [attr.data-scrolled]="scrolled()"
      [attr.data-size]="large() && !collapsed() ? 'large' : 'default'"
      [class]="headerClass()"
    >
      <div
        data-slot="app-bar-surface"
        class="pointer-events-auto flex h-[calc(env(safe-area-inset-top)+(--spacing(14)))] items-center gap-2 border-b border-transparent bg-background-surface pt-[env(safe-area-inset-top)] pr-[max(env(safe-area-inset-right),--spacing(4))] pl-[max(env(safe-area-inset-left),--spacing(4))] transition-[height,border-color] duration-(--duration-normal) ease-standard group-data-[scrolled=true]/app-bar:border-border group-data-[size=large]/app-bar:h-[calc(env(safe-area-inset-top)+(--spacing(17)))] motion-reduce:transition-none"
      >
        <ng-content />
      </div>
    </header>
  `,
  host: { class: 'contents' },
})
export class AppBar {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Start with a large title that shrinks as the content scrolls. */
  readonly large = input(false, { transform: booleanAttribute });
  /** Scroll offset, in pixels, past which the large title shrinks. */
  readonly collapseAt = input(24);
  /** Scroll offset, in pixels, under which it grows back. */
  readonly expandAt = input(8);
  /** Extra classes merged onto the header. */
  readonly class = input<string>('');

  protected readonly scrolled = signal(false);
  protected readonly collapsed = signal(false);

  protected readonly headerClass = computed(() =>
    cn(
      'group/app-bar pointer-events-none sticky top-0 z-40',
      this.large()
        ? 'h-[calc(env(safe-area-inset-top)+(--spacing(17)))]'
        : 'h-[calc(env(safe-area-inset-top)+(--spacing(14)))]',
      this.class(),
    ),
  );

  constructor() {
    // After render (never on the server): the scrolling ancestor is read from
    // the live layout.
    afterRenderEffect((onCleanup) => {
      const collapseAt = this.collapseAt();
      const expandAt = this.expandAt();
      const parent = scrollParent(this.host.nativeElement);
      const target = parent ?? window;
      const update = () => {
        const y = parent ? parent.scrollTop : window.scrollY;
        this.scrolled.set(y > 0);
        this.collapsed.update((was) => (was ? y > expandAt : y > collapseAt));
      };
      // The page may load already scrolled (back navigation, an anchor).
      update();
      target.addEventListener('scroll', update, { passive: true });
      onCleanup(() => target.removeEventListener('scroll', update));
    });
  }
}

/** AppBarStart - a logo, an avatar or a menu button before the title. */
@Component({
  selector: 'gr-app-bar-start',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: { 'data-slot': 'app-bar-start', '[class]': 'hostClass()' },
})
export class AppBarStart {
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn('flex shrink-0 items-center gap-1', this.class()),
  );
}

/** AppBarBack - back to the previous screen, on a native link or button. */
@Component({
  selector: 'a[gr-app-bar-back], button[gr-app-bar-back]',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      class="rtl:rotate-180"
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  `,
  host: {
    'data-slot': 'app-bar-back',
    '[attr.type]': 'isButton ? "button" : null',
    '[attr.aria-label]': 'label()',
    '[class]': 'hostClass()',
  },
})
export class AppBarBack {
  protected readonly isButton =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName ===
    'BUTTON';

  /** Accessible name; say where it goes when you can ("Back to Inbox"). */
  readonly label = input<string>('Back');
  readonly class = input<string>('');
  // Pulled out so the chevron, not its 44px target, sits on the margin.
  protected readonly hostClass = computed(() =>
    cn(
      '-ms-2.5 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors outline-none select-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-6 [&_svg]:shrink-0',
      this.class(),
    ),
  );
}

/** AppBarTitle - the screen's name. */
@Component({
  selector: 'gr-app-bar-title',
  standalone: true,
  imports: [NgTemplateOutlet],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #content><ng-content /></ng-template>
    @switch (tag()) {
      @case ('h1') {
        <h1 data-slot="app-bar-title" [class]="titleClass()">
          <ng-container [ngTemplateOutlet]="content" />
        </h1>
      }
      @case ('h2') {
        <h2 data-slot="app-bar-title" [class]="titleClass()">
          <ng-container [ngTemplateOutlet]="content" />
        </h2>
      }
      @case ('h3') {
        <h3 data-slot="app-bar-title" [class]="titleClass()">
          <ng-container [ngTemplateOutlet]="content" />
        </h3>
      }
      @default {
        <div data-slot="app-bar-title" [class]="titleClass()">
          <ng-container [ngTemplateOutlet]="content" />
        </div>
      }
    }
  `,
  host: { class: 'contents' },
})
export class AppBarTitle {
  /** The element to render. Keep one `h1` per page. */
  readonly as = input<'h1' | 'h2' | 'h3' | 'div'>('h1');
  readonly class = input<string>('');
  // `as` is a keyword in templates, so the template reads this one.
  protected readonly tag = this.as;
  protected readonly titleClass = computed(() =>
    cn(
      'min-w-0 flex-1 truncate text-lg/tight font-semibold tracking-tight transition-[font-size] duration-(--duration-normal) ease-standard group-data-[size=large]/app-bar:text-[length:--spacing(7)]/tight group-data-[size=large]/app-bar:group-has-data-[slot=app-bar-back]/app-bar:text-xl/tight motion-reduce:transition-none',
      this.class(),
    ),
  );
}

/** AppBarActions - the screen's actions, at the end of the bar. */
@Component({
  selector: 'gr-app-bar-actions',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: { 'data-slot': 'app-bar-actions', '[class]': 'hostClass()' },
})
export class AppBarActions {
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn('ms-auto flex shrink-0 items-center gap-1', this.class()),
  );
}
