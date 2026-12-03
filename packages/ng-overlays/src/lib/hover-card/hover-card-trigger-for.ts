import { Directive } from '@angular/core';
import { BrnHoverCardTrigger } from '@spartan-ng/brain/hover-card';

/**
 * HoverCardTriggerFor — makes any element the hover card trigger, without the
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
  host: { 'data-slot': 'hover-card-trigger' },
})
export class HoverCardTriggerFor {}
