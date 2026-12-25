import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  Renderer2,
  ViewEncapsulation,
} from '@angular/core';
import { cva } from 'class-variance-authority';
import { cn } from '@gremorie/ng-core';

/**
 * Fab - the floating action button: the one main action of a phone screen, in
 * the bottom corner, within thumb reach. Mirrors React `Fab` from
 * `@gremorie/rx-forms`.
 *
 * `fixed` (default) docks it to the viewport corner, clear of the safe areas.
 * `static` leaves placement to the parent, e.g. the action of a `gr-tab-bar`.
 * To show a fixed one inside a frame, pass `class="absolute"` on a positioned
 * parent.
 *
 * Busy and disabled still take the tap: it must not fall through to the
 * content under the button.
 *
 * Divergence vs. React: it is an attribute on a native `<button>` or `<a>`, so
 * there is no `asChild`, and the icon is projected content instead of an
 * `icon` prop. As a menu trigger, put `grPopoverTrigger` on the same button,
 * inside `<gr-dropdown-menu align="end">`.
 *
 * @example
 * ```html
 * <button gr-fab label="New note"><svg …/></button>
 * <a gr-fab label="New note" routerLink="/new"><svg …/></a>
 * ```
 */

export type FabPosition = 'fixed' | 'static';

export const fabVariants = cva(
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

@Component({
  selector: 'button[gr-fab], a[gr-fab]',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (busy()) {
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        class="animate-spin"
      >
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
    }
    <span [class]="busy() ? 'hidden' : 'contents'" aria-hidden="true">
      <ng-content />
    </span>
  `,
  host: {
    'data-slot': 'fab',
    '[attr.data-position]': 'position()',
    '[attr.type]': 'isButton ? "button" : null',
    '[attr.aria-label]': 'label()',
    '[attr.aria-busy]': 'busy() ? "true" : null',
    '[attr.aria-disabled]': 'inert() ? "true" : null',
    '[attr.disabled]': 'isButton && disabled() ? "" : null',
    '[attr.tabindex]': '!isButton && disabled() ? "-1" : null',
    '[class]': 'hostClass()',
  },
})
export class Fab {
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly isButton = this.element.tagName === 'BUTTON';

  /** What the button does. Its accessible name, since only the icon shows. */
  readonly label = input.required<string>();
  /** Docked to the viewport corner, or placed by the parent. */
  readonly position = input<FabPosition>('fixed');
  /** The action is running: shows a spinner, keeps focus and ignores presses. */
  readonly busy = input(false, { transform: booleanAttribute });
  /** Disables the button. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Extra classes merged onto the button. */
  readonly class = input<string>('');

  // A native disabled button is inert on its own; a link or a busy button
  // (which keeps focus) is not.
  protected readonly inert = computed(
    () => this.busy() || (this.disabled() && !this.isButton),
  );
  protected readonly hostClass = computed(() =>
    cn(fabVariants({ position: this.position() }), this.class()),
  );

  constructor() {
    // Capture phase, so a menu trigger or (click) on the same button is held
    // off too.
    const unlisten = inject(Renderer2).listen(
      this.element,
      'click',
      (event: Event) => {
        if (!this.inert()) return;
        event.preventDefault();
        event.stopImmediatePropagation();
      },
      { capture: true },
    );
    inject(DestroyRef).onDestroy(unlisten);
  }
}
