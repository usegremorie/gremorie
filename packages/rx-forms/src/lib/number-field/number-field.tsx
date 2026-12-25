'use client';

import {
  clampValue,
  keyToAction,
  parseNumber,
  stepValue,
} from '@gremorie/headless/number-field';
import { ChevronDownIcon, ChevronUpIcon } from 'lucide-react';
import * as React from 'react';

import { cn } from '@gremorie/rx-core';
import { InputGroup, InputGroupInput } from '../input-group';

/** Delay before a held step button starts repeating, then the repeat rate. */
const HOLD_DELAY = 400;
const HOLD_RATE = 60;

export type NumberFieldProps = Omit<
  React.ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'min' | 'max' | 'step'
> & {
  /** Controlled value; `null` is an empty field. */
  value?: number | null;
  /** Initial value when uncontrolled. */
  defaultValue?: number | null;
  /** Called with the committed value (on step, Enter or blur). */
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  /** Step of the arrows and buttons; also the rounding precision. Default 1. */
  step?: number;
  /** Step of PageUp/PageDown and Shift+Arrow, in steps. Default 10. */
  largeStep?: number;
  /** Merged onto the frame (the input group), not the input. */
  className?: string;
};

const stepButtonClass = cn(
  'flex h-1/2 w-6 items-center justify-center text-muted-foreground transition-colors outline-none',
  'hover:bg-accent hover:text-accent-foreground',
  'disabled:pointer-events-none disabled:opacity-50 [&>svg]:size-3',
);

/**
 * NumberField - a number input with step buttons, following the WAI-ARIA
 * spinbutton pattern. The field is a text input (`inputmode="decimal"`), so
 * there is no native browser spinner; typed text (`,` or `.`) is committed on
 * Enter or blur, rounded to the step and kept inside `min`/`max`. Arrow keys
 * step, PageUp/PageDown and Shift+Arrow take the large step, Home/End go to
 * the limits. The buttons stay out of the tab order and repeat while held.
 */
function NumberField({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  step = 1,
  largeStep = 10,
  disabled,
  className,
  onKeyDown,
  onBlur,
  ...props
}: NumberFieldProps) {
  const controlled = valueProp !== undefined;
  const [inner, setInner] = React.useState<number | null>(defaultValue);
  const value = controlled ? valueProp : inner;
  const [draft, setDraft] = React.useState<string | null>(null);
  const bounds = { min, max, step };

  const commit = (next: number | null) => {
    setDraft(null);
    if (!controlled) setInner(next);
    if (next !== value) onValueChange?.(next);
  };

  // The value the field shows: typed text while editing, else the value.
  const current = (): number | null => {
    if (draft === null) return value;
    const parsed = parseNumber(draft);
    return parsed.ok ? parsed.value : value;
  };

  const commitDraft = () => {
    if (draft === null) return;
    const parsed = parseNumber(draft);
    if (!parsed.ok) return setDraft(null);
    commit(parsed.value === null ? null : clampValue(parsed.value, bounds));
  };

  const stepBy = (direction: 1 | -1, multiplier = 1) =>
    commit(stepValue(current(), direction, { ...bounds, multiplier }));

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    const action = keyToAction(e.key, e.shiftKey);
    if (!action) return;
    if (action.type === 'commit') return commitDraft();
    if (action.type === 'min' && min === undefined) return;
    if (action.type === 'max' && max === undefined) return;
    e.preventDefault();
    if (action.type === 'min') return commit(min ?? null);
    if (action.type === 'max') return commit(max ?? null);
    stepBy(action.direction, action.large ? largeStep : 1);
  };

  // Hold to repeat.
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const stopHold = () => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  };
  React.useEffect(() => stopHold, []);
  const latest = React.useRef(stepBy);
  latest.current = stepBy;
  const startHold = (direction: 1 | -1) => {
    latest.current(direction);
    const repeat = () => {
      latest.current(direction);
      timer.current = setTimeout(repeat, HOLD_RATE);
    };
    timer.current = setTimeout(repeat, HOLD_DELAY);
  };

  const shown = current();
  const atMin = min !== undefined && shown !== null && shown <= min;
  const atMax = max !== undefined && shown !== null && shown >= max;

  const stepButton = (direction: 1 | -1) => (
    <button
      type="button"
      tabIndex={-1}
      aria-label={direction === 1 ? 'Increase' : 'Decrease'}
      disabled={disabled || (direction === 1 ? atMax : atMin)}
      // A disabled field already fades as a whole.
      className={cn(stepButtonClass, disabled && 'disabled:opacity-100')}
      onPointerDown={(e) => {
        e.preventDefault();
        startHold(direction);
      }}
      onPointerUp={stopHold}
      onPointerLeave={stopHold}
      onPointerCancel={stopHold}
    >
      {direction === 1 ? <ChevronUpIcon /> : <ChevronDownIcon />}
    </button>
  );

  return (
    <InputGroup
      data-slot="number-field"
      data-disabled={disabled ? 'true' : undefined}
      className={cn('overflow-hidden', className)}
    >
      <InputGroupInput
        type="text"
        inputMode="decimal"
        role="spinbutton"
        autoComplete="off"
        aria-valuenow={value ?? undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        disabled={disabled}
        value={draft ?? (value === null ? '' : String(value))}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={(e) => {
          commitDraft();
          onBlur?.(e);
        }}
        {...props}
      />
      <div
        data-slot="number-field-steppers"
        className="flex h-full flex-col self-stretch border-l border-input"
      >
        {stepButton(1)}
        {stepButton(-1)}
      </div>
    </InputGroup>
  );
}

export { NumberField };
