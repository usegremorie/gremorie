import {
  afterRenderEffect,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  Injector,
  forwardRef,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
  ViewEncapsulation,
  effect,
  afterNextRender,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import {
  addSavedColor,
  applyAreaStep,
  areaColorFromPoint,
  areaStepFromKey,
  areaThumbPosition,
  CHANNEL_RANGE,
  channelGradient,
  channelRatio,
  channelToEnd,
  channelValueText,
  colorAtRatio,
  alphaField,
  channelFields,
  colorFromFields,
  discPosition,
  formatColor,
  fromHsv,
  HUE_GRADIENT,
  hsvAreaPosition,
  hsvFromAreaPoint,
  hsvFromDiscPoint,
  hueCss,
  hueFromRingPoint,
  paletteGrid,
  ringThumbPosition,
  stepHsvArea,
  toHsv,
  type Hsv,
  getChannelValue,
  paintArea,
  parseColor,
  removeSavedColor,
  sameColor,
  setChannelValue,
  stepChannel,
  stepFromKey,
  toCss,
  type ChannelLabels,
  type Color,
  type ColorChannel,
  type ColorFormat,
} from '@gremorie/headless/color-picker';
import { BrnPopover, BrnPopoverTrigger } from '@spartan-ng/brain/popover';
import {
  BrnTooltip,
  provideBrnTooltipDefaultOptions,
} from '@spartan-ng/brain/tooltip';
import { buttonVariants, cn } from '@gremorie/ng-core';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../select/select';

export type { ChannelLabels, Color, ColorChannel, ColorFormat, Hsv };

/**
 * ColorPicker - pick a colour on an area, a palette grid, a hue ring or a hue
 * disc, with channel sliders; type it in any CSS format, choose from swatches
 * and keep saved colours. Angular parity port of React `ColorPicker` from
 * `@gremorie/rx-forms`.
 *
 * The logic (colour model, keyboard, geometry) comes from `@gremorie/headless/color-picker`,
 * the same module the React edition uses, so both behave the same. Parts find
 * the root through DI; the popover is the spartan brain `BrnPopover`, carried
 * by the root as a host directive, so the panel goes in an
 * `<ng-template brnPopoverContent>` like any Gremorie popover. `inline`
 * renders the panel in place.
 *
 * ## React → Angular mapping
 *
 * - React `value` / `defaultValue` / `onValueChange` = the `value` two-way
 *   model (a CSS string). It also works with `formControl` / `ngModel`.
 * - React `onValueChangeEnd` = the `valueChangeEnd` output (same details).
 * - React `format`, `open`, `savedColors` (+ their `default*` / `on*Change`)
 *   = the `format`, `open`, `savedColors` two-way models.
 * - React `className` = the `class` input on each part.
 *
 * @example
 * ```html
 * <gr-color-picker [(value)]="brand">
 *   <button gr-color-picker-trigger></button>
 *   <ng-template brnPopoverContent>
 *     <gr-color-picker-content>
 *       <gr-color-picker-area />
 *       <gr-color-picker-channel-slider channel="hue" />
 *     </gr-color-picker-content>
 *   </ng-template>
 * </gr-color-picker>
 * ```
 */

const BLACK: Color = { l: 0, c: 0, h: 0, alpha: 1 };

/**
 * Coordinates the area, hue slider, ring and disc use. `hsv`: saturation and
 * brightness, the classic picker square. `oklch`: chroma and lightness, even
 * steps for the eye. The value is OKLCH either way.
 */
export type ColorPickerSpace = 'hsv' | 'oklch';

export interface ColorPickerValueChangeDetails {
  value: Color;
  valueAsString: string;
}

const DEFAULT_NAMES: Record<ColorChannel, string> = {
  lightness: 'Lightness',
  chroma: 'Chroma',
  hue: 'Hue',
  alpha: 'Alpha',
};

const directionOf = (el: Element | null): 'ltr' | 'rtl' =>
  el && getComputedStyle(el).direction === 'rtl' ? 'rtl' : 'ltr';

@Component({
  selector: 'gr-color-picker',
  standalone: true,
  hostDirectives: [{ directive: BrnPopover, inputs: ['align', 'sideOffset'] }],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ColorPicker),
      multi: true,
    },
  ],
  template: `
    <ng-content />
    @if (name()) {
      <input
        type="hidden"
        [attr.name]="name()"
        [value]="valueAsString()"
        [required]="required()"
        [disabled]="isDisabled()"
      />
    }
  `,
  host: {
    'data-slot': 'color-picker',
    '[attr.data-disabled]': 'isDisabled() ? "" : null',
    '[attr.data-readonly]': 'readOnly() ? "" : null',
    '[attr.data-invalid]': 'invalid() ? "" : null',
    '[attr.data-dragging]': 'dragging() ? "" : null',
    '[attr.data-space]': 'space()',
    '[class]': 'hostClass()',
  },
})
export class ColorPicker implements ControlValueAccessor {
  /**
   * The colour as CSS text, controlled: two-way `[(value)]`, or `[value]`
   * with `(valueChange)`. Leave it unbound and use `defaultValue` to let the
   * picker keep its own value. Also a form control.
   */
  readonly value = input<string | undefined>(undefined);
  /** Initial colour when `value` is not bound. */
  readonly defaultValue = input<string>('oklch(0 0 0)');
  /** Every change as CSS text, while dragging too. */
  readonly valueChange = output<string>();
  /** Format of the value text and of the field. Two-way. */
  readonly format = model<ColorFormat>('oklch');
  /** Popover open state. Two-way. */
  readonly open = model<boolean>(false);
  /** Saved colours, newest first. Two-way. */
  readonly savedColors = model<string[]>([]);
  /** Render the panel in place, without a popover. */
  readonly inline = input(false, { transform: booleanAttribute });
  /** Close the popover when a swatch is picked. */
  readonly closeOnSelect = input(false, { transform: booleanAttribute });
  /** Most saved colours kept; the oldest goes first. */
  readonly maxSavedColors = input(16, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readOnly = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Form field name: renders a hidden input with the value. */
  readonly name = input<string>('');
  /** Words for channel names in assistive text, to translate them. */
  readonly channelLabels = input<ChannelLabels>({});
  /** Coordinates of the area and hue parts. Defaults to `hsv`. */
  readonly space = input<ColorPickerSpace>('hsv');
  readonly class = input<string>('');
  /** Fires when a change is committed: drag released, key, swatch or field. */
  readonly valueChangeEnd = output<ColorPickerValueChangeDetails>();

  private readonly popover = inject(BrnPopover);
  private readonly formDisabled = signal(false);
  private readonly injector = inject(Injector);
  private lastEmitted: string | undefined;
  /** Value written by a form control, which is controlled like `value`. */
  private readonly formValue = signal<string | undefined>(undefined);
  private formBound = false;
  /** Bumped after each emit renders, to check a controlled value again. */
  private readonly revision = signal(0);
  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  /**
   * The exact colour being edited. A controlled value is the source of truth:
   * it is read back unless it is the one just emitted (so a hex round-trip
   * never snaps a drag); a parent that clamps or refuses a change, even by
   * keeping the same value, wins once it has rendered. Applying an outside
   * value forgets the last emit, so returning to it later is read again.
   */
  readonly color = linkedSignal<
    { text: string | undefined; revision: number },
    Color
  >({
    source: () => ({
      text: this.value() ?? this.formValue(),
      revision: this.revision(),
    }),
    computation: ({ text }, previous) => {
      const prev = previous?.value;
      if (text === undefined)
        return prev ?? parseColor(this.defaultValue()) ?? BLACK;
      if (prev && text === this.lastEmitted) return prev;
      this.lastEmitted = undefined;
      return parseColor(text, prev?.h ?? 0) ?? prev ?? BLACK;
    },
  });

  readonly dragging = signal(false);
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  readonly interactive = computed(() => !this.isDisabled() && !this.readOnly());
  readonly valueAsString = computed(() =>
    formatColor(this.color(), this.format()),
  );
  protected readonly hostClass = computed(() => cn('grid gap-2', this.class()));

  /** The last point an HSV part set, keyed by the colour it gave. */
  private readonly hsvStore = signal<{ hsv: Hsv; key: string } | null>(null);
  /**
   * The colour in HSV. Derived from the colour, except right after an HSV
   * part set it: then the exact point is kept, so black, white and greys keep
   * their hue and saturation.
   */
  readonly hsv = computed<Hsv>(() => {
    const color = this.color();
    const stored = this.hsvStore();
    return stored && stored.key === formatColor(color, 'oklch')
      ? { ...stored.hsv, alpha: color.alpha }
      : toHsv(color, stored?.hsv);
  });

  constructor() {
    // Mirror the open model onto the brain popover, and back.
    effect(() => {
      const open = this.open();
      untracked(() => {
        if (this.inline()) return;
        const state = this.popover.stateComputed();
        if (open && state !== 'open') this.popover.open();
        if (!open && state === 'open') this.popover.close();
      });
    });
    this.popover.stateChanged.subscribe((state) =>
      this.open.set(state === 'open'),
    );
  }

  private details(color: Color): ColorPickerValueChangeDetails {
    return { value: color, valueAsString: formatColor(color, this.format()) };
  }

  setColor(next: Color, end = false): void {
    if (!this.interactive()) return;
    const d = this.details(next);
    this.lastEmitted = d.valueAsString;
    this.color.set(next);
    if (this.formBound) this.formValue.set(d.valueAsString);
    this.valueChange.emit(d.valueAsString);
    this.onChange(d.valueAsString);
    if (end) this.commit();
    if (this.value() !== undefined) {
      afterNextRender(() => this.revision.update((n) => n + 1), {
        injector: this.injector,
      });
    }
  }

  /** Sets the colour from an HSV point, keeping the alpha. */
  setHsv(next: Hsv, end = false): void {
    if (!this.interactive()) return;
    const c = fromHsv({ ...next, alpha: this.color().alpha });
    this.hsvStore.set({ hsv: next, key: formatColor(c, 'oklch') });
    this.setColor(c, end);
  }

  /** Closes the popover. */
  close(): void {
    this.open.set(false);
  }

  commit(): void {
    this.valueChangeEnd.emit(this.details(this.color()));
    this.onTouched();
  }

  select(text: string): void {
    const parsed = parseColor(text, this.color().h);
    if (!parsed) return;
    this.setColor(parsed, true);
    if (this.closeOnSelect() && !this.inline()) this.open.set(false);
  }

  saveColor(): void {
    if (!this.interactive()) return;
    this.savedColors.set(
      addSavedColor(
        this.savedColors(),
        this.valueAsString(),
        this.maxSavedColors(),
      ),
    );
  }

  forgetColor(text: string): void {
    if (!this.interactive()) return;
    this.savedColors.set(removeSavedColor(this.savedColors(), text));
  }

  writeValue(value: string | null): void {
    if (value) this.formValue.set(value);
  }
  registerOnChange(fn: (value: string) => void): void {
    this.formBound = true;
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.formDisabled.set(disabled);
  }
}

/** Drag on an element: maps each point to a colour until release. */
function startDrag(
  root: ColorPicker,
  event: PointerEvent,
  onPoint: (event: PointerEvent, el: HTMLElement) => void,
): void {
  if (!root.interactive() || event.button !== 0) return;
  const el = event.currentTarget as HTMLElement;
  el.setPointerCapture?.(event.pointerId);
  root.dragging.set(true);
  onPoint(event, el);
  el.querySelector<HTMLElement>('[role="slider"]')?.focus({
    preventScroll: true,
  });
  event.preventDefault();
  const move = (e: Event) => onPoint(e as PointerEvent, el);
  const up = (e: Event) => {
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', up);
    el.releasePointerCapture?.((e as PointerEvent).pointerId);
    root.dragging.set(false);
    root.commit();
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
}

/** Thumb on the area, ring and disc: a white ring around the colour. */
const THUMB_CLASS =
  'absolute block size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-3 border-white shadow-md ring-ring/50 transition-[box-shadow] outline-hidden hover:ring-4 focus-visible:ring-4 motion-reduce:transition-none';
/** Thumb on a slider: a white disc with the colour as a dot in the middle. */
const SLIDER_THUMB_CLASS =
  'absolute block size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-5 border-white shadow-md ring-ring/50 transition-[box-shadow] outline-hidden hover:ring-4 focus-visible:ring-4 motion-reduce:transition-none';

const pct = (v: number) => `${Math.round(v * 100)}%`;

@Component({
  selector: 'label[gr-color-picker-label]',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'color-picker-label',
    '[class]': 'hostClass()',
  },
})
export class ColorPickerLabel {
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn(
      'flex items-center gap-2 text-sm leading-none font-medium select-none',
      this.class(),
    ),
  );
}

