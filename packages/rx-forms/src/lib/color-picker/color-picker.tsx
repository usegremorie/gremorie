'use client';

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
import { PipetteIcon, PlusIcon, XIcon } from 'lucide-react';
import {
  Popover as PopoverPrimitive,
  Tooltip as TooltipPrimitive,
} from 'radix-ui';
import * as React from 'react';

import { cn } from '@gremorie/rx-core';

import { buttonVariants } from '../button/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../select/select';

/**
 * ColorPicker - pick a colour on an area, a palette grid, a hue ring or a hue
 * disc, with channel sliders; type it in any CSS format, choose from swatches
 * and keep saved colours.
 *
 * A composed set of parts sharing one state. The logic (colour model, keyboard,
 * geometry) lives in `@gremorie/headless/color-picker` and is the same in the Angular edition.
 * Values are OKLCH while editing; `format` only changes how the value is
 * printed. Renders in a popover from `ColorPickerTrigger`, or in place with
 * `inline`.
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

export interface ColorPickerProps extends Omit<
  React.ComponentProps<'div'>,
  'defaultValue' | 'onChange'
> {
  /** Controlled value: any CSS colour. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Fires on every change, while dragging too. */
  onValueChange?: (details: ColorPickerValueChangeDetails) => void;
  /** Fires when a change is committed: drag released, key, swatch or field. */
  onValueChangeEnd?: (details: ColorPickerValueChangeDetails) => void;
  /** Format of `valueAsString` and of the text field (controlled). */
  format?: ColorFormat;
  defaultFormat?: ColorFormat;
  onFormatChange?: (format: ColorFormat) => void;
  /** Popover open state (controlled). */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Render the panel in place, without a popover. */
  inline?: boolean;
  /** Close the popover when a swatch is picked. */
  closeOnSelect?: boolean;
  /** Saved colours, newest first (controlled). */
  savedColors?: string[];
  defaultSavedColors?: string[];
  onSavedColorsChange?: (colors: string[]) => void;
  /** Most saved colours kept; the oldest goes first. */
  maxSavedColors?: number;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  /** Form field name: renders a hidden input with the value. */
  name?: string;
  /** Words for channel names in assistive text, to translate them. */
  channelLabels?: ChannelLabels;
  /** Coordinates of the area and hue parts. Defaults to `hsv`. */
  space?: ColorPickerSpace;
}

interface ColorPickerContextValue {
  color: Color;
  valueAsString: string;
  format: ColorFormat;
  setFormat: (format: ColorFormat) => void;
  setColor: (next: Color, end?: boolean) => void;
  commit: () => void;
  interactive: boolean;
  disabled: boolean;
  readOnly: boolean;
  inline: boolean;
  invalid: boolean;
  dragging: boolean;
  setDragging: (dragging: boolean) => void;
  savedColors: string[];
  saveColor: () => void;
  forgetColor: (value: string) => void;
  select: (value: string) => void;
  labels: ChannelLabels;
  labelId: string;
  space: ColorPickerSpace;
  /** The colour in HSV, keeping hue and saturation at black, white and grey. */
  hsv: Hsv;
  setHsv: (next: Hsv, end?: boolean) => void;
  /** Closes the popover. */
  close: () => void;
}

const ColorPickerContext = React.createContext<ColorPickerContextValue | null>(
  null,
);

function useColorPicker(): ColorPickerContextValue {
  const ctx = React.useContext(ColorPickerContext);
  if (!ctx)
    throw new Error('ColorPicker parts must be used inside <ColorPicker>.');
  return ctx;
}

