import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { cn } from '@gremorie/ng-core';
import { connect, machine, switchInputExtras } from '@gremorie/headless/switch';

import { injectMachine, ZagSpread } from './zag';

let nextId = 0;

/**
 * Switch on the shared zag machine (spike). Same contract and classes as
 * `gr-switch`; behaviour comes from `@gremorie/headless/switch` through the
 * signals bridge instead of the brain switch.
 */
@Component({
  selector: 'gr-switch-zag',
  standalone: true,
  imports: [ZagSpread],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SwitchZag),
      multi: true,
    },
  ],
  template: `
    <label
      data-slot="switch"
      [attr.data-size]="size()"
      [class]="rootClass()"
      [zagSpread]="api().getRootProps()"
    >
      <input [zagSpread]="inputProps()" />
      <span
        data-slot="switch-control"
        [class]="controlClass"
        [zagSpread]="api().getControlProps()"
      >
        <span
          data-slot="switch-thumb"
          [class]="thumbClass"
          [zagSpread]="api().getThumbProps()"
        ></span>
      </span>
    </label>
  `,
  host: { '[attr.id]': 'null', class: 'contents' },
})
export class SwitchZag implements ControlValueAccessor {
  readonly checked = model<boolean>(false);
  readonly size = input<'sm' | 'default'>('default');
  readonly disabled = input<boolean>(false);
  readonly id = input<string>('');
  readonly name = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly class = input<string>('');

  private readonly formDisabled = signal(false);
  private onChange: (value: boolean) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  private readonly machineId = `gr-switch-zag-${nextId++}`;

  protected readonly api = injectMachine(
    machine,
    () => ({
      id: this.machineId,
      ids: this.id() ? { hiddenInput: this.id() } : undefined,
      checked: this.checked(),
      disabled: this.disabled() || this.formDisabled(),
      name: this.name() || undefined,
      onCheckedChange: ({ checked }: { checked: boolean }) => {
        this.checked.set(checked);
        this.onChange(checked);
        this.onTouched();
      },
    }),
    connect,
  );

  protected readonly inputProps = computed(() => ({
    ...this.api().getHiddenInputProps(),
    ...switchInputExtras,
    'aria-checked': this.api().checked,
    'aria-label': this.ariaLabel() || undefined,
    // zag points at its own label part, which this anatomy does not render;
    // the name comes from a <label for> or aria-label, as with gr-switch.
    'aria-labelledby': undefined,
  }));

  protected readonly rootClass = computed(() =>
    cn(
      'group/switch inline-flex shrink-0 cursor-pointer data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
      this.class(),
    ),
  );

  protected readonly controlClass =
    'inline-flex shrink-0 items-center rounded-full border-2 border-transparent transition-all group-data-[focus-visible]/switch:border-ring group-data-[focus-visible]/switch:ring-3 group-data-[focus-visible]/switch:ring-ring/50 group-data-[size=default]/switch:h-5 group-data-[size=default]/switch:w-11 group-data-[size=sm]/switch:h-4 group-data-[size=sm]/switch:w-7 data-[state=checked]:bg-switch-checked data-[state=unchecked]:bg-input';

  protected readonly thumbClass =
    'pointer-events-none block rounded-full bg-white shadow-sm ring-0 transition-transform group-data-[size=default]/switch:size-4 group-data-[size=sm]/switch:size-3 data-[state=unchecked]:translate-x-0 group-data-[size=default]/switch:data-[state=checked]:translate-x-6 group-data-[size=sm]/switch:data-[state=checked]:translate-x-3';

  writeValue(value: boolean): void {
    this.checked.set(!!value);
  }
  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }
}
