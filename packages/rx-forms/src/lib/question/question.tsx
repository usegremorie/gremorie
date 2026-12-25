'use client';

import {
  EMPTY_QUESTION_VALUE,
  canSubmit,
  isArrowKey,
  isAtMax,
  isShortcutEvent,
  selectValue,
  setText as setTextValue,
  shortcutIndex,
  shortcutLabel,
  toResponse,
  type QuestionResponse,
  type QuestionSelectionMode,
  type QuestionShortcuts,
  type QuestionValue,
} from '@gremorie/headless/question';
import { ArrowRightIcon, CornerDownLeftIcon, PencilIcon } from 'lucide-react';
import * as React from 'react';

import { cn } from '@gremorie/rx-core';

import { Button } from '../button/button';
import { Checkbox } from '../checkbox/checkbox';
import { RadioGroup, RadioGroupItem } from '../radio-group/radio-group';

export type {
  QuestionResponse,
  QuestionSelectionMode,
  QuestionShortcuts,
  QuestionValue,
} from '@gremorie/headless/question';

/**
 * Question - a question with options, an optional free-text answer and a
 * send action. Works as a model asking the person (human in the loop) and as
 * one question of a survey.
 *
 * Single choice is a Radix RadioGroup (roving focus, arrows select); multiple
 * choice is a group of Radix Checkboxes, with `min` and `max`. Each option is
 * a row (a `<label>` around the control) with a shortcut key (A, B, C or 1,
 * 2, 3), a title, an optional "recommended" badge and a description.
 *
 * `submitOnSelect` sends the answer as soon as an option is clicked, picked
 * with Space or Enter, or pressed by its shortcut. Arrows only move. The rows
 * then show an arrow instead of the radio.
 *
 * Logic shared with the Angular edition in `@gremorie/headless/question`.
 */

interface QuestionContextValue {
  value: QuestionValue;
  selectionMode: QuestionSelectionMode;
  shortcuts: QuestionShortcuts;
  submitOnSelect: boolean;
  disabled: boolean;
  min?: number;
  max?: number;
  canSubmit: boolean;
  promptId: string;
  descriptionId: string;
  select: (optionValue: string) => void;
  setText: (text: string) => void;
  submitWith: (value: QuestionValue) => void;
  arrowKeyRef: React.RefObject<boolean>;
}

const QuestionContext = React.createContext<QuestionContextValue | null>(null);

function useQuestion(part: string): QuestionContextValue {
  const ctx = React.useContext(QuestionContext);
  if (!ctx) throw new Error(`${part} must be used within <Question>`);
  return ctx;
}

export type QuestionProps = Omit<
  React.ComponentProps<'form'>,
  'defaultValue' | 'onSubmit' | 'value'
> & {
  /** Single (radio) or multiple (checkbox) choice. */
  selectionMode?: QuestionSelectionMode;
  /** Controlled value. */
  value?: QuestionValue;
  /** Initial value when uncontrolled. */
  defaultValue?: QuestionValue;
  /** Fires on every change of the picked options or the text. */
  onValueChange?: (value: QuestionValue) => void;
  /** Fires with the answer when it is sent. */
  onSubmit?: (
    response: QuestionResponse,
    event?: React.FormEvent<HTMLFormElement>,
  ) => void | Promise<void>;
  /** Fewest options to pick (multiple). */
  min?: number;
  /** Most options to pick (multiple). */
  max?: number;
  /** When false an empty answer can be sent. Default true. */
  required?: boolean;
  /** Send as soon as an option is picked (single). */
  submitOnSelect?: boolean;
  /** Shortcut keys shown on the options. Default `letters`. */
  shortcuts?: QuestionShortcuts;
  /** Disables every option, the text and the send action. */
  disabled?: boolean;
};