@Component({
  selector: 'gr-color-picker-control',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'color-picker-control',
    '[class]': 'hostClass()',
  },
})
export class ColorPickerControl {
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn('flex items-center gap-2', this.class()),
  );
}

@Component({
  selector: 'gr-color-picker-transparency-grid',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ``,
  host: {
    'aria-hidden': 'true',
    'data-slot': 'color-picker-transparency-grid',
    '[class]': 'hostClass()',
    style:
      'background-image: repeating-conic-gradient(var(--muted) 0 25%, var(--background) 0 50%); background-size: calc(var(--spacing) * 2) calc(var(--spacing) * 2)',
  },
})
export class ColorPickerTransparencyGrid {
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn('absolute inset-0', this.class()),
  );
}

@Component({
  selector: 'gr-color-picker-swatch',
  standalone: true,
  imports: [ColorPickerTransparencyGrid],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (shown().alpha < 1) {
      <gr-color-picker-transparency-grid />
    }
    <span
      class="absolute inset-0 rounded-[inherit] ring-1 ring-border ring-inset"
      [style.background]="css()"
    ></span>
  `,
  host: {
    'data-slot': 'color-picker-swatch',
    '[class]': 'hostClass()',
  },
})
export class ColorPickerSwatch {
  /** Colour to show: any CSS colour. */
  readonly value = input.required<string>();
  /** Show the colour's alpha over a checkerboard; off paints it opaque. */
  readonly respectAlpha = input(true, { transform: booleanAttribute });
  readonly class = input<string>('');
  protected readonly shown = computed(() => {
    const parsed = parseColor(this.value()) ?? BLACK;
    return this.respectAlpha() ? parsed : { ...parsed, alpha: 1 };
  });
  protected readonly css = computed(() => toCss(this.shown()));
  protected readonly hostClass = computed(() =>
    cn(
      'relative inline-block size-7 shrink-0 overflow-hidden rounded-full',
      this.class(),
    ),
  );
}

@Component({
  selector: 'button[gr-color-picker-trigger]',
  standalone: true,
  imports: [ColorPickerSwatch],
  hostDirectives: [BrnPopoverTrigger],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content
    ><gr-color-picker-swatch [value]="root.valueAsString()" class="size-5"
  /></ng-content>`,
  host: {
    type: 'button',
    'data-slot': 'color-picker-trigger',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-invalid]': 'root.invalid() || null',
    '[disabled]': 'root.isDisabled()',
    '[class]': 'hostClass()',
  },
})
export class ColorPickerTrigger {
  protected readonly root = inject(ColorPicker);
  readonly ariaLabel = input<string>('Pick a color', { alias: 'aria-label' });
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn(buttonVariants({ variant: 'outline', size: 'icon' }), this.class()),
  );
}

