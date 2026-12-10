import { Directive, inject } from '@angular/core';
import {
  BrnHoverCardContentService,
  BrnHoverCardTrigger,
} from '@spartan-ng/brain/hover-card';

/**
 * HoverCardTriggerFor - makes any element the hover card trigger, without the
 * `gr-hover-card-trigger` wrapper. Mirrors React `<HoverCardTrigger asChild>`:
 * the consumer's own element (an avatar group item, a link, a button) opens
 * the card on hover and on keyboard focus.
 *
 * Bind the `<ng-template brnHoverCardContent>` ref to `grHoverCardTriggerFor`;
 * `align`, `sideOffset`, `showDelay` and `hideDelay` pass straight through.
 * Place it inside `gr-hover-card`.
 *
 * @example
 * ```html
 * <gr-hover-card>
 *   <button gr-avatar-group-item aria-label="Evan You" [grHoverCardTriggerFor]="card">…</button>
 *   <ng-template #card brnHoverCardContent>
 *     <gr-hover-card-content>…</gr-hover-card-content>
 *   </ng-template>
 * </gr-hover-card>
 * ```
 */
@Directive({
  selector: '[grHoverCardTriggerFor]',
  standalone: true,
  hostDirectives: [
    {
      directive: BrnHoverCardTrigger,
      inputs: [
        'brnHoverCardTriggerFor: grHoverCardTriggerFor',
        'align',
        'sideOffset',
        'showDelay',
        'hideDelay',
      ],
    },
  ],
  // `data-state` mirrors Radix, so styles keyed on `data-[state=open]` (e.g.
  // the avatar group lift) hold while the pointer is inside the card. No
  // `data-slot` here: the host keeps its own (e.g. `avatar-group-item`).
  host: { '[attr.data-state]': 'state()' },
})
export class HoverCardTriggerFor {
  protected readonly state = inject(BrnHoverCardContentService).state;
}