function Question({
  className,
  selectionMode = 'single',
  value: controlledValue,
  defaultValue = EMPTY_QUESTION_VALUE,
  onValueChange,
  onSubmit,
  min,
  max,
  required = true,
  submitOnSelect = false,
  shortcuts = 'letters',
  disabled = false,
  onKeyDown,
  onKeyDownCapture,
  onKeyUpCapture,
  children,
  ...props
}: QuestionProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const value = controlledValue ?? internalValue;
  const valueRef = React.useRef(value);
  valueRef.current = value;
  const formRef = React.useRef<HTMLFormElement>(null);
  const arrowKeyRef = React.useRef(false);
  const id = React.useId();
  const rules = React.useMemo(
    () => ({ selectionMode, min, max, required }),
    [selectionMode, min, max, required],
  );

  const setValue = React.useCallback(
    (next: QuestionValue) => {
      valueRef.current = next;
      if (controlledValue === undefined) setInternalValue(next);
      onValueChange?.(next);
    },
    [controlledValue, onValueChange],
  );

  const submitWith = React.useCallback(
    (next: QuestionValue, event?: React.FormEvent<HTMLFormElement>) => {
      if (disabled || !canSubmit(next, rules)) return;
      void onSubmit?.(toResponse(next), event);
    },
    [disabled, onSubmit, rules],
  );

  const select = React.useCallback(
    (optionValue: string) =>
      setValue(selectValue(valueRef.current, optionValue, rules)),
    [rules, setValue],
  );

  const setText = React.useCallback(
    (text: string) =>
      setValue(setTextValue(valueRef.current, text, selectionMode)),
    [selectionMode, setValue],
  );

  const handleKeyDown = (event: React.KeyboardEvent<HTMLFormElement>) => {
    onKeyDown?.(event);
    if (disabled) return;
    const target = event.target as HTMLElement;
    const role = target.getAttribute('role');
    const onControl = role === 'radio' || role === 'checkbox';

    if (event.key === 'Enter' && onControl) {
      event.preventDefault();
      // Enter on a row sends; in submitOnSelect it also picks that row.
      if (submitOnSelect && selectionMode === 'single') {
        const v = target.closest<HTMLElement>('[data-slot=question-option]')
          ?.dataset['value'];
        if (v) {
          const next = selectValue(valueRef.current, v, rules);
          setValue(next);
          submitWith(next);
          return;
        }
      }
      submitWith(valueRef.current);
      return;
    }

    if (event.defaultPrevented || !isShortcutEvent(event.nativeEvent)) return;
    const index = shortcutIndex(event.key, shortcuts);
    if (index < 0) return;
    const rows = formRef.current?.querySelectorAll<HTMLElement>(
      '[data-slot=question-option]',
    );
    const row = rows?.[index];
    if (!row || row.dataset['disabled'] === 'true') return;
    const optionValue = row.dataset['value'];
    if (!optionValue) return;
    event.preventDefault();
    const next = selectValue(valueRef.current, optionValue, rules);
    setValue(next);
    row.querySelector<HTMLElement>('[role=radio],[role=checkbox]')?.focus();
    if (submitOnSelect && selectionMode === 'single') submitWith(next);
  };

  const ctx = React.useMemo<QuestionContextValue>(
    () => ({
      value,
      selectionMode,
      shortcuts,
      submitOnSelect: submitOnSelect && selectionMode === 'single',
      disabled,
      min,
      max,
      canSubmit: !disabled && canSubmit(value, rules),
      promptId: `${id}-prompt`,
      descriptionId: `${id}-description`,
      select,
      setText,
      submitWith,
      arrowKeyRef,
    }),
    [
      value,
      selectionMode,
      shortcuts,
      submitOnSelect,
      disabled,
      min,
      max,
      rules,
      id,
      select,
      setText,
      submitWith,
    ],
  );

  return (
    <QuestionContext.Provider value={ctx}>
      <form
        ref={formRef}
        data-slot="question"
        data-selection-mode={selectionMode}
        data-disabled={disabled ? 'true' : undefined}
        aria-labelledby={`${id}-prompt`}
        // Focusable by click (not by Tab), so a click anywhere on the card
        // lets its shortcut keys work.
        tabIndex={-1}
        className={cn(
          'flex w-full flex-col gap-4 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-border outline-none',
          className,
        )}
        onSubmit={(event) => {
          event.preventDefault();
          submitWith(valueRef.current, event);
        }}
        onKeyDown={handleKeyDown}
        onKeyDownCapture={(event) => {
          onKeyDownCapture?.(event);
          if (isArrowKey(event.key)) arrowKeyRef.current = true;
        }}
        onKeyUpCapture={(event) => {
          onKeyUpCapture?.(event);
          arrowKeyRef.current = false;
        }}
        {...props}
      >
        {children}
      </form>
    </QuestionContext.Provider>
  );
}

function QuestionHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="question-header"
      className={cn('flex flex-col gap-1', className)}
      {...props}
    />
  );
}

function QuestionPrompt({ className, ...props }: React.ComponentProps<'p'>) {
  const { promptId } = useQuestion('QuestionPrompt');
  return (
    <p
      id={promptId}
      data-slot="question-prompt"
      className={cn('text-base leading-snug font-semibold', className)}
      {...props}
    />
  );
}

function QuestionDescription({
  className,
  ...props
}: React.ComponentProps<'p'>) {
  const { descriptionId } = useQuestion('QuestionDescription');
  return (
    <p
      id={descriptionId}
      data-slot="question-description"
      className={cn('text-sm text-muted-foreground', className)}
      {...props}
    />
  );
}

