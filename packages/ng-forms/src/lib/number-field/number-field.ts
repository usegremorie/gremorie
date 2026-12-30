import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  type OnDestroy,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { type ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  clampValue,
  keyToAction,
  parseNumber,
  stepValue,
} from '@gremorie/headless/number-field';
import { cn } from '@gremorie/ng-core';

import { InputGroup } from '../input-group/input-group';

/** Delay before a held step button starts repeating, then the repeat rate. */
const HOLD_DELAY = 400;
const HOLD_RATE = 60;

/**
 * NumberField - a number input with step buttons, following the WAI-ARIA
 * spinbutton pattern. Mirrors React `NumberField` from `@gremorie/rx-forms`.
 * The field is a text input (`inputmode="decimal"`), so there is no native
 * browser spinner; typed text (`,` or `.`) is committed on Enter or blur,
 * rounded to the step and kept inside `min`/`max`. Arrow keys step,
 * PageUp/PageDown and Shift+Arrow take the large step, Home/End go to the
 * limits. The buttons stay out of the tab order and repeat while held.
 *
 * Value: `[(value)]` (`number | null`), or `formControl` / `ngModel`.
 *
 * @example
 * ```html
 * <gr-number-field aria-label="Quantity" [min]="0" [max]="99" [(value)]="qty" />
 * ```
 */
@Component({
  selector: 'gr-number-field',
  standalone: true,
  imports: [InputGroup],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NumberField),
      multi: true,
    },
  ],
  // The name and id belong to the inner input, not the host.
  host: { class: 'contents', '[attr.aria-label]': 'null', '[attr.id]': 'null' },
  template: `
    <gr-input-group
      data-slot="number-field"
      [attr.data-disabled]="isDisabled() ? 'true' : null"
      [class]="frameClass()"
    >
      <input
        data-slot="input-group-control"
        type="text"
        inputmode="decimal"
        role="spinbutton"
        autocomplete="off"
        [class]="inputClass"
        [attr.id]="id() || null"
        [attr.name]="name() || null"
        [attr.placeholder]="placeholder() || null"
        [attr.aria-label]="ariaLabel() || null"
        [attr.aria-valuenow]="value() ?? null"
        [attr.aria-valuemin]="min() ?? null"
        [attr.aria-valuemax]="max() ?? null"
        [disabled]="isDisabled()"
        [value]="shownText()"
        (input)="draft.set($any($event.target).value)"
        (keydown)="onKeyDown($event)"
        (blur)="onBlur()"
      />
      <div
        data-slot="number-field-steppers"
        class="flex h-full flex-col self-stretch border-l border-input"
      >
        <button
          type="button"
          tabindex="-1"
          aria-label="Increase"
          [class]="stepButtonClass()"
          [disabled]="isDisabled() || atMax()"
          (pointerdown)="startHold($event, 1)"
          (pointerup)="stopHold()"
          (pointerleave)="stopHold()"
          (pointercancel)="stopHold()"
        >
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
            <path d="m18 15-6-6-6 6" />
          </svg>
        </button>
        <button
          type="button"
          tabindex="-1"
          aria-label="Decrease"
          [class]="stepButtonClass()"
          [disabled]="isDisabled() || atMin()"
          (pointerdown)="startHold($event, -1)"
          (pointerup)="stopHold()"
          (pointerleave)="stopHold()"
          (pointercancel)="stopHold()"
        >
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
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>
    </gr-input-group>
  `,
})
export class NumberField implements ControlValueAccessor, OnDestroy {
  /** The value; `null` is an empty field. Two-way: `[(value)]`. Mirrors React `value` / `onValueChange`. */
  readonly value = model<number | null>(null);
  readonly min = input<number | undefined>(undefined);
  readonly max = input<number | undefined>(undefined);
  /** Step of the arrows and buttons; also the rounding precision. Mirrors React `step`. */
  readonly step = input<number>(1);
  /** Step of PageUp/PageDown and Shift+Arrow, in steps. Mirrors React `largeStep`. */
  readonly largeStep = input<number>(10);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly placeholder = input<string>('');
  readonly name = input<string>('');
  readonly id = input<string>('');
  /** Accessible name, set on the inner input. */
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  /** Extra classes merged onto the frame. Mirrors React `className`. */
  readonly class = input<string>('');