const CONTENT_CLASS = 'flex w-92 flex-col gap-4';

@Component({
  selector: 'gr-color-picker-content',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    'data-slot': 'color-picker-content',
    '[class]': 'hostClass()',
  },
})
export class ColorPickerContent {
  private readonly root = inject(ColorPicker);
  readonly class = input<string>('');
  // Same surface as the DS Popover, so the panel reads as one of the family.
  protected readonly hostClass = computed(() =>
    cn(
      !this.root.inline() &&
        'z-50 rounded-xl border bg-popover-surface p-4 text-popover-foreground shadow-md outline-hidden',
      CONTENT_CLASS,
      this.class(),
    ),
  );
}

@Component({
  selector: 'gr-color-picker-area-thumb',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ``,
  host: {
    role: 'slider',
    'aria-roledescription': '2D slider',
    'data-slot': 'color-picker-area-thumb',
    '[attr.tabindex]': 'root.isDisabled() ? -1 : 0',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-valuemin]': 'yRange().min',
    '[attr.aria-valuemax]': 'yRange().max',
    '[attr.aria-valuenow]': 'yNow()',
    '[attr.aria-valuetext]': 'valueText()',
    '[attr.aria-disabled]': 'root.isDisabled() || null',
    '[class]': 'hostClass()',
    '[style.left.%]': 'position().x * 100',
    '[style.top.%]': 'position().y * 100',
    '[style.background]': 'css()',
    '(keydown)': 'onKeydown($event)',
  },
})
export class ColorPickerAreaThumb {
  protected readonly root = inject(ColorPicker);
  private readonly area = inject(forwardRef(() => ColorPickerArea));
  readonly ariaLabel = input<string>('Color', { alias: 'aria-label' });
  readonly class = input<string>('');
  private readonly axes = computed<{
    xChannel: ColorChannel;
    yChannel: ColorChannel;
  }>(() => ({
    xChannel: this.area.x(),
    yChannel: this.area.y(),
  }));
  protected readonly position = computed(() =>
    this.area.hsvMode()
      ? hsvAreaPosition(this.root.hsv())
      : areaThumbPosition(this.root.color(), this.axes()),
  );
  // In HSV a percent of brightness; otherwise the numbers of the y channel,
  // and the text names both axes.
  protected readonly yRange = computed(() =>
    this.area.hsvMode()
      ? { min: 0, max: 100 }
      : CHANNEL_RANGE[this.axes().yChannel],
  );
  protected readonly yNow = computed(() =>
    this.area.hsvMode()
      ? Math.round(this.root.hsv().v * 100)
      : Number(
          getChannelValue(this.root.color(), this.axes().yChannel).toFixed(3),
        ),
  );
  protected readonly valueText = computed(() => {
    const labels = this.root.channelLabels();
    if (this.area.hsvMode()) {
      const hsv = this.root.hsv();
      return `${labels.saturation ?? 'Saturation'} ${pct(hsv.s)}, ${labels.brightness ?? 'Brightness'} ${pct(hsv.v)}`;
    }
    const { xChannel, yChannel } = this.axes();
    return `${channelValueText(this.root.color(), xChannel, labels)}, ${channelValueText(this.root.color(), yChannel, labels)}`;
  });
  protected readonly css = computed(() =>
    toCss({ ...this.root.color(), alpha: 1 }),
  );
  protected readonly hostClass = computed(() =>
    cn(THUMB_CLASS, 'size-6', this.class()),
  );

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.root.interactive()) return;
    const step = areaStepFromKey(event.key, event, {
      dir: directionOf(event.currentTarget as Element),
    });
    if (!step) return;
    event.preventDefault();
    if (this.area.hsvMode())
      this.root.setHsv(stepHsvArea(this.root.hsv(), step), true);
    else
      this.root.setColor(
        applyAreaStep(this.root.color(), step, this.axes()),
        true,
      );
  }
}