export type QuestionOptionsProps = React.ComponentProps<'div'>;

/**
 * The options: a radio group (single) or a group of checkboxes (multiple),
 * named by the prompt.
 */
function QuestionOptions({ className, ...props }: QuestionOptionsProps) {
  const q = useQuestion('QuestionOptions');
  const shared = {
    'data-slot': 'question-options',
    'aria-labelledby': q.promptId,
    className: cn('flex flex-col gap-1', className),
  };
  if (q.selectionMode === 'single') {
    return (
      <RadioGroup
        {...shared}
        value={q.value.selectedValues[0] ?? ''}
        onValueChange={q.select}
        disabled={q.disabled}
        {...(props as React.ComponentProps<typeof RadioGroup>)}
      />
    );
  }
  return <div role="group" {...shared} {...props} />;
}

export type QuestionOptionProps = Omit<
  React.ComponentProps<'label'>,
  'children'
> & {
  /** The value this option sends. */
  value: string;
  /** Title of the option. Falls back to `children`, then `value`. */
  label?: React.ReactNode;
  /** Secondary line under the title. */
  description?: React.ReactNode;
  /** Marks the suggested option with a badge. */
  recommended?: boolean;
  /** Text of the recommended badge. Default `Recommended`. */
  recommendedLabel?: React.ReactNode;
  /** Disables just this option. */
  disabled?: boolean;
  children?: React.ReactNode;
};

