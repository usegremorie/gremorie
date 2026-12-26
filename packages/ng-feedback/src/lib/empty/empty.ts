import { NgTemplateOutlet } from '@angular/common';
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
 * Empty - what a list, a table or a whole screen shows when there is nothing
 * in it yet: why it is empty and what to do next. Mirrors React `Empty` from
 * `@gremorie/rx-feedback`.
 *
 * Anatomy: `gr-empty` (centered column, fills the space it is given)
 * → `gr-empty-header` (media, title and description, close together)
 *   → `gr-empty-media` (optional: an icon, an avatar, an illustration)
 *   → `gr-empty-title` (a heading, h2 unless `as` says otherwise)
 *   → `gr-empty-description`
 * → `gr-empty-actions` (optional: one or two buttons, the main one first)
 * → `gr-empty-content` (optional: anything else, such as a search field).
 *
 * It has no frame of its own. Add `class="border"` for a dashed one.
 *
 * @example
 * ```html
 * <gr-empty>
 *   <gr-empty-header>
 *     <gr-empty-media variant="icon"><svg>…</svg></gr-empty-media>
 *     <gr-empty-title as="h3">No projects yet</gr-empty-title>
 *     <gr-empty-description>Create your first one.</gr-empty-description>
 *   </gr-empty-header>
 *   <gr-empty-actions>
 *     <ai-button>Create project</ai-button>
 *   </gr-empty-actions>
 * </gr-empty>
 * ```
 */
@Component({
  selector: 'gr-empty',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: { 'data-slot': 'empty', '[class]': 'hostClass()' },
})
export class Empty {
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn(
      'flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-lg border-dashed p-6 text-center text-balance md:p-12',
      this.class(),
    ),
  );
}

/** EmptyHeader - keeps the media, the title and the description together. */
@Component({
  selector: 'gr-empty-header',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: { 'data-slot': 'empty-header', '[class]': 'hostClass()' },
})
export class EmptyHeader {
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn('flex max-w-sm flex-col items-center gap-2 text-center', this.class()),
  );
}

export const emptyMediaVariants = cva(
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

/** EmptyMedia - an icon, an avatar or an illustration above the title. */
@Component({
  selector: 'gr-empty-media',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'empty-media',
    '[attr.data-variant]': 'variant()',
    '[class]': 'hostClass()',
  },
})
export class EmptyMedia {
  /** `icon` puts a glyph on a small tile; `default` leaves the media as it is. */
  readonly variant = input<EmptyMediaVariant>('default');
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn(emptyMediaVariants({ variant: this.variant() }), this.class()),
  );
}

export type EmptyTitleElement = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'div';

/** EmptyTitle - says what is missing, as a real heading. */
@Component({
  selector: 'gr-empty-title',
  standalone: true,
  imports: [NgTemplateOutlet],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #content><ng-content /></ng-template>
    @switch (tag()) {
      @case ('h1') {
        <h1 data-slot="empty-title" [class]="titleClass()">
          <ng-container [ngTemplateOutlet]="content" />
        </h1>
      }
      @case ('h2') {
        <h2 data-slot="empty-title" [class]="titleClass()">
          <ng-container [ngTemplateOutlet]="content" />
        </h2>
      }
      @case ('h3') {
        <h3 data-slot="empty-title" [class]="titleClass()">
          <ng-container [ngTemplateOutlet]="content" />
        </h3>
      }
      @case ('h4') {
        <h4 data-slot="empty-title" [class]="titleClass()">
          <ng-container [ngTemplateOutlet]="content" />
        </h4>
      }
      @case ('h5') {
        <h5 data-slot="empty-title" [class]="titleClass()">
          <ng-container [ngTemplateOutlet]="content" />
        </h5>
      }
      @case ('h6') {
        <h6 data-slot="empty-title" [class]="titleClass()">
          <ng-container [ngTemplateOutlet]="content" />
        </h6>
      }
      @default {
        <div data-slot="empty-title" [class]="titleClass()">
          <ng-container [ngTemplateOutlet]="content" />
        </div>
      }
    }
  `,
  host: { class: 'contents' },
})
export class EmptyTitle {
  /** The element to render. Pick the level that follows the heading above it. */
  readonly as = input<EmptyTitleElement>('h2');
  readonly class = input<string>('');
  // `as` is a keyword in templates, so the template reads this one.
  protected readonly tag = this.as;
  protected readonly titleClass = computed(() =>
    cn('text-lg font-medium tracking-tight', this.class()),
  );
}

/** EmptyDescription - one sentence on why it is empty or what to do. */
@Component({
  selector: 'gr-empty-description',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: { 'data-slot': 'empty-description', '[class]': 'hostClass()' },
})
export class EmptyDescription {
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn(
      'block text-sm/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
      this.class(),
    ),
  );
}

/** EmptyActions - one or two buttons, the main one first. */
@Component({
  selector: 'gr-empty-actions',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: { 'data-slot': 'empty-actions', '[class]': 'hostClass()' },
})
export class EmptyActions {
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn(
      'flex w-full max-w-sm min-w-0 flex-wrap items-center justify-center gap-2',
      this.class(),
    ),
  );
}

/** EmptyContent - anything else below, such as a search field. */
@Component({
  selector: 'gr-empty-content',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: { 'data-slot': 'empty-content', '[class]': 'hostClass()' },
})
export class EmptyContent {
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn(
      'flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm text-balance',
      this.class(),
    ),
  );
}