  /** Typed text while editing; null shows the value. */
  protected readonly draft = signal<string | null>(null);
  private readonly disabledByForm = signal(false);
  protected readonly isDisabled = computed(
    () => this.disabled() || this.disabledByForm(),
  );

  protected readonly shownText = computed(() => {
    const d = this.draft();
    if (d !== null) return d;
    const v = this.value();
    return v === null ? '' : String(v);
  });

  private readonly current = computed<number | null>(() => {
    const d = this.draft();
    if (d === null) return this.value();
    const parsed = parseNumber(d);
    return parsed.ok ? parsed.value : this.value();
  });

  protected readonly atMin = computed(() => {
    const v = this.current();
    const min = this.min();
    return min !== undefined && v !== null && v <= min;
  });
  protected readonly atMax = computed(() => {
    const v = this.current();
    const max = this.max();
    return max !== undefined && v !== null && v >= max;
  });

  protected readonly frameClass = computed(() =>
    cn('overflow-hidden', this.class()),
  );

  // Same classes as React `InputGroupInput` (Input base + group overrides).
  protected readonly inputClass = cn(
    'h-(--control-height) w-full min-w-0 rounded-sm border border-transparent bg-field px-3 py-1 text-base transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
    'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
    'aria-invalid:border-destructive aria-invalid:ring-destructive/20',
    'flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 disabled:opacity-100',
  );

  protected readonly stepButtonClass = computed(() =>
    cn(
      'flex h-1/2 w-6 items-center justify-center text-muted-foreground transition-colors outline-none',
      'hover:bg-accent hover:text-accent-foreground',
      'disabled:pointer-events-none disabled:opacity-50 [&>svg]:size-3',
      // A disabled field already fades as a whole.
      this.isDisabled() && 'disabled:opacity-100',
    ),
  );

  private onChange: (value: number | null) => void = () => undefined;
  private onTouched: () => void = () => undefined;
  private timer: ReturnType<typeof setTimeout> | null = null;

  private bounds() {
    return { min: this.min(), max: this.max(), step: this.step() };
  }

  private commit(next: number | null): void {
    this.draft.set(null);
    if (next === this.value()) return;
    this.value.set(next);
    this.onChange(next);
  }

  private commitDraft(): void {
    const d = this.draft();
    if (d === null) return;
    const parsed = parseNumber(d);
    if (!parsed.ok) return this.draft.set(null);
    this.commit(
      parsed.value === null ? null : clampValue(parsed.value, this.bounds()),
    );
  }

  private stepBy(direction: 1 | -1, multiplier = 1): void {
    this.commit(
      stepValue(this.current(), direction, { ...this.bounds(), multiplier }),
    );
  }

  protected onKeyDown(e: KeyboardEvent): void {
    const action = keyToAction(e.key, e.shiftKey);
    if (!action) return;
    if (action.type === 'commit') return this.commitDraft();
    const min = this.min();
    const max = this.max();
    if (action.type === 'min' && min === undefined) return;
    if (action.type === 'max' && max === undefined) return;
    e.preventDefault();
    if (action.type === 'min') return this.commit(min ?? null);
    if (action.type === 'max') return this.commit(max ?? null);
    this.stepBy(action.direction, action.large ? this.largeStep() : 1);
  }

  protected onBlur(): void {
    this.commitDraft();
    this.onTouched();
  }

  protected startHold(e: Event, direction: 1 | -1): void {
    e.preventDefault();
    this.stepBy(direction);
    const repeat = () => {
      this.stepBy(direction);
      this.timer = setTimeout(repeat, HOLD_RATE);
    };
    this.timer = setTimeout(repeat, HOLD_DELAY);
  }

  protected stopHold(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }

  ngOnDestroy(): void {
    this.stopHold();
  }

  writeValue(value: number | null): void {
    this.draft.set(null);
    this.value.set(value ?? null);
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabledByForm.set(disabled);
  }
}