@Component({
  selector: 'gr-color-picker-area',
  standalone: true,
  imports: [ColorPickerAreaThumb],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (hsvMode()) {
      <div
        aria-hidden="true"
        data-slot="color-picker-area-background"
        class="absolute inset-0 rounded-[inherit] ring-1 ring-border ring-inset"
        [style.background]="hsvBackground()"
      ></div>
    } @else {
      <canvas
        #canvas
        width="96"
        height="64"
        aria-hidden="true"
        data-slot="color-picker-area-background"
        class="absolute inset-0 size-full rounded-[inherit] ring-1 ring-border ring-inset"
      ></canvas>
    }
    <ng-content><gr-color-picker-area-thumb /></ng-content>
  `,
  host: {
    'data-slot': 'color-picker-area',
    '[attr.data-space]': 'hsvMode() ? "hsv" : "oklch"',
    'data-vaul-no-drag': '',
    '[attr.data-disabled]': 'root.isDisabled() ? "" : null',
    '[class]': 'hostClass()',
    '(pointerdown)': 'onPointerDown($event)',
  },
})
export class ColorPickerArea {
  protected readonly root = inject(ColorPicker);
  /**
   * Channel on the horizontal axis. Setting either channel draws the OKLCH
   * area; by default the picker's `space` decides (`hsv`: saturation by
   * brightness, `oklch`: chroma by lightness).
   */
  readonly xChannel = input<ColorChannel | undefined>(undefined);
  /** Channel on the vertical axis (grows upwards). */
  readonly yChannel = input<ColorChannel | undefined>(undefined);
  readonly class = input<string>('');
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  /** Saturation by brightness, when the picker is in HSV and no axis is set. */
  readonly hsvMode = computed(
    () => this.root.space() === 'hsv' && !this.xChannel() && !this.yChannel(),
  );
  readonly x = computed<ColorChannel>(() => this.xChannel() ?? 'chroma');
  readonly y = computed<ColorChannel>(() => this.yChannel() ?? 'lightness');
  protected readonly hsvBackground = computed(
    () =>
      `linear-gradient(to top, black, transparent), linear-gradient(to right, white, ${hueCss(this.root.hsv().h)})`,
  );
  protected readonly hostClass = computed(() =>
    cn(
      'relative block h-48 w-full touch-none rounded-lg select-none data-disabled:opacity-50',
      this.class(),
    ),
  );
  // Only the channels off the axes change the picture.
  private readonly backdrop = computed(() =>
    formatColor(
      setChannelValue(
        setChannelValue({ ...this.root.color(), alpha: 1 }, this.x(), 0),
        this.y(),
        0,
      ),
      'oklch',
    ),
  );

  constructor() {
    afterRenderEffect(() => {
      if (this.hsvMode()) return;
      const el = this.canvas()?.nativeElement;
      if (!el) return;
      const text = this.backdrop();
      const xChannel = this.x();
      const yChannel = this.y();
      const ctx = el.getContext('2d');
      // Hue survives the round-trip through text even at chroma 0.
      const base = parseColor(
        text,
        untracked(() => this.root.color().h),
      );
      if (ctx && base) {
        paintArea(ctx, base, {
          xChannel,
          yChannel,
          width: el.width,
          height: el.height,
        });
      }
    });
  }

  protected onPointerDown(event: PointerEvent): void {
    startDrag(this.root, event, (e, el) => {
      const point = { x: e.clientX, y: e.clientY };
      const rect = el.getBoundingClientRect();
      if (this.hsvMode()) {
        this.root.setHsv(
          hsvFromAreaPoint(this.root.hsv(), point, rect, {
            dir: directionOf(el),
          }),
        );
        return;
      }
      this.root.setColor(
        areaColorFromPoint(this.root.color(), point, rect, {
          xChannel: this.x(),
          yChannel: this.y(),
          dir: directionOf(el),
        }),
      );
    });
  }
}

@Component({
  selector: 'gr-color-picker-channel-slider',
  standalone: true,
  imports: [ColorPickerTransparencyGrid],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="absolute inset-0 overflow-hidden rounded-[inherit]">
      @if (channel() === 'alpha') {
        <gr-color-picker-transparency-grid />
      }
      <div
        class="absolute inset-0 rounded-[inherit] ring-1 ring-border ring-inset"
        [style.background]="gradient()"
      ></div>
    </div>
    <div
      role="slider"
      data-slot="color-picker-channel-slider-thumb"
      [attr.tabindex]="root.isDisabled() ? -1 : 0"
      [attr.aria-label]="name()"
      [attr.aria-valuemin]="range().min"
      [attr.aria-valuemax]="range().max"
      [attr.aria-valuenow]="valueNow()"
      [attr.aria-valuetext]="valueText()"
      [attr.aria-orientation]="orientation()"
      [attr.aria-disabled]="root.isDisabled() || null"
      [class]="thumbClass()"
      [style.left.%]="vertical() ? null : ratio() * 100"
      [style.top.%]="vertical() ? (1 - ratio()) * 100 : null"
      [style.background]="thumbCss()"
      (keydown)="onKeydown($event)"
    ></div>
  `,
  host: {
    'data-slot': 'color-picker-channel-slider',
    'data-vaul-no-drag': '',
    '[attr.data-channel]': 'channel()',
    '[attr.data-orientation]': 'orientation()',
    '[attr.data-disabled]': 'root.isDisabled() ? "" : null',
    '[class]': 'hostClass()',
    '(pointerdown)': 'onPointerDown($event)',
  },
})
export class ColorPickerChannelSlider {
  protected readonly root = inject(ColorPicker);
  /** The channel this track edits. */
  readonly channel = input.required<ColorChannel>();
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  readonly class = input<string>('');

  protected readonly vertical = computed(
    () => this.orientation() === 'vertical',
  );
  protected readonly range = computed(() => CHANNEL_RANGE[this.channel()]);
  // In HSV space the hue track is the HSV hue, matching the area above it.
  protected readonly hsvHue = computed(
    () => this.channel() === 'hue' && this.root.space() === 'hsv',
  );
  protected readonly ratio = computed(() =>
    this.hsvHue()
      ? this.root.hsv().h / 360
      : channelRatio(this.root.color(), this.channel()),
  );
  protected readonly name = computed(
    () =>
      this.ariaLabel() ??
      this.root.channelLabels()[this.channel()] ??
      DEFAULT_NAMES[this.channel()],
  );
  protected readonly valueNow = computed(() =>
    this.hsvHue()
      ? Math.round(this.root.hsv().h)
      : Number(getChannelValue(this.root.color(), this.channel()).toFixed(3)),
  );
  protected readonly valueText = computed(() =>
    this.hsvHue()
      ? `${this.name()} ${Math.round(this.root.hsv().h)} ${this.root.channelLabels().degrees ?? 'degrees'}`
      : channelValueText(this.root.color(), this.channel(), {
          ...this.root.channelLabels(),
          [this.channel()]: this.name(),
        }),
  );
  protected readonly gradient = computed(() =>
    this.hsvHue()
      ? `linear-gradient(to ${this.vertical() ? 'top' : 'right'}, ${HUE_GRADIENT})`
      : channelGradient(this.root.color(), this.channel(), this.orientation()),
  );
  protected readonly thumbCss = computed(() =>
    toCss(
      this.channel() === 'alpha'
        ? this.root.color()
        : { ...this.root.color(), alpha: 1 },
    ),
  );
  protected readonly thumbClass = computed(() =>
    cn(SLIDER_THUMB_CLASS, this.vertical() ? 'left-1/2' : 'top-1/2'),
  );
  protected readonly hostClass = computed(() =>
    cn(
      'relative block shrink-0 touch-none rounded-full select-none data-disabled:opacity-50',
      this.vertical() ? 'h-48 w-2.5' : 'h-2.5 w-full',
      this.class(),
    ),
  );

  protected onPointerDown(event: PointerEvent): void {
    startDrag(this.root, event, (e, el) => {
      const rect = el.getBoundingClientRect();
      let r = this.vertical()
        ? 1 - (e.clientY - rect.top) / rect.height
        : (e.clientX - rect.left) / rect.width;
      if (!this.vertical() && directionOf(el) === 'rtl') r = 1 - r;
      if (this.hsvHue())
        this.root.setHsv({
          ...this.root.hsv(),
          h: Math.min(1, Math.max(0, r)) * 360,
        });
      else
        this.root.setColor(colorAtRatio(this.root.color(), this.channel(), r));
    });
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.root.interactive()) return;
    const step = stepFromKey(event.key, event, {
      dir: directionOf(event.currentTarget as Element),
      orientation: this.orientation(),
    });
    if (!step) return;
    event.preventDefault();
    if (this.hsvHue()) {
      const hsv = this.root.hsv();
      const h =
        step.kind === 'delta'
          ? Math.min(360, Math.max(0, hsv.h + step.steps))
          : step.kind === 'min'
            ? 0
            : 360;
      this.root.setHsv({ ...hsv, h }, true);
      return;
    }
    const color = this.root.color();
    this.root.setColor(
      step.kind === 'delta'
        ? stepChannel(color, this.channel(), step.steps)
        : channelToEnd(color, this.channel(), step.kind),
      true,
    );
  }
}

