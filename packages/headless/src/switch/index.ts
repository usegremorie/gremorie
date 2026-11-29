/**
 * Switch behaviour shared by both editions (spike).
 *
 * The state machine and the DOM contract (`connect`) come from zag. Each
 * edition only adapts it: React through `@zag-js/react`, Angular through the
 * signals bridge in ng-forms. `switchProps` adds what zag leaves out so the
 * control announces itself as a switch, not a checkbox.
 */
import * as zagSwitch from '@zag-js/switch';

export const machine = zagSwitch.machine;
export const connect = zagSwitch.connect;
export type SwitchApi = zagSwitch.Api;
export type SwitchMachineProps = zagSwitch.Props;
export type SwitchCheckedChangeDetails = zagSwitch.CheckedChangeDetails;

/** Extra props for the hidden input: zag renders a plain checkbox. */
export const switchInputExtras = { role: 'switch' } as const;