function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const set = React.useCallback(
    (next: T) => {
      if (!controlled) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [current, set];
}

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

const directionOf = (el: Element | null): 'ltr' | 'rtl' =>
  el && getComputedStyle(el).direction === 'rtl' ? 'rtl' : 'ltr';

function ColorPicker({
  value,
  defaultValue = 'oklch(0 0 0)',
  onValueChange,
  onValueChangeEnd,
  format: formatProp,
  defaultFormat = 'oklch',
  onFormatChange,
  open,
  defaultOpen = false,
  onOpenChange,
  inline = false,
  closeOnSelect = false,
  savedColors: savedProp,
  defaultSavedColors = [],
  onSavedColorsChange,
  maxSavedColors = 16,
  disabled = false,
  readOnly = false,
  required,
  invalid = false,
  name,
  channelLabels,
  space = 'hsv',
  className,
  children,
  ...props
}: ColorPickerProps) {
  const [format, setFormat] = useControllable(
    formatProp,
    defaultFormat,
    onFormatChange,
  );
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const [savedColors, setSaved] = useControllable(
    savedProp,
    defaultSavedColors,
    onSavedColorsChange,
  );
  const [color, setColorState] = React.useState<Color>(
    () => parseColor(value ?? defaultValue) ?? BLACK,
  );
  const [dragging, setDragging] = React.useState(false);
  const colorRef = React.useRef(color);
  colorRef.current = color;
  const lastEmitted = React.useRef<string | undefined>(undefined);
  // Bumped on every emit, so a controlled value is checked again after the
  // parent renders, even when it hands back the same string.
  const [revision, setRevision] = React.useState(0);

  // A controlled value is the source of truth. It is read back unless it is
  // the one just emitted (so a hex round-trip never snaps the exact OKLCH
  // value being dragged); a parent that clamps or refuses a change, even by
  // keeping the same value, wins. Applying an outside value forgets the last
  // emit, so returning to it later is read again.
  useIsomorphicLayoutEffect(() => {
    if (value === undefined || value === lastEmitted.current) return;
    lastEmitted.current = undefined;
    const parsed = parseColor(value, colorRef.current.h);
    if (
      parsed &&
      formatColor(parsed, 'oklch') !== formatColor(colorRef.current, 'oklch')
    ) {
      colorRef.current = parsed;
      setColorState(parsed);
    }
  }, [value, revision]);

  const interactive = !disabled && !readOnly;
  const details = (next: Color): ColorPickerValueChangeDetails => ({
    value: next,
    valueAsString: formatColor(next, format),
  });

  const setColor = (next: Color, end = false) => {
    if (!interactive) return;
    setColorState(next);
    colorRef.current = next;
    const d = details(next);
    lastEmitted.current = d.valueAsString;
    onValueChange?.(d);
    if (end) onValueChangeEnd?.(d);
    if (value !== undefined) setRevision((n) => n + 1);
  };

  const commit = () => onValueChangeEnd?.(details(colorRef.current));

  const labelId = React.useId();
  const valueAsString = formatColor(color, format);

  // HSV is derived from the colour, except right after an HSV part set it:
  // then the exact point is kept, so black, white and greys keep their hue.
  const hsvRef = React.useRef<{ hsv: Hsv; key: string } | null>(null);
  const colorKey = formatColor(color, 'oklch');
  const hsv =
    hsvRef.current && hsvRef.current.key === colorKey
      ? { ...hsvRef.current.hsv, alpha: color.alpha }
      : toHsv(color, hsvRef.current?.hsv);
  const setHsv = (next: Hsv, end = false) => {
    if (!interactive) return;
    const c = fromHsv({ ...next, alpha: colorRef.current.alpha });
    hsvRef.current = { hsv: next, key: formatColor(c, 'oklch') };
    setColor(c, end);
  };

  const ctx: ColorPickerContextValue = {
    color,
    valueAsString,
    format,
    setFormat,
    setColor,
    commit,
    interactive,
    disabled,
    readOnly,
    inline,
    invalid,
    dragging,
    setDragging,
    savedColors,
    saveColor: () => {
      if (!interactive) return;
      setSaved(addSavedColor(savedColors, valueAsString, maxSavedColors));
    },
    forgetColor: (v) => {
      if (!interactive) return;
      setSaved(removeSavedColor(savedColors, v));
    },
    select: (v) => {
      const parsed = parseColor(v, colorRef.current.h);
      if (!parsed) return;
      setColor(parsed, true);
      if (closeOnSelect && !inline) setOpen(false);
    },
    labels: channelLabels ?? {},
    labelId,
    space,
    hsv,
    setHsv,
    close: () => setOpen(false),
  };

  const body = inline ? (
    children
  ) : (
    <PopoverPrimitive.Root open={isOpen} onOpenChange={setOpen}>
      {children}
    </PopoverPrimitive.Root>
  );

  return (
    <ColorPickerContext.Provider value={ctx}>
      <div
        data-slot="color-picker"
        data-disabled={disabled ? '' : undefined}
        data-readonly={readOnly ? '' : undefined}
        data-invalid={invalid ? '' : undefined}
        data-dragging={dragging ? '' : undefined}
        data-space={space}
        className={cn('grid gap-2', className)}
        {...props}
      >
        {body}
        {name ? (
          <input
            type="hidden"
            name={name}
            value={valueAsString}
            required={required}
            disabled={disabled}
          />
        ) : null}
      </div>
    </ColorPickerContext.Provider>
  );
}

function ColorPickerLabel({
  className,
  ...props
}: React.ComponentProps<'label'>) {
  const { labelId } = useColorPicker();
  return (
    <label
      id={labelId}
      data-slot="color-picker-label"
      className={cn(
        'flex items-center gap-2 text-sm leading-none font-medium select-none',
        className,
      )}
      {...props}
    />
  );
}

function ColorPickerControl({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="color-picker-control"
      className={cn('flex items-center gap-2', className)}
      {...props}
    />
  );
}

function ColorPickerTransparencyGrid({
  className,
  style,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      aria-hidden="true"
      data-slot="color-picker-transparency-grid"
      className={cn('absolute inset-0', className)}
      style={{
        backgroundImage:
          'repeating-conic-gradient(var(--muted) 0 25%, var(--background) 0 50%)',
        backgroundSize: 'calc(var(--spacing) * 2) calc(var(--spacing) * 2)',
        ...style,
      }}
      {...props}
    />
  );
}

interface ColorPickerSwatchProps extends React.ComponentProps<'span'> {
  /** Colour to show: any CSS colour. */
  value: string;
  /** Show the colour's alpha over a checkerboard; off paints it opaque. */
  respectAlpha?: boolean;
}

function ColorPickerSwatch({
  value,
  respectAlpha = true,
  className,
  ...props
}: ColorPickerSwatchProps) {
  const parsed = parseColor(value) ?? BLACK;
  const shown = respectAlpha ? parsed : { ...parsed, alpha: 1 };
  return (
    <span
      data-slot="color-picker-swatch"
      className={cn(
        'relative inline-block size-7 shrink-0 overflow-hidden rounded-full',
        className,
      )}
      {...props}
    >
      {shown.alpha < 1 ? <ColorPickerTransparencyGrid /> : null}
      <span
        className="absolute inset-0 rounded-[inherit] ring-1 ring-border ring-inset"
        style={{ background: toCss(shown) }}
      />
    </span>
  );
}

function ColorPickerTrigger({
  className,
  children,
  'aria-label': ariaLabel = 'Pick a color',
  ...props
}: React.ComponentProps<'button'>) {
  const { valueAsString, disabled, invalid } = useColorPicker();
  return (
    <PopoverPrimitive.Trigger asChild>
      <button
        type="button"
        data-slot="color-picker-trigger"
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        className={cn(
          buttonVariants({ variant: 'outline', size: 'icon' }),
          className,
        )}
        {...props}
      >
        {children ?? (
          <ColorPickerSwatch value={valueAsString} className="size-5" />
        )}
      </button>
    </PopoverPrimitive.Trigger>
  );
}

const CONTENT_CLASS = 'flex w-92 flex-col gap-4';

function ColorPickerContent({
  className,
  align = 'start',
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  const { inline } = useColorPicker();
  if (inline) {
    return (
      <div
        data-slot="color-picker-content"
        className={cn(CONTENT_CLASS, className)}
        {...(props as React.ComponentProps<'div'>)}
      />
    );
  }
  // Same surface as the DS Popover, so the panel reads as one of the family.
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="color-picker-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          'z-50 origin-(--radix-popover-content-transform-origin) rounded-xl border bg-popover-surface p-4 text-popover-foreground shadow-md outline-hidden data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
          CONTENT_CLASS,
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

/** Pointer drag on an element: maps each point to a colour until release. */
function useDrag(
  onPoint: (event: React.PointerEvent<HTMLElement>, el: HTMLElement) => void,
) {
  const { interactive, setDragging, commit } = useColorPicker();
  const active = React.useRef(false);
  return {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (!interactive || event.button !== 0) return;
      const el = event.currentTarget;
      el.setPointerCapture?.(event.pointerId);
      active.current = true;
      setDragging(true);
      onPoint(event, el);
      const thumb = el.querySelector<HTMLElement>('[role="slider"]');
      thumb?.focus({ preventScroll: true });
      event.preventDefault();
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      if (active.current) onPoint(event, event.currentTarget);
    },
    onPointerUp: end,
    // A cancelled or lost pointer ends the drag the same way a release does.
    onPointerCancel: end,
    onLostPointerCapture: end,
  };

  function end(event: React.PointerEvent<HTMLElement>) {
    if (!active.current) return;
    active.current = false;
    setDragging(false);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    commit();
  }
}

/** Thumb on the area, ring and disc: a white ring around the colour. */
const THUMB_CLASS =
  'absolute block size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-3 border-white shadow-md ring-ring/50 transition-[box-shadow] outline-hidden hover:ring-4 focus-visible:ring-4 motion-reduce:transition-none';
/** Thumb on a slider: a white disc with the colour as a dot in the middle. */
const SLIDER_THUMB_CLASS =
  'absolute block size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-5 border-white shadow-md ring-ring/50 transition-[box-shadow] outline-hidden hover:ring-4 focus-visible:ring-4 motion-reduce:transition-none';

interface ColorPickerAreaProps extends React.ComponentProps<'div'> {
  /**
   * Channel on the horizontal axis. Setting either channel draws the OKLCH
   * area; by default the picker's `space` decides (`hsv`: saturation by
   * brightness, `oklch`: chroma by lightness).
   */
  xChannel?: ColorChannel;
  /** Channel on the vertical axis (grows upwards). */
  yChannel?: ColorChannel;
}

const AreaContext = React.createContext<{
  x: ColorChannel;
  y: ColorChannel;
  hsv: boolean;
}>({ x: 'chroma', y: 'lightness', hsv: false });

function ColorPickerArea({
  xChannel,
  yChannel,
  className,
  children,
  ...props
}: ColorPickerAreaProps) {
  const { color, setColor, disabled, space, hsv, setHsv } = useColorPicker();
  const hsvMode = space === 'hsv' && !xChannel && !yChannel;
  const x = xChannel ?? 'chroma';
  const y = yChannel ?? 'lightness';
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const axes = { xChannel: x, yChannel: y };
  const hue = color.h;
  // Only the channels off the axes change the picture.
  const backdrop = formatColor(
    setChannelValue(setChannelValue({ ...color, alpha: 1 }, x, 0), y, 0),
    'oklch',
  );

  React.useEffect(() => {
    if (hsvMode) return;
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    // Hue survives the round-trip through text even at chroma 0.
    const base = parseColor(backdrop, hue);
    if (base) {
      paintArea(ctx, base, {
        xChannel: x,
        yChannel: y,
        width: el.width,
        height: el.height,
      });
    }
  }, [hsvMode, backdrop, hue, x, y]);

  const drag = useDrag((event, el) => {
    const point = { x: event.clientX, y: event.clientY };
    const rect = el.getBoundingClientRect();
    if (hsvMode) {
      setHsv(hsvFromAreaPoint(hsv, point, rect, { dir: directionOf(el) }));
      return;
    }
    setColor(
      areaColorFromPoint(color, point, rect, { ...axes, dir: directionOf(el) }),
    );
  });

  return (
    <AreaContext.Provider value={{ x, y, hsv: hsvMode }}>
      <div
        data-slot="color-picker-area"
        data-space={hsvMode ? 'hsv' : 'oklch'}
        data-disabled={disabled ? '' : undefined}
        data-vaul-no-drag=""
        className={cn(
          'relative h-48 w-full touch-none rounded-lg select-none data-disabled:opacity-50',
          className,
        )}
        {...drag}
        {...props}
      >
        {hsvMode ? (
          <div
            aria-hidden="true"
            data-slot="color-picker-area-background"
            className="absolute inset-0 rounded-[inherit] ring-1 ring-border ring-inset"
            style={{
              background: `linear-gradient(to top, black, transparent), linear-gradient(to right, white, ${hueCss(hsv.h)})`,
            }}
          />
        ) : (
          <canvas
            ref={canvas}
            width={96}
            height={64}
            aria-hidden="true"
            data-slot="color-picker-area-background"
            className="absolute inset-0 size-full rounded-[inherit] ring-1 ring-border ring-inset"
          />
        )}
        {children ?? <ColorPickerAreaThumb />}
      </div>
    </AreaContext.Provider>
  );
}

const pct = (v: number) => `${Math.round(v * 100)}%`;

function ColorPickerAreaThumb({
  className,
  'aria-label': ariaLabel = 'Color',
  ...props
}: React.ComponentProps<'div'>) {
  const { color, setColor, interactive, disabled, labels, hsv, setHsv } =
    useColorPicker();
  const { x, y, hsv: hsvMode } = React.useContext(AreaContext);
  const axes = { xChannel: x, yChannel: y };
  const pos = hsvMode ? hsvAreaPosition(hsv) : areaThumbPosition(color, axes);
  const aria = hsvMode
    ? {
        'aria-valuemin': 0,
        'aria-valuemax': 100,
        'aria-valuenow': Math.round(hsv.v * 100),
        'aria-valuetext': `${labels.saturation ?? 'Saturation'} ${pct(hsv.s)}, ${labels.brightness ?? 'Brightness'} ${pct(hsv.v)}`,
      }
    : {
        // Numbers of the y channel; the text names both axes.
        'aria-valuemin': CHANNEL_RANGE[y].min,
        'aria-valuemax': CHANNEL_RANGE[y].max,
        'aria-valuenow': Number(getChannelValue(color, y).toFixed(3)),
        'aria-valuetext': `${channelValueText(color, x, labels)}, ${channelValueText(color, y, labels)}`,
      };
  return (
    <div
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={ariaLabel}
      aria-roledescription="2D slider"
      {...aria}
      aria-disabled={disabled || undefined}
      data-slot="color-picker-area-thumb"
      className={cn(THUMB_CLASS, 'size-6', className)}
      style={{
        left: `${pos.x * 100}%`,
        top: `${pos.y * 100}%`,
        background: toCss({ ...color, alpha: 1 }),
      }}
      onKeyDown={(event) => {
        if (!interactive) return;
        const step = areaStepFromKey(event.key, event, {
          dir: directionOf(event.currentTarget),
        });
        if (!step) return;
        event.preventDefault();
        if (hsvMode) setHsv(stepHsvArea(hsv, step), true);
        else setColor(applyAreaStep(color, step, axes), true);
      }}
      {...props}
    />
  );
}

interface ColorPickerChannelSliderProps extends React.ComponentProps<'div'> {
  /** The channel this track edits. */
  channel: ColorChannel;
  orientation?: 'horizontal' | 'vertical';
}

const CHANNEL_NAMES: Record<ColorChannel, keyof ChannelLabels> = {
  lightness: 'lightness',
  chroma: 'chroma',
  hue: 'hue',
  alpha: 'alpha',
};
const DEFAULT_NAMES: Record<ColorChannel, string> = {
  lightness: 'Lightness',
  chroma: 'Chroma',
  hue: 'Hue',
  alpha: 'Alpha',
};

function ColorPickerChannelSlider({
  channel,
  orientation = 'horizontal',
  className,
  'aria-label': ariaLabel,
  ...props
}: ColorPickerChannelSliderProps) {
  const { color, setColor, interactive, disabled, labels, space, hsv, setHsv } =
    useColorPicker();
  const vertical = orientation === 'vertical';
  // In HSV space the hue track is the HSV hue, matching the area above it.
  const hsvHue = channel === 'hue' && space === 'hsv';
  const ratio = hsvHue ? hsv.h / 360 : channelRatio(color, channel);
  const name =
    ariaLabel ?? labels[CHANNEL_NAMES[channel]] ?? DEFAULT_NAMES[channel];

  const drag = useDrag((event, el) => {
    const rect = el.getBoundingClientRect();
    let r = vertical
      ? 1 - (event.clientY - rect.top) / rect.height
      : (event.clientX - rect.left) / rect.width;
    if (!vertical && directionOf(el) === 'rtl') r = 1 - r;
    if (hsvHue) setHsv({ ...hsv, h: Math.min(1, Math.max(0, r)) * 360 });
    else setColor(colorAtRatio(color, channel, r));
  });

  const { min, max } = CHANNEL_RANGE[channel];
  return (
    <div
      data-slot="color-picker-channel-slider"
      data-channel={channel}
      data-orientation={orientation}
      data-disabled={disabled ? '' : undefined}
      data-vaul-no-drag=""
      className={cn(
        'relative shrink-0 touch-none rounded-full select-none data-disabled:opacity-50',
        vertical ? 'h-48 w-2.5' : 'h-2.5 w-full',
        className,
      )}
      {...drag}
      {...props}
    >
      <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
        {channel === 'alpha' ? <ColorPickerTransparencyGrid /> : null}
        <div
          className="absolute inset-0 rounded-[inherit] ring-1 ring-border ring-inset"
          style={{
            background: hsvHue
              ? `linear-gradient(to ${vertical ? 'top' : 'right'}, ${HUE_GRADIENT})`
              : channelGradient(color, channel, orientation),
          }}
        />
      </div>
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={name}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={
          hsvHue
            ? Math.round(hsv.h)
            : Number(getChannelValue(color, channel).toFixed(3))
        }
        aria-valuetext={
          hsvHue
            ? `${name} ${Math.round(hsv.h)} ${labels.degrees ?? 'degrees'}`
            : channelValueText(color, channel, {
                ...labels,
                [CHANNEL_NAMES[channel]]: name,
              })
        }
        aria-orientation={orientation}
        aria-disabled={disabled || undefined}
        data-slot="color-picker-channel-slider-thumb"
        className={cn(SLIDER_THUMB_CLASS, vertical ? 'left-1/2' : 'top-1/2')}
        style={{
          [vertical ? 'top' : 'left']:
            `${(vertical ? 1 - ratio : ratio) * 100}%`,
          background: toCss(
            channel === 'alpha' ? color : { ...color, alpha: 1 },
          ),
        }}
        onKeyDown={(event) => {
          if (!interactive) return;
          const step = stepFromKey(event.key, event, {
            dir: directionOf(event.currentTarget),
            orientation,
          });
          if (!step) return;
          event.preventDefault();
          if (hsvHue) {
            const h =
              step.kind === 'delta'
                ? Math.min(360, Math.max(0, hsv.h + step.steps))
                : step.kind === 'min'
                  ? 0
                  : 360;
            setHsv({ ...hsv, h }, true);
            return;
          }
          setColor(
            step.kind === 'delta'
              ? stepChannel(color, channel, step.steps)
              : channelToEnd(color, channel, step.kind),
            true,
          );
        }}
      />
    </div>
  );
}

type InputChannel = ColorChannel | 'hex' | 'css';

interface ColorPickerChannelInputProps extends Omit<
  React.ComponentProps<'input'>,
  'value' | 'defaultValue'
> {
  /** `css` prints the current format, `hex` always hex, a channel its number. */
  channel?: InputChannel;
}

/** Display units of a channel in a field: percent for L and alpha. */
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

function ColorPickerChannelInput({
  channel = 'css',
  className,
  onKeyDown,
  onBlur,
  onFocus,
  'aria-label': ariaLabel,
  ...props
}: ColorPickerChannelInputProps) {
  const { color, format, setColor, disabled, readOnly, invalid } =
    useColorPicker();
  const shown =
    channel === 'css'
      ? formatColor(color, format)
      : channel === 'hex'
        ? formatColor(color, 'hex')
        : toField(color, channel);
  const [draft, setDraft] = React.useState<string | null>(null);

  const accept = () => {
    if (draft === null) return;
    const next =
      channel === 'css' || channel === 'hex'
        ? parseColor(draft, color.h)
        : fromField(color, channel, draft);
    setDraft(null);
    if (next && formatColor(next, 'oklch') !== formatColor(color, 'oklch')) {
      setColor(next, true);
    }
  };

  return (
    <input
      type="text"
      spellCheck={false}
      autoComplete="off"
      data-slot="color-picker-channel-input"
      data-channel={channel}
      aria-label={
        ariaLabel ??
        (channel === 'css' || channel === 'hex'
          ? 'Color value'
          : DEFAULT_NAMES[channel])
      }
      aria-invalid={invalid || undefined}
      disabled={disabled}
      readOnly={readOnly}
      inputMode={channel === 'css' || channel === 'hex' ? undefined : 'decimal'}
      value={draft ?? shown}
      onChange={(event) => setDraft(event.target.value)}
      onFocus={(event) => {
        event.currentTarget.select();
        onFocus?.(event);
      }}
      onBlur={(event) => {
        accept();
        onBlur?.(event);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          accept();
        } else if (event.key === 'Escape' && draft !== null) {
          event.stopPropagation();
          setDraft(null);
        }
        onKeyDown?.(event);
      }}
      className={cn(
        'h-(--control-height) w-full min-w-0 rounded-sm border border-transparent bg-field px-3 py-1 font-mono text-sm tabular-nums transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50',
        'focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50',
        'aria-invalid:border-destructive aria-invalid:ring-destructive/20',
        className,
      )}
      {...props}
    />
  );
}

const FORMATS: ColorFormat[] = ['oklch', 'hex', 'rgb', 'hsl'];

interface ColorPickerFormatSelectProps {
  className?: string;
  'aria-label'?: string;
}

/** The format of the value and of the channel fields, on the DS Select. */
function ColorPickerFormatSelect({
  className,
  'aria-label': ariaLabel = 'Color format',
}: ColorPickerFormatSelectProps) {
  const { format, setFormat, disabled } = useColorPicker();
  return (
    <span
      data-slot="color-picker-format-select"
      className="inline-flex shrink-0"
    >
      <Select
        value={format}
        onValueChange={(value) => setFormat(value as ColorFormat)}
        disabled={disabled}
      >
        <SelectTrigger
          aria-label={ariaLabel}
          className={cn('w-26 font-medium uppercase', className)}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {FORMATS.map((f) => (
            <SelectItem key={f} value={f} className="uppercase">
              {f}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </span>
  );
}

function ColorPickerSwatchGroup({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      role="group"
      data-slot="color-picker-swatch-group"
      className={cn('flex flex-wrap gap-2', className)}
      {...props}
    />
  );
}

interface ColorPickerSwatchTriggerProps extends React.ComponentProps<'button'> {
  /** The colour this swatch picks. */
  value: string;
}

const SWATCH_TRIGGER_CLASS =
  'inline-flex shrink-0 rounded-full outline-offset-2 transition-[outline-color] focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-pressed:outline-2 aria-pressed:outline-foreground';

function ColorPickerSwatchTrigger({
  value,
  className,
  children,
  onClick,
  'aria-label': ariaLabel,
  ...props
}: ColorPickerSwatchTriggerProps) {
  const { color, select, disabled, readOnly } = useColorPicker();
  const parsed = parseColor(value);
  const selected = !!parsed && sameColor(parsed, color);
  return (
    <button
      type="button"
      data-slot="color-picker-swatch-trigger"
      data-state={selected ? 'checked' : 'unchecked'}
      aria-label={ariaLabel ?? value}
      aria-pressed={selected}
      title={ariaLabel ?? value}
      disabled={disabled || readOnly}
      onClick={(event) => {
        select(value);
        onClick?.(event);
      }}
      className={cn(SWATCH_TRIGGER_CLASS, className)}
      {...props}
    >
      {children ?? <ColorPickerSwatch value={value} />}
    </button>
  );
}

function ColorPickerSavedColors({
  className,
  children,
  'aria-label': ariaLabel = 'Saved colors',
  ...props
}: React.ComponentProps<'div'>) {
  const { savedColors, forgetColor } = useColorPicker();
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-slot="color-picker-saved-colors"
      className={cn('flex flex-wrap gap-2', className)}
      {...props}
    >
      {savedColors.map((value) => (
        <ColorPickerSwatchTrigger
          key={value}
          value={value}
          aria-keyshortcuts="Delete"
          onKeyDown={(event) => {
            if (event.key === 'Delete' || event.key === 'Backspace') {
              event.preventDefault();
              const group = event.currentTarget.parentElement;
              forgetColor(value);
              // Keep focus in the group after the swatch goes away.
              requestAnimationFrame(() =>
                group?.querySelector<HTMLElement>('button')?.focus(),
              );
            }
          }}
        />
      ))}
      {children}
    </div>
  );
}

interface ColorPickerSaveTriggerProps extends React.ComponentProps<'button'> {
  /** `swatch`: a dashed circle among the swatches. `icon`: a plain plus button. */
  variant?: 'swatch' | 'icon';
}

function ColorPickerSaveTrigger({
  variant = 'swatch',
  className,
  children,
  onClick,
  'aria-label': ariaLabel = 'Save color',
  ...props
}: ColorPickerSaveTriggerProps) {
  const { saveColor, disabled, readOnly } = useColorPicker();
  return (
    <button
      type="button"
      data-slot="color-picker-save-trigger"
      data-variant={variant}
      aria-label={ariaLabel}
      title={ariaLabel}
      disabled={disabled || readOnly}
      onClick={(event) => {
        saveColor();
        onClick?.(event);
      }}
      className={cn(
        variant === 'icon'
          ? buttonVariants({ variant: 'ghost', size: 'icon' })
          : 'inline-flex size-7 shrink-0 items-center justify-center rounded-full border border-dashed border-border text-muted-foreground transition-colors outline-offset-2 hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-3.5',
        className,
      )}
      {...props}
    >
      {children ?? <PlusIcon aria-hidden="true" />}
    </button>
  );
}

interface EyeDropperResult {
  sRGBHex: string;
}

interface ColorPickerEyeDropperTriggerProps extends React.ComponentProps<'button'> {
  /** Button look: bordered (default) or plain. */
  variant?: 'outline' | 'ghost';
}

function ColorPickerEyeDropperTrigger({
  variant = 'outline',
  className,
  children,
  'aria-label': ariaLabel = 'Pick a color from the screen',
  ...props
}: ColorPickerEyeDropperTriggerProps) {
  const { setColor, color, disabled, readOnly } = useColorPicker();
  // Known only in the browser; rendering after mount keeps hydration stable.
  const [supported, setSupported] = React.useState(false);
  React.useEffect(() => {
    setSupported(typeof window !== 'undefined' && 'EyeDropper' in window);
  }, []);
  if (!supported) return null;
  return (
    <button
      type="button"
      data-slot="color-picker-eye-dropper-trigger"
      aria-label={ariaLabel}
      title={ariaLabel}
      disabled={disabled || readOnly}
      onClick={async () => {
        const Ctor = (
          window as unknown as {
            EyeDropper: new () => { open: () => Promise<EyeDropperResult> };
          }
        ).EyeDropper;
        try {
          const { sRGBHex } = await new Ctor().open();
          const picked = parseColor(sRGBHex, color.h);
          if (picked) setColor({ ...picked, alpha: color.alpha }, true);
        } catch {
          // The user cancelled.
        }
      }}
      className={cn(buttonVariants({ variant, size: 'icon' }), className)}
      {...props}
    >
      {children ?? <PipetteIcon aria-hidden="true" />}
    </button>
  );
}

interface ColorPickerWheelProps extends React.ComponentProps<'div'> {
  /**
   * `ring`: a hue ring around a saturation and brightness square (the
   * children; an area by default). `disc`: hue by angle and saturation by
   * distance from the centre, at the current brightness.
   */
  variant?: 'ring' | 'disc';
}

/** Hue wheel: angle is hue, 0 at the top, clockwise. Always HSV. */
function ColorPickerWheel({
  variant = 'ring',
  className,
  children,
  ...props
}: ColorPickerWheelProps) {
  const { color, hsv, setHsv, interactive, disabled, labels } =
    useColorPicker();
  const disc = variant === 'disc';
  const drag = useDrag((event, el) => {
    // A press on the square inside the ring belongs to the square.
    const point = { x: event.clientX, y: event.clientY };
    const rect = el.getBoundingClientRect();
    if (disc) setHsv(hsvFromDiscPoint(hsv, point, rect));
    else setHsv({ ...hsv, h: hueFromRingPoint(point, rect) });
  });
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (
      !disc &&
      (event.target as HTMLElement).closest('[data-slot="color-picker-area"]')
    )
      return;
    drag.onPointerDown(event);
  };
  const pos = disc ? discPosition(hsv) : ringThumbPosition(hsv.h, 0.45);
  const hueName = labels.hue ?? 'Hue';
  const degrees = labels.degrees ?? 'degrees';
  return (
    <div
      data-slot="color-picker-wheel"
      data-variant={variant}
      data-disabled={disabled ? '' : undefined}
      data-vaul-no-drag=""
      className={cn(
        'relative aspect-square w-full touch-none rounded-full select-none data-disabled:opacity-50',
        className,
      )}
      {...drag}
      onPointerDown={onPointerDown}
      {...props}
    >
      <div
        aria-hidden="true"
        data-slot="color-picker-wheel-background"
        className="absolute inset-0 rounded-full"
        style={
          disc
            ? {
                background: `radial-gradient(closest-side, white, transparent), conic-gradient(${HUE_GRADIENT})`,
              }
            : {
                background: `conic-gradient(${HUE_GRADIENT})`,
                mask: 'radial-gradient(farthest-side, transparent calc(80% - 1px), black 80%)',
              }
        }
      />
      {disc ? (
        // Brightness darkens the whole disc, as the area does.
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-black"
          style={{ opacity: 1 - hsv.v }}
        />
      ) : (
        <div className="absolute inset-1/4">
          {children ?? <ColorPickerArea className="size-full rounded-md" />}
        </div>
      )}
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={hueName}
        aria-roledescription={disc ? '2D slider' : undefined}
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(hsv.h)}
        aria-valuetext={
          disc
            ? `${hueName} ${Math.round(hsv.h)} ${degrees}, ${labels.saturation ?? 'Saturation'} ${pct(hsv.s)}`
            : `${hueName} ${Math.round(hsv.h)} ${degrees}`
        }
        aria-disabled={disabled || undefined}
        data-slot="color-picker-wheel-thumb"
        className={THUMB_CLASS}
        style={{
          left: `${pos.x * 100}%`,
          top: `${pos.y * 100}%`,
          background: disc ? toCss({ ...color, alpha: 1 }) : hueCss(hsv.h),
        }}
        onKeyDown={(event) => {
          if (!interactive) return;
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
          else if (!disc && event.key === 'ArrowUp')
            next = { ...hsv, h: spin(one) };
          else if (!disc && event.key === 'ArrowDown')
            next = { ...hsv, h: spin(-one) };
          else if (event.key === 'Home') next = { ...hsv, h: 0 };
          else if (event.key === 'End') next = { ...hsv, h: 359 };
          if (!next) return;
          event.preventDefault();
          setHsv(next, true);
        }}
      />
    </div>
  );
}

interface ColorPickerGridProps extends React.ComponentProps<'div'> {
  /** Rows of colours. Defaults to a grey row and twelve hues, dark to light. */
  colors?: string[][];
}

const DEFAULT_GRID = paletteGrid();

/** A palette grid: pick a cell with a click, or move with the arrow keys. */
function ColorPickerGrid({
  colors = DEFAULT_GRID,
  className,
  'aria-label': ariaLabel = 'Palette',
  ...props
}: ColorPickerGridProps) {
  const { color, select, interactive, disabled } = useColorPicker();
  const cells = React.useRef<(HTMLButtonElement | null)[][]>([]);
  const selected = React.useMemo(() => {
    for (let r = 0; r < colors.length; r++)
      for (let c = 0; c < colors[r].length; c++) {
        const parsed = parseColor(colors[r][c]);
        if (parsed && sameColor(parsed, { ...color, alpha: 1 })) return [r, c];
      }
    return null;
  }, [colors, color]);
  // The roving tab stop: the selected cell, or the first one.
  const [focus, setFocus] = React.useState<[number, number]>([0, 0]);
  const stop = selected ?? focus;
  const columns = Math.max(...colors.map((row) => row.length));
  const move = (r: number, c: number) => {
    const row = Math.min(colors.length - 1, Math.max(0, r));
    const col = Math.min(colors[row].length - 1, Math.max(0, c));
    setFocus([row, col]);
    cells.current[row]?.[col]?.focus();
  };
  return (
    <div
      role="grid"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      data-slot="color-picker-grid"
      data-disabled={disabled ? '' : undefined}
      className={cn(
        // The hairline sits on top, so a white or black cell keeps its edge.
        'relative grid w-full overflow-hidden rounded-lg after:pointer-events-none after:absolute after:inset-0 after:z-20 after:rounded-[inherit] after:ring-1 after:ring-border after:ring-inset data-disabled:opacity-50',
        className,
      )}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      {...props}
    >
      {colors.map((row, r) => (
        <div role="row" key={r} className="contents">
          {row.map((value, c) => {
            const isSelected = selected?.[0] === r && selected?.[1] === c;
            return (
              <div role="gridcell" key={c} className="relative aspect-square">
                <button
                  ref={(el) => {
                    (cells.current[r] ??= [])[c] = el;
                  }}
                  type="button"
                  data-slot="color-picker-grid-cell"
                  data-state={isSelected ? 'checked' : 'unchecked'}
                  aria-label={value}
                  aria-pressed={isSelected}
                  tabIndex={stop[0] === r && stop[1] === c ? 0 : -1}
                  disabled={!interactive}
                  onClick={() => {
                    setFocus([r, c]);
                    select(value);
                  }}
                  onKeyDown={(event) => {
                    const dir =
                      getComputedStyle(event.currentTarget).direction === 'rtl'
                        ? -1
                        : 1;
                    const to: Record<string, [number, number]> = {
                      ArrowRight: [r, c + dir],
                      ArrowLeft: [r, c - dir],
                      ArrowDown: [r + 1, c],
                      ArrowUp: [r - 1, c],
                      Home: [r, 0],
                      End: [r, row.length - 1],
                    };
                    const target = to[event.key];
                    if (!target) return;
                    event.preventDefault();
                    move(...target);
                  }}
                  className="absolute inset-0 outline-hidden focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring data-[state=checked]:z-10 data-[state=checked]:-m-0.5 data-[state=checked]:rounded-sm data-[state=checked]:border-3 data-[state=checked]:border-white data-[state=checked]:shadow-md"
                  style={{ background: value }}
                />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

interface ColorPickerChannelFieldsProps extends React.ComponentProps<'div'> {
  /** Show the alpha field (percent). */
  alpha?: boolean;
}

/** The DS tooltip surface, naming each channel field on hover and focus. */
const FIELD_TOOLTIP_CLASS =
  'z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-sm border bg-popover-surface px-3 py-1.5 text-xs text-balance text-popover-foreground shadow-md fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95';

/**
 * One field per channel of the current format (R, G, B; H, S, L; L, C, H; or
 * the hex text), plus alpha in percent. Arrow keys step a number, ten with
 * Shift; Enter or leaving the field applies it.
 */
function ColorPickerChannelFields({
  alpha = true,
  className,
  ...props
}: ColorPickerChannelFieldsProps) {
  const { color, format, setColor, disabled, readOnly, invalid, labels } =
    useColorPicker();
  const fields = channelFields(color, format, labels);
  if (alpha) fields.push(alphaField(color, labels));
  const [drafts, setDrafts] = React.useState<Record<string, string>>({});

  const apply = (key: string, text: string) => {
    setDrafts((d) => {
      const { [key]: _gone, ...rest } = d;
      return rest;
    });
    const next = colorFromFields(color, format, key, text);
    if (next && formatColor(next, 'oklch') !== formatColor(color, 'oklch'))
      setColor(next, true);
  };

  return (
    <TooltipPrimitive.Provider delayDuration={300}>
      <div
        data-slot="color-picker-channel-fields"
        data-format={format}
        aria-invalid={invalid || undefined}
        className={cn(
          'flex h-(--control-height) min-w-0 flex-1 divide-x divide-border overflow-hidden rounded-sm border border-border bg-field transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20',
          disabled && 'pointer-events-none opacity-50',
          className,
        )}
        {...props}
      >
        {fields.map((field) => {
          const numeric = field.key !== 'hex';
          const step = format === 'oklch' && field.key === 'c' ? 0.01 : 1;
          return (
            <TooltipPrimitive.Root key={field.key}>
              <TooltipPrimitive.Trigger asChild>
                <label
                  data-slot="color-picker-channel-field"
                  data-channel={field.key}
                  className={cn(
                    'flex min-w-0 items-center justify-center px-1',
                    // Weights: hex 15, alpha 7, a channel 5.
                    field.key === 'hex'
                      ? 'flex-15'
                      : field.key === 'alpha'
                        ? 'flex-7'
                        : 'flex-5',
                  )}
                >
                  <input
                    type="text"
                    spellCheck={false}
                    autoComplete="off"
                    inputMode={numeric ? 'decimal' : undefined}
                    aria-label={field.label}
                    disabled={disabled}
                    readOnly={readOnly}
                    value={drafts[field.key] ?? field.value}
                    onChange={(event) =>
                      setDrafts((d) => ({
                        ...d,
                        [field.key]: event.target.value,
                      }))
                    }
                    onFocus={(event) => event.currentTarget.select()}
                    onBlur={(event) =>
                      apply(field.key, event.currentTarget.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        apply(field.key, event.currentTarget.value);
                      } else if (event.key === 'Escape') {
                        event.stopPropagation();
                        setDrafts((d) => {
                          const { [field.key]: _gone, ...rest } = d;
                          return rest;
                        });
                      } else if (
                        numeric &&
                        (event.key === 'ArrowUp' || event.key === 'ArrowDown')
                      ) {
                        event.preventDefault();
                        const by =
                          (event.key === 'ArrowUp' ? 1 : -1) *
                          step *
                          (event.shiftKey ? 10 : 1);
                        const n = Number(event.currentTarget.value) + by;
                        apply(field.key, String(Math.round(n * 1000) / 1000));
                      }
                    }}
                    className={cn(
                      'w-full min-w-0 bg-transparent text-center text-sm tabular-nums outline-none',
                      field.key === 'hex' && 'font-mono',
                    )}
                  />
                  {field.suffix ? (
                    <span
                      aria-hidden="true"
                      className="text-muted-foreground text-xs"
                    >
                      {field.suffix}
                    </span>
                  ) : null}
                </label>
              </TooltipPrimitive.Trigger>
              <TooltipPrimitive.Portal>
                <TooltipPrimitive.Content
                  data-slot="color-picker-channel-field-tooltip"
                  side="top"
                  sideOffset={4}
                  className={FIELD_TOOLTIP_CLASS}
                >
                  {field.label}
                </TooltipPrimitive.Content>
              </TooltipPrimitive.Portal>
            </TooltipPrimitive.Root>
          );
        })}
      </div>
    </TooltipPrimitive.Provider>
  );
}

function ColorPickerCloseTrigger({
  className,
  children,
  onClick,
  'aria-label': ariaLabel = 'Close',
  ...props
}: React.ComponentProps<'button'>) {
  const { close } = useColorPicker();
  return (
    <button
      type="button"
      data-slot="color-picker-close-trigger"
      aria-label={ariaLabel}
      onClick={(event) => {
        close();
        onClick?.(event);
      }}
      className={cn(
        buttonVariants({ variant: 'ghost', size: 'icon' }),
        className,
      )}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </button>
  );
}

interface ColorPickerValueTextProps extends React.ComponentProps<'span'> {
  /** Print in this format instead of the picker's. */
  format?: ColorFormat;
}

function ColorPickerValueText({
  format,
  className,
  ...props
}: ColorPickerValueTextProps) {
  const { color, valueAsString } = useColorPicker();
  return (
    <span
      data-slot="color-picker-value-text"
      className={cn('font-mono text-sm tabular-nums', className)}
      {...props}
    >
      {format ? formatColor(color, format) : valueAsString}
    </span>
  );
}

export {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerChannelFields,
  ColorPickerChannelInput,
  ColorPickerChannelSlider,
  ColorPickerCloseTrigger,
  ColorPickerContent,
  ColorPickerControl,
  ColorPickerEyeDropperTrigger,
  ColorPickerFormatSelect,
  ColorPickerGrid,
  ColorPickerLabel,
  ColorPickerSaveTrigger,
  ColorPickerSavedColors,
  ColorPickerSwatch,
  ColorPickerSwatchGroup,
  ColorPickerSwatchTrigger,
  ColorPickerTransparencyGrid,
  ColorPickerTrigger,
  ColorPickerValueText,
  ColorPickerWheel,
  useColorPicker,
};
export type {
  ColorPickerAreaProps,
  ColorPickerFormatSelectProps,
  ColorPickerChannelFieldsProps,
  ColorPickerChannelInputProps,
  ColorPickerChannelSliderProps,
  ColorPickerEyeDropperTriggerProps,
  ColorPickerGridProps,
  ColorPickerSaveTriggerProps,
  ColorPickerSwatchProps,
  ColorPickerSwatchTriggerProps,
  ColorPickerValueTextProps,
  ColorPickerWheelProps,
};