type InputChannel = ColorChannel | 'hex' | 'css';

const toField = (color: Color, channel: ColorChannel) => {
  const v = getChannelValue(color, channel);
  if (channel === 'lightness' || channel === 'alpha')
    return String(Math.round(v * 100));
  if (channel === 'hue') return String(Math.round(v));
  return String(Number(v.toFixed(3)));
};
const fromField = (color: Color, channel: ColorChannel, text: string) => {
  const n = Number(text.trim().replace('%', ''));
  if (text.trim() === '' || Number.isNaN(n)) return null;
  const v = channel === 'lightness' || channel === 'alpha' ? n / 100 : n;
  return setChannelValue(color, channel, v);
};

@Component({
  selector: 'input[gr-color-picker-channel-input]',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ``,
  host: {
    type: 'text',
    spellcheck: 'false',
    autocomplete: 'off',
    'data-slot': 'color-picker-channel-input',
    '[attr.data-channel]': 'channel()',
    '[attr.aria-label]': 'label()',
    '[attr.aria-invalid]': 'root.invalid() || null',
    '[attr.inputmode]': 'numeric() ? "decimal" : null',
    '[disabled]': 'root.isDisabled()',
    '[readOnly]': 'root.readOnly()',
    '[value]': 'draft() ?? shown()',
    '[class]': 'hostClass()',
    '(input)': 'draft.set($any($event.target).value)',
    '(focus)': '$any($event.target).select()',
    '(blur)': 'accept()',
    '(keydown)': 'onKeydown($event)',
  },
})
export class ColorPickerChannelInput {
  protected readonly root = inject(ColorPicker);
  /** `css` prints the current format, `hex` always hex, a channel its number. */
  readonly channel = input<InputChannel>('css');
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  readonly class = input<string>('');
  protected readonly draft = signal<string | null>(null);
  protected readonly numeric = computed(
    () => this.channel() !== 'css' && this.channel() !== 'hex',
  );
  protected readonly label = computed(
    () =>
      this.ariaLabel() ??
      (this.numeric()
        ? DEFAULT_NAMES[this.channel() as ColorChannel]
        : 'Color value'),
  );
  protected readonly shown = computed(() => {
    const color = this.root.color();
    const channel = this.channel();
    if (channel === 'css') return formatColor(color, this.root.format());
    if (channel === 'hex') return formatColor(color, 'hex');
    return toField(color, channel);
  });
  protected readonly hostClass = computed(() =>
    cn(
      'h-(--control-height) w-full min-w-0 rounded-sm border border-transparent bg-field px-3 py-1 font-mono text-sm tabular-nums transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
      'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
      'aria-invalid:border-destructive aria-invalid:ring-destructive/20',
      this.class(),
    ),
  );

  protected accept(): void {
    const draft = this.draft();
    if (draft === null) return;
    const color = this.root.color();
    const channel = this.channel();
    const next =
      channel === 'css' || channel === 'hex'
        ? parseColor(draft, color.h)
        : fromField(color, channel, draft);
    this.draft.set(null);
    if (next && formatColor(next, 'oklch') !== formatColor(color, 'oklch')) {
      this.root.setColor(next, true);
    }
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.accept();
    } else if (event.key === 'Escape' && this.draft() !== null) {
      event.stopPropagation();
      this.draft.set(null);
    }
  }
}

const FORMATS: ColorFormat[] = ['oklch', 'hex', 'rgb', 'hsl'];

let formatSelectId = 0;

/** The format of the value and of the channel fields, on the DS Select. */
@Component({
  selector: 'gr-color-picker-format-select',
  standalone: true,
  imports: [Select, SelectTrigger, SelectValue, SelectContent, SelectItem],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="sr-only" [attr.for]="id">{{ ariaLabel() }}</label>
    <gr-select
      [value]="root.format()"
      (valueChange)="root.format.set($any($event))"
      [disabled]="root.isDisabled()"
    >
      <gr-select-trigger [id]="id" [class]="triggerClass()">
        <gr-select-value />
      </gr-select-trigger>
      <gr-select-content>
        @for (f of formats; track f) {
          <gr-select-item [value]="f" class="uppercase">{{ f }}</gr-select-item>
        }
      </gr-select-content>
    </gr-select>
  `,
  host: {
    'data-slot': 'color-picker-format-select',
    class: 'inline-flex shrink-0',
  },
})
export class ColorPickerFormatSelect {
  protected readonly root = inject(ColorPicker);
  protected readonly formats = FORMATS;
  protected readonly id = `gr-color-picker-format-${formatSelectId++}`;
  readonly ariaLabel = input<string>('Color format', { alias: 'aria-label' });
  readonly class = input<string>('');
  protected readonly triggerClass = computed(() =>
    cn('w-26 font-medium uppercase', this.class()),
  );
}

@Component({
  selector: 'gr-color-picker-swatch-group',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content />`,
  host: {
    role: 'group',
    'data-slot': 'color-picker-swatch-group',
    '[class]': 'hostClass()',
  },
})
export class ColorPickerSwatchGroup {
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn('flex flex-wrap gap-2', this.class()),
  );
}

const SWATCH_TRIGGER_CLASS =
  'inline-flex shrink-0 rounded-full outline-offset-2 transition-[outline-color] focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-pressed:outline-2 aria-pressed:outline-foreground';

@Component({
  selector: 'button[gr-color-picker-swatch-trigger]',
  standalone: true,
  imports: [ColorPickerSwatch],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ng-content
    ><gr-color-picker-swatch [value]="value()"
  /></ng-content>`,
  host: {
    type: 'button',
    'data-slot': 'color-picker-swatch-trigger',
    '[attr.data-state]': 'selected() ? "checked" : "unchecked"',
    '[attr.aria-label]': 'ariaLabel() ?? value()',
    '[attr.title]': 'ariaLabel() ?? value()',
    '[attr.aria-pressed]': 'selected()',
    '[disabled]': 'root.isDisabled() || root.readOnly()',
    '[class]': 'hostClass()',
    '(click)': 'root.select(value())',
  },
})
export class ColorPickerSwatchTrigger {
  protected readonly root = inject(ColorPicker);
  /** The colour this swatch picks. */
  readonly value = input.required<string>();
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: 'aria-label',
  });
  readonly class = input<string>('');
  protected readonly selected = computed(() => {
    const parsed = parseColor(this.value());
    return !!parsed && sameColor(parsed, this.root.color());
  });
  protected readonly hostClass = computed(() =>
    cn(SWATCH_TRIGGER_CLASS, this.class()),
  );
}

@Component({
  selector: 'gr-color-picker-saved-colors',
  standalone: true,
  imports: [ColorPickerSwatchTrigger],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (color of root.savedColors(); track color) {
      <button
        gr-color-picker-swatch-trigger
        [value]="color"
        [aria-label]="color"
        aria-keyshortcuts="Delete"
        (keydown)="onKeydown($event, color)"
      ></button>
    }
    <ng-content />
  `,
  host: {
    role: 'group',
    'data-slot': 'color-picker-saved-colors',
    '[attr.aria-label]': 'ariaLabel()',
    '[class]': 'hostClass()',
  },
})
export class ColorPickerSavedColors {
  protected readonly root = inject(ColorPicker);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly ariaLabel = input<string>('Saved colors', { alias: 'aria-label' });
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn('flex flex-wrap gap-2', this.class()),
  );

  protected onKeydown(event: KeyboardEvent, color: string): void {
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    event.preventDefault();
    this.root.forgetColor(color);
    // Keep focus in the group after the swatch goes away.
    requestAnimationFrame(() =>
      this.host.nativeElement.querySelector<HTMLElement>('button')?.focus(),
    );
  }
}