function QuestionOption({
  className,
  value,
  label,
  description,
  recommended = false,
  recommendedLabel = 'Recommended',
  disabled: optionDisabled = false,
  children,
  ...props
}: QuestionOptionProps) {
  const q = useQuestion('QuestionOption');
  const ref = React.useRef<HTMLLabelElement>(null);
  const [index, setIndex] = React.useState(-1);
  const id = React.useId();
  const checked = q.value.selectedValues.includes(value);
  const blockedByMax = !checked && isAtMax(q.value.selectedValues, q);
  const disabled = q.disabled || optionDisabled || blockedByMax;
  const key = shortcutLabel(index, q.shortcuts);

  React.useLayoutEffect(() => {
    const el = ref.current;
    const group = el?.closest('[data-slot=question]');
    if (!el || !group) return;
    setIndex(
      Array.from(group.querySelectorAll('[data-slot=question-option]')).indexOf(
        el,
      ),
    );
  });

  const controlProps = {
    id: `${id}-control`,
    disabled,
    'aria-labelledby': `${id}-label`,
    'aria-describedby': description ? `${id}-description` : undefined,
  };

  return (
    <label
      ref={ref}
      htmlFor={controlProps.id}
      data-slot="question-option"
      data-value={value}
      data-state={checked ? 'checked' : 'unchecked'}
      data-recommended={recommended ? '' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      className={cn(
        'group/question-option flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
        'hover:bg-accent data-[state=checked]:bg-accent',
        'has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
        'data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50 data-[disabled=true]:hover:bg-transparent',
        className,
      )}
      {...props}
    >
      {key && (
        <kbd
          data-slot="question-option-key"
          aria-hidden="true"
          className="grid size-7 shrink-0 place-items-center rounded-md bg-muted font-sans text-xs font-medium text-muted-foreground group-data-[state=checked]/question-option:bg-primary group-data-[state=checked]/question-option:text-primary-foreground"
        >
          {key}
        </kbd>
      )}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-2">
          <span
            id={`${id}-label`}
            data-slot="question-option-label"
            className="text-sm font-medium"
          >
            {label ?? children ?? value}
          </span>
          {recommended && (
            <span
              data-slot="question-option-badge"
              className="inline-flex items-center rounded-full border border-border px-2 py-0 text-xs font-medium text-foreground"
            >
              {recommendedLabel}
            </span>
          )}
        </span>
        {description && (
          <span
            id={`${id}-description`}
            data-slot="question-option-description"
            className="text-sm text-muted-foreground"
          >
            {description}
          </span>
        )}
      </span>
      {q.selectionMode === 'single' ? (
        <>
          <RadioGroupItem
            {...controlProps}
            value={value}
            className={cn(q.submitOnSelect && 'sr-only size-px')}
            onClick={() => {
              // Arrow keys select as they move: only a real pick sends.
              if (q.submitOnSelect && !q.arrowKeyRef.current) {
                q.submitWith(
                  selectValue(q.value, value, { selectionMode: 'single' }),
                );
              }
            }}
          />
          {q.submitOnSelect && (
            <ArrowRightIcon
              aria-hidden="true"
              data-slot="question-option-arrow"
              className="size-4 shrink-0 text-muted-foreground"
            />
          )}
        </>
      ) : (
        <Checkbox
          {...controlProps}
          checked={checked}
          onCheckedChange={() => q.select(value)}
        />
      )}
    </label>
  );
}

export type QuestionOtherProps = Omit<
  React.ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange'
> & {
  /** Content after the field, such as `<QuestionSubmit size="icon-sm" />`. */
  children?: React.ReactNode;
  /** Classes of the row around the field. */
  containerClassName?: string;
};

/**
 * The free-text row under the options ("Other"). In single choice the text
 * replaces the picked option; in multiple choice it adds to it. Enter sends.
 */
function QuestionOther({
  className,
  containerClassName,
  placeholder = 'Type another answer',
  children,
  ...props
}: QuestionOtherProps) {
  const q = useQuestion('QuestionOther');
  return (
    <div
      data-slot="question-other"
      data-state={q.value.text.trim() ? 'filled' : 'empty'}
      className={cn(
        'flex items-center gap-2 rounded-lg bg-field py-1.5 pr-1.5 pl-3 transition-[box-shadow] has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50',
        q.disabled && 'opacity-50',
        containerClassName,
      )}
    >
      <PencilIcon
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground"
      />
      <input
        data-slot="question-other-input"
        aria-labelledby={q.promptId}
        disabled={q.disabled}
        value={q.value.text}
        placeholder={placeholder}
        onChange={(event) => q.setText(event.currentTarget.value)}
        className={cn(
          'h-8 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm',
          className,
        )}
        {...props}
      />
      {children}
    </div>
  );
}

export type QuestionInputProps = Omit<
  React.ComponentProps<'textarea'>,
  'value' | 'defaultValue' | 'onChange'
> & {
  /** One line (`short`, Enter sends) or several (`long`). Default `long`. */
  variant?: 'short' | 'long';
};

/** A text-only answer, for an open question. */
function QuestionInput({
  className,
  variant = 'long',
  ...props
}: QuestionInputProps) {
  const q = useQuestion('QuestionInput');
  const shared = {
    'data-slot': 'question-input',
    'aria-labelledby': q.promptId,
    disabled: q.disabled,
    value: q.value.text,
  };
  const fieldClass =
    'w-full rounded-sm border border-transparent bg-field px-3 text-base transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm';
  if (variant === 'short') {
    return (
      <input
        {...shared}
        onChange={(event) => q.setText(event.currentTarget.value)}
        className={cn('h-9', fieldClass, className)}
        {...(props as React.ComponentProps<'input'>)}
      />
    );
  }
  return (
    <textarea
      {...shared}
      onChange={(event) => q.setText(event.currentTarget.value)}
      className={cn(
        'field-sizing-content min-h-20 max-h-64 py-2',
        fieldClass,
        className,
      )}
      {...props}
    />
  );
}

function QuestionActions({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="question-actions"
      className={cn('flex items-center justify-end gap-2', className)}
      {...props}
    />
  );
}

export type QuestionSubmitProps = React.ComponentProps<typeof Button>;

/**
 * Sends the answer. Disabled until the answer meets the rules. With an icon
 * size and no children it shows the Enter icon.
 */
function QuestionSubmit({
  children,
  disabled,
  size,
  ...props
}: QuestionSubmitProps) {
  const q = useQuestion('QuestionSubmit');
  const iconOnly = typeof size === 'string' && size.startsWith('icon');
  return (
    <Button
      type="submit"
      data-slot="question-submit"
      size={size}
      disabled={disabled || !q.canSubmit}
      aria-label={iconOnly && !children ? 'Send' : undefined}
      {...props}
    >
      {children ?? (iconOnly ? <CornerDownLeftIcon /> : 'Send')}
    </Button>
  );
}

export type QuestionReceiptProps = React.ComponentProps<'div'> & {
  /** The question that was asked. */
  prompt: React.ReactNode;
  /** The answer, as people read it. */
  answer: React.ReactNode;
};

/** The question after it was answered: the prompt and the answer, compact. */
function QuestionReceipt({
  className,
  prompt,
  answer,
  ...props
}: QuestionReceiptProps) {
  return (
    <div
      data-slot="question-receipt"
      className={cn(
        'flex flex-col gap-0.5 rounded-xl bg-card px-4 py-3 text-card-foreground ring-1 ring-border',
        className,
      )}
      {...props}
    >
      <span className="text-sm text-muted-foreground">{prompt}</span>
      <span className="text-sm font-medium">{answer}</span>
    </div>
  );
}

export {
  Question,
  QuestionActions,
  QuestionDescription,
  QuestionHeader,
  QuestionInput,
  QuestionOption,
  QuestionOptions,
  QuestionOther,
  QuestionPrompt,
  QuestionReceipt,
  QuestionSubmit,
};
