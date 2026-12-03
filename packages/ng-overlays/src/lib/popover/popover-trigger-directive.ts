import { Directive } from '@angular/core';
import { BrnPopoverTrigger } from '@spartan-ng/brain/popover';

/**
 * PopoverTriggerDirective - makes the consumer's own `<button>` the popover
 * trigger, without `gr-popover-trigger` (which renders a button of its own, so
 * nesting a button there would put a button inside a button). Mirrors React
 * `<PopoverTrigger asChild>`.
 *
 * Opens the enclosing `gr-popover` on click and sets `aria-haspopup`,
 * `aria-expanded`, `aria-controls` and `data-state` on the button.
 *
 * @example
 * ```html
 * <gr-popover>
 *   <button gr-avatar-group-action grPopoverTrigger [count]="128"></button>
 *   <ng-template brnPopoverContent>
 *     <gr-popover-content>…</gr-popover-content>
 *   </ng-template>
 * </gr-popover>
 * ```
 */
@Directive({
  selector: 'button[grPopoverTrigger]',
  standalone: true,
  hostDirectives: [BrnPopoverTrigger],
  // No `data-slot` here: the host keeps its own (e.g. `avatar-group-action`).
})
export class PopoverTriggerDirective {}