@Component({
  selector: 'button[gr-color-picker-save-trigger]',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-content>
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
        <path d="M5 12h14" />
        <path d="M12 5v14" />
      </svg>
    </ng-content>
  `,
  host: {
    type: 'button',
    'data-slot': 'color-picker-save-trigger',
    '[attr.data-variant]': 'variant()',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.title]': 'ariaLabel()',
    '[disabled]': 'root.isDisabled() || root.readOnly()',
    '[class]': 'hostClass()',
    '(click)': 'root.saveColor()',
  },
})
export class ColorPickerSaveTrigger {
  protected readonly root = inject(ColorPicker);
  /** `swatch`: a dashed circle among the swatches. `icon`: a plain plus button. */
  readonly variant = input<'swatch' | 'icon'>('swatch');
  readonly ariaLabel = input<string>('Save color', { alias: 'aria-label' });
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn(
      this.variant() === 'icon'
        ? buttonVariants({ variant: 'ghost', size: 'icon' })
        : 'inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-dashed border-border text-muted-foreground transition-colors outline-offset-2 hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-3.5',
      this.class(),
    ),
  );
}

interface EyeDropperResult {
  sRGBHex: string;
}

@Component({
  selector: 'button[gr-color-picker-eye-dropper-trigger]',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-content>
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
        <path
          d="m12 9-8.414 8.414A2 2 0 0 0 3 18.828v1.344a2 2 0 0 1-.586 1.414A2 2 0 0 1 3.828 21h1.344a2 2 0 0 0 1.414-.586L15 12"
        />
        <path
          d="m18 9 .4.4a1 1 0 1 1-3 3l-3.8-3.8a1 1 0 1 1 3-3l.4.4 3.4-3.4a1 1 0 1 1 3 3z"
        />
        <path d="m2 22 .414-.414" />
      </svg>
    </ng-content>
  `,
  host: {
    type: 'button',
    'data-slot': 'color-picker-eye-dropper-trigger',
    '[hidden]': '!supported()',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.title]': 'ariaLabel()',
    '[disabled]': 'root.isDisabled() || root.readOnly()',
    '[class]': 'hostClass()',
    '(click)': 'pick()',
  },
})
export class ColorPickerEyeDropperTrigger {
  protected readonly root = inject(ColorPicker);
  /** Button look: bordered (default) or plain. */
  readonly variant = input<'outline' | 'ghost'>('outline');
  readonly ariaLabel = input<string>('Pick a color from the screen', {
    alias: 'aria-label',
  });
  readonly class = input<string>('');
  // Known only in the browser; checking after render keeps hydration stable.
  protected readonly supported = signal(false);
  protected readonly hostClass = computed(() =>
    cn(buttonVariants({ variant: this.variant(), size: 'icon' }), this.class()),
  );

  constructor() {
    afterNextRender(() => this.supported.set('EyeDropper' in window));
  }

  protected async pick(): Promise<void> {
    const Ctor = (
      window as unknown as {
        EyeDropper: new () => { open: () => Promise<EyeDropperResult> };
      }
    ).EyeDropper;
    try {
      const { sRGBHex } = await new Ctor().open();
      const color = this.root.color();
      const picked = parseColor(sRGBHex, color.h);
      if (picked) this.root.setColor({ ...picked, alpha: color.alpha }, true);
    } catch {
      // The user cancelled.
    }
  }
}

@Component({
  selector: 'gr-color-picker-value-text',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `{{ text() }}`,
  host: {
    'data-slot': 'color-picker-value-text',
    '[class]': 'hostClass()',
  },
})
export class ColorPickerValueText {
  private readonly root = inject(ColorPicker);
  /** Print in this format instead of the picker's. */
  readonly format = input<ColorFormat | undefined>(undefined);
  readonly class = input<string>('');
  protected readonly text = computed(() => {
    const format = this.format();
    return format
      ? formatColor(this.root.color(), format)
      : this.root.valueAsString();
  });
  protected readonly hostClass = computed(() =>
    cn('font-mono text-sm tabular-nums', this.class()),
  );
}

