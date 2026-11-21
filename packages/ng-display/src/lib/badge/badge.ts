import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { cn } from '@gremorie/ng-core';
import { cva, type VariantProps } from 'class-variance-authority';

/**
 * Badge variants — 8 variants mirroring React `Badge` from `@gremorie/rx-display`.
 *
 * Token-driven (`bg-primary`, `bg-secondary`, `border-border`) so theme
 * changes propagate automatically. `[a&]:hover:*` selectors apply hover
 * affordances only when Badge is rendered as an anchor — keeps the
 * default static surface non-interactive.
 */
export const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground [a&]:hover:bg-primary/90',
        secondary:
          'bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90',
        destructive:
          'bg-destructive text-white focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40 [a&]:hover:bg-destructive/90',
        warning: 'bg-warning text-warning-foreground [a&]:hover:bg-warning/90',
        success: 'bg-success text-success-foreground [a&]:hover:bg-success/90',
        outline:
          'border-border text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground',
        ghost: '[a&]:hover:bg-accent [a&]:hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 [a&]:hover:underline',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type BadgeVariant = NonNullable<
  VariantProps<typeof badgeVariants>['variant']
>;

/**
 * Badge — compact label for status, counts and tags. Mirrors React
 * `Badge` from `@gremorie/rx-display`.
 *
 * Gremorie treats Badge as a static label primitive — interactive
 * selection-style chips belong to `ToggleGroup`. The host element is a
 * `<span>`-equivalent block; use Angular's `routerLink` or wrap with an
 * `<a>` when the badge needs to be a link (the `[a&]:` selectors in the
 * variants light up hover affordances when wrapped in an anchor).
 *
 * @example
 * ```html
 * <gr-badge>Default</gr-badge>
 * <gr-badge variant="secondary">Secondary</gr-badge>
 * <gr-badge variant="destructive">Destructive</gr-badge>
 * <gr-badge variant="warning">Warning</gr-badge>
 * <gr-badge variant="success">Success</gr-badge>
 * <gr-badge variant="outline">Outline</gr-badge>
 * <gr-badge variant="ghost">Ghost</gr-badge>
 * <gr-badge variant="link">Link</gr-badge>
 * ```
 */
@Component({
  selector: 'gr-badge',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'badge',
    '[attr.data-variant]': 'variant()',
    '[class]': 'mergedClass()',
  },
})
export class Badge {
  /** Extra classes merged over the defaults via `cn`. Mirrors React `className`. */
  readonly class = input<string>();
  protected readonly mergedClass = computed(() =>
    cn(this.computedClass(), this.class()),
  );

  readonly variant = input<BadgeVariant>('default');

  protected readonly computedClass = computed(() =>
    badgeVariants({ variant: this.variant() }),
  );
}