/** Hue wheel: angle is hue, 0 at the top, clockwise. Always HSV. */
@Component({
  selector: 'gr-color-picker-wheel',
  standalone: true,
  imports: [ColorPickerArea],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      aria-hidden="true"
      data-slot="color-picker-wheel-background"
      class="absolute inset-0 rounded-full"
      [style.background]="background()"
      [style.mask]="disc() ? null : ringMask"
    ></div>
    @if (disc()) {
      <!-- Brightness darkens the whole disc, as the area does. -->
      <div
        aria-hidden="true"
        class="absolute inset-0 rounded-full bg-black"
        [style.opacity]="1 - root.hsv().v"
      ></div>
    } @else {
      <div class="absolute inset-1/4">
        <ng-content
          ><gr-color-picker-area class="size-full rounded-md"
        /></ng-content>
      </div>
    }
    <div
      role="slider"
      data-slot="color-picker-wheel-thumb"
      [attr.tabindex]="root.isDisabled() ? -1 : 0"
      [attr.aria-label]="hueName()"
      [attr.aria-roledescription]="disc() ? '2D slider' : null"
      aria-valuemin="0"
      aria-valuemax="360"
      [attr.aria-valuenow]="hueNow()"
      [attr.aria-valuetext]="valueText()"
      [attr.aria-disabled]="root.isDisabled() || null"
      [class]="thumbClass"
      [style.left.%]="position().x * 100"
      [style.top.%]="position().y * 100"
      [style.background]="thumbCss()"
      (keydown)="onKeydown($event)"
    ></div>
  `,
  host: {
    'data-slot': 'color-picker-wheel',
    'data-vaul-no-drag': '',
    '[attr.data-variant]': 'variant()',
    '[attr.data-disabled]': 'root.isDisabled() ? "" : null',
    '[class]': 'hostClass()',
    '(pointerdown)': 'onPointerDown($event)',
  },
})
export class ColorPickerWheel {
  protected readonly root = inject(ColorPicker);
  /**
   * `ring`: a hue ring around a saturation and brightness square (the
   * projected content; an area by default). `disc`: hue by angle and
   * saturation by distance from the centre, at the current brightness.
   */
  readonly variant = input<'ring' | 'disc'>('ring');
  readonly class = input<string>('');
  protected readonly thumbClass = THUMB_CLASS;
  protected readonly ringMask =
    'radial-gradient(farthest-side, transparent calc(80% - 1px), black 80%)';
  protected readonly disc = computed(() => this.variant() === 'disc');
  protected readonly background = computed(() =>
    this.disc()
      ? `radial-gradient(closest-side, white, transparent), conic-gradient(${HUE_GRADIENT})`
      : `conic-gradient(${HUE_GRADIENT})`,
  );
  protected readonly position = computed(() =>
    this.disc()
      ? discPosition(this.root.hsv())
      : ringThumbPosition(this.root.hsv().h, 0.45),
  );
  protected readonly hueName = computed(
    () => this.root.channelLabels().hue ?? 'Hue',
  );
  protected readonly hueNow = computed(() => Math.round(this.root.hsv().h));
  protected readonly valueText = computed(() => {
    const labels = this.root.channelLabels();
    const hsv = this.root.hsv();
    const hue = `${this.hueName()} ${Math.round(hsv.h)} ${labels.degrees ?? 'degrees'}`;
    return this.disc()
      ? `${hue}, ${labels.saturation ?? 'Saturation'} ${pct(hsv.s)}`
      : hue;
  });
  protected readonly thumbCss = computed(() =>
    this.disc()
      ? toCss({ ...this.root.color(), alpha: 1 })
      : hueCss(this.root.hsv().h),
  );
  protected readonly hostClass = computed(() =>
    cn(
      'relative block aspect-square w-full touch-none rounded-full select-none data-disabled:opacity-50',
      this.class(),
    ),
  );

  protected onPointerDown(event: PointerEvent): void {
    // A press on the square inside the ring belongs to the square.
    if (
      !this.disc() &&
      (event.target as HTMLElement).closest('[data-slot="color-picker-area"]')
    )
      return;
    startDrag(this.root, event, (e, el) => {
      const point = { x: e.clientX, y: e.clientY };
      const rect = el.getBoundingClientRect();
      const hsv = this.root.hsv();
      if (this.disc()) this.root.setHsv(hsvFromDiscPoint(hsv, point, rect));
      else this.root.setHsv({ ...hsv, h: hueFromRingPoint(point, rect) });
    });
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (!this.root.interactive()) return;
    const hsv = this.root.hsv();
    const disc = this.disc();
    const one = event.shiftKey ? 10 : 1;
    const spin = (by: number) => (((hsv.h + by) % 360) + 360) % 360;
    const clampS = (v: number) =>
      Math.min(1, Math.max(0, Math.round(v * 100) / 100));
    let next: Hsv | null = null;
    if (event.key === 'ArrowRight') next = { ...hsv, h: spin(one) };
    else if (event.key === 'ArrowLeft') next = { ...hsv, h: spin(-one) };
    else if (disc && event.key === 'ArrowUp')
      next = { ...hsv, s: clampS(hsv.s + one / 100) };
    else if (disc && event.key === 'ArrowDown')
      next = { ...hsv, s: clampS(hsv.s - one / 100) };
    else if (!disc && event.key === 'ArrowUp') next = { ...hsv, h: spin(one) };
    else if (!disc && event.key === 'ArrowDown')
      next = { ...hsv, h: spin(-one) };
    else if (event.key === 'Home') next = { ...hsv, h: 0 };
    else if (event.key === 'End') next = { ...hsv, h: 359 };
    if (!next) return;
    event.preventDefault();
    this.root.setHsv(next, true);
  }
}

const DEFAULT_GRID = paletteGrid();

/** A palette grid: pick a cell with a click, or move with the arrow keys. */
@Component({
  selector: 'gr-color-picker-grid',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (row of colors(); track $index; let r = $index) {
      <div role="row" class="contents">
        @for (value of row; track $index; let c = $index) {
          <div role="gridcell" class="relative aspect-square">
            <button
              type="button"
              data-slot="color-picker-grid-cell"
              [attr.data-state]="isSelected(r, c) ? 'checked' : 'unchecked'"
              [attr.aria-label]="value"
              [attr.aria-pressed]="isSelected(r, c)"
              [tabIndex]="stop()[0] === r && stop()[1] === c ? 0 : -1"
              [disabled]="!root.interactive()"
              (click)="pick(r, c, value)"
              (keydown)="onKeydown($event, r, c)"
              class="absolute inset-0 outline-hidden focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring data-[state=checked]:z-10 data-[state=checked]:-m-0.5 data-[state=checked]:rounded-sm data-[state=checked]:border-3 data-[state=checked]:border-white data-[state=checked]:shadow-md"
              [style.background]="value"
            ></button>
          </div>
        }
      </div>
    }
  `,
  host: {
    role: 'grid',
    'data-slot': 'color-picker-grid',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-disabled]': 'root.isDisabled() || null',
    '[attr.data-disabled]': 'root.isDisabled() ? "" : null',
    '[class]': 'hostClass()',
    '[style.grid-template-columns]': 'templateColumns()',
  },
})
export class ColorPickerGrid {
  protected readonly root = inject(ColorPicker);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  /** Rows of colours. Defaults to a grey row and twelve hues, dark to light. */
  readonly colors = input<string[][]>(DEFAULT_GRID);
  readonly ariaLabel = input<string>('Palette', { alias: 'aria-label' });
  readonly class = input<string>('');
  private readonly selected = computed<[number, number] | null>(() => {
    const colors = this.colors();
    const color = { ...this.root.color(), alpha: 1 };
    for (let r = 0; r < colors.length; r++)
      for (let c = 0; c < colors[r].length; c++) {
        const parsed = parseColor(colors[r][c]);
        if (parsed && sameColor(parsed, color)) return [r, c];
      }
    return null;
  });
  private readonly focus = signal<[number, number]>([0, 0]);
  /** The roving tab stop: the selected cell, or the last one focused. */
  protected readonly stop = computed(() => this.selected() ?? this.focus());
  protected readonly templateColumns = computed(
    () =>
      `repeat(${Math.max(...this.colors().map((row) => row.length))}, minmax(0, 1fr))`,
  );
  protected readonly hostClass = computed(() =>
    cn(
      // The hairline sits on top, so a white or black cell keeps its edge.
      'relative grid w-full overflow-hidden rounded-lg after:pointer-events-none after:absolute after:inset-0 after:z-20 after:rounded-[inherit] after:ring-1 after:ring-border after:ring-inset data-disabled:opacity-50',
      this.class(),
    ),
  );

  protected isSelected(r: number, c: number): boolean {
    const s = this.selected();
    return !!s && s[0] === r && s[1] === c;
  }

  protected pick(r: number, c: number, value: string): void {
    this.focus.set([r, c]);
    this.root.select(value);
  }

  private move(r: number, c: number): void {
    const colors = this.colors();
    const row = Math.min(colors.length - 1, Math.max(0, r));
    const col = Math.min(colors[row].length - 1, Math.max(0, c));
    this.focus.set([row, col]);
    this.host.nativeElement
      .querySelectorAll('[role="row"]')
      [row]?.querySelectorAll<HTMLElement>('button')
      [col]?.focus();
  }

  protected onKeydown(event: KeyboardEvent, r: number, c: number): void {
    const dir =
      getComputedStyle(event.currentTarget as Element).direction === 'rtl'
        ? -1
        : 1;
    const to: Record<string, [number, number]> = {
      ArrowRight: [r, c + dir],
      ArrowLeft: [r, c - dir],
      ArrowDown: [r + 1, c],
      ArrowUp: [r - 1, c],
      Home: [r, 0],
      End: [r, this.colors()[r].length - 1],
    };
    const target = to[event.key];
    if (!target) return;
    event.preventDefault();
    this.move(...target);
  }
}

/**
 * One field per channel of the current format (R, G, B; H, S, L; L, C, H; or
 * the hex text), plus alpha in percent. Arrow keys step a number, ten with
 * Shift; Enter or leaving the field applies it.
 */
@Component({
  selector: 'gr-color-picker-channel-fields',
  standalone: true,
  imports: [BrnTooltip],
  providers: [
    // Arrowless, like the DS tooltip.
    provideBrnTooltipDefaultOptions({
      arrowClasses: () => 'hidden',
      svgClasses: 'hidden',
    }),
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (field of fields(); track field.key) {
      <ng-template #tip>
        <div
          data-slot="color-picker-channel-field-tooltip"
          [class]="tooltipClass"
          style="translate: 0 4px"
        >
          {{ field.label }}
        </div>
      </ng-template>
      <label
        data-slot="color-picker-channel-field"
        [attr.data-channel]="field.key"
        [class]="fieldClass(field.key)"
        [brnTooltip]="tip"
        position="top"
        [showDelay]="300"
        [hideDelay]="0"
      >
        <input
          type="text"
          spellcheck="false"
          autocomplete="off"
          [attr.inputmode]="field.key !== 'hex' ? 'decimal' : null"
          [attr.aria-label]="field.label"
          [disabled]="root.isDisabled()"
          [readOnly]="root.readOnly()"
          [value]="drafts()[field.key] ?? field.value"
          (input)="setDraft(field.key, $any($event.target).value)"
          (focus)="$any($event.target).select()"
          (blur)="apply(field.key, $any($event.target).value)"
          (keydown)="onKeydown($event, field.key)"
          [class]="
            field.key === 'hex'
              ? 'w-full min-w-0 bg-transparent text-center text-sm tabular-nums outline-none font-mono'
              : 'w-full min-w-0 bg-transparent text-center text-sm tabular-nums outline-none'
          "
        />
        @if (field.suffix) {
          <span aria-hidden="true" class="text-muted-foreground text-xs">{{
            field.suffix
          }}</span>
        }
      </label>
    }
  `,
  host: {
    'data-slot': 'color-picker-channel-fields',
    '[attr.data-format]': 'root.format()',
    '[attr.aria-invalid]': 'root.invalid() || null',
    '[class]': 'hostClass()',
  },
})
export class ColorPickerChannelFields {
  protected readonly root = inject(ColorPicker);
  /** The DS tooltip surface, naming each field on hover and focus. */
  protected readonly tooltipClass =
    'z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-sm border bg-popover-surface px-3 py-1.5 text-xs text-balance text-popover-foreground shadow-md fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95';
  /** Show the alpha field (percent). */
  readonly alpha = input(true, { transform: booleanAttribute });
  readonly class = input<string>('');
  protected readonly drafts = signal<Record<string, string>>({});
  protected readonly fields = computed(() => {
    const color = this.root.color();
    const labels = this.root.channelLabels();
    const fields = channelFields(color, this.root.format(), labels);
    if (this.alpha()) fields.push(alphaField(color, labels));
    return fields;
  });
  protected readonly hostClass = computed(() =>
    cn(
      'flex h-(--control-height) min-w-0 flex-1 divide-x divide-border overflow-hidden rounded-sm border border-border bg-field transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20',
      this.root.isDisabled() && 'pointer-events-none opacity-50',
      this.class(),
    ),
  );

  protected fieldClass(key: string): string {
    // Weights: hex 15, alpha 7, a channel 5.
    return cn(
      'flex min-w-0 items-center justify-center px-1',
      key === 'hex' ? 'flex-15' : key === 'alpha' ? 'flex-7' : 'flex-5',
    );
  }

  protected setDraft(key: string, text: string): void {
    this.drafts.update((d) => ({ ...d, [key]: text }));
  }

  private dropDraft(key: string): void {
    this.drafts.update((d) => {
      const rest = { ...d };
      delete rest[key];
      return rest;
    });
  }

  protected apply(key: string, text: string): void {
    this.dropDraft(key);
    const color = this.root.color();
    const next = colorFromFields(color, this.root.format(), key, text);
    if (next && formatColor(next, 'oklch') !== formatColor(color, 'oklch'))
      this.root.setColor(next, true);
  }

  protected onKeydown(event: KeyboardEvent, key: string): void {
    const input = event.currentTarget as HTMLInputElement;
    if (event.key === 'Enter') {
      event.preventDefault();
      this.apply(key, input.value);
    } else if (event.key === 'Escape') {
      event.stopPropagation();
      this.dropDraft(key);
    } else if (
      key !== 'hex' &&
      (event.key === 'ArrowUp' || event.key === 'ArrowDown')
    ) {
      event.preventDefault();
      const step = this.root.format() === 'oklch' && key === 'c' ? 0.01 : 1;
      const by =
        (event.key === 'ArrowUp' ? 1 : -1) * step * (event.shiftKey ? 10 : 1);
      const n = Number(input.value) + by;
      this.apply(key, String(Math.round(n * 1000) / 1000));
    }
  }
}

@Component({
  selector: 'button[gr-color-picker-close-trigger]',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-content>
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
        <path d="M18 6 6 18" />
        <path d="m6 6 12 12" />
      </svg>
    </ng-content>
  `,
  host: {
    type: 'button',
    'data-slot': 'color-picker-close-trigger',
    '[attr.aria-label]': 'ariaLabel()',
    '[class]': 'hostClass()',
    '(click)': 'root.close()',
  },
})
export class ColorPickerCloseTrigger {
  protected readonly root = inject(ColorPicker);
  readonly ariaLabel = input<string>('Close', { alias: 'aria-label' });
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn(buttonVariants({ variant: 'ghost', size: 'icon' }), this.class()),
  );
}

/** Every ColorPicker part, for one import. */
export const ColorPickerImports = [
  ColorPicker,
  ColorPickerLabel,
  ColorPickerControl,
  ColorPickerTrigger,
  ColorPickerContent,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerChannelSlider,
  ColorPickerChannelInput,
  ColorPickerFormatSelect,
  ColorPickerTransparencyGrid,
  ColorPickerSwatchGroup,
  ColorPickerSwatchTrigger,
  ColorPickerSwatch,
  ColorPickerSavedColors,
  ColorPickerSaveTrigger,
  ColorPickerEyeDropperTrigger,
  ColorPickerValueText,
  ColorPickerWheel,
  ColorPickerGrid,
  ColorPickerChannelFields,
  ColorPickerCloseTrigger,
] as const;
