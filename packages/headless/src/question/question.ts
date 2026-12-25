/**
 * Question logic shared by the React and Angular editions: selection with
 * single or multiple choice, the min/max rule, when an answer can be sent,
 * the letter or number shortcuts, and the step navigation of a question flow.
 */

export type QuestionSelectionMode = 'single' | 'multiple';

export type QuestionShortcuts = 'letters' | 'numbers' | 'none';

/** What the person answered. `text` is absent when nothing was typed. */
export interface QuestionResponse {
  selectedValues: readonly string[];
  text?: string;
}

/** Live value of a question while it is being answered. */
export interface QuestionValue {
  selectedValues: readonly string[];
  text: string;
}

export const EMPTY_QUESTION_VALUE: QuestionValue = {
  selectedValues: [],
  text: '',
};

export interface QuestionRules {
  selectionMode: QuestionSelectionMode;
  /** Fewest options to pick (multiple). */
  min?: number;
  /** Most options to pick (multiple). */
  max?: number;
  /** When false an empty answer can be sent (to skip). Default true. */
  required?: boolean;
}

/**
 * Pick or unpick an option. Single replaces the choice (a radio does not
 * unpick itself); multiple toggles and stops at `max`.
 */
export function toggleValue(
  current: readonly string[],
  value: string,
  rules: Pick<QuestionRules, 'selectionMode' | 'max'>,
): readonly string[] {
  if (rules.selectionMode === 'single') return [value];
  if (current.includes(value)) return current.filter((v) => v !== value);
  if (rules.max !== undefined && current.length >= rules.max) return current;
  return [...current, value];
}

/**
 * The value after the free text changes. In single choice the text is the
 * answer, so typing clears the picked option; in multiple choice both add up.
 */
export function setText(
  current: QuestionValue,
  text: string,
  selectionMode: QuestionSelectionMode,
): QuestionValue {
  if (selectionMode === 'single' && text.trim().length > 0) {
    return { selectedValues: [], text };
  }
  return { ...current, text };
}

/**
 * The value after an option is picked. In single choice picking an option
 * clears the free text, so only one answer is sent.
 */
export function selectValue(
  current: QuestionValue,
  value: string,
  rules: Pick<QuestionRules, 'selectionMode' | 'max'>,
): QuestionValue {
  const selectedValues = toggleValue(current.selectedValues, value, rules);
  if (rules.selectionMode === 'single') return { selectedValues, text: '' };
  return { ...current, selectedValues };
}

/** True when `max` is reached and an unpicked option can no longer be added. */
export function isAtMax(
  selected: readonly string[],
  rules: Pick<QuestionRules, 'selectionMode' | 'max'>,
): boolean {
  return (
    rules.selectionMode === 'multiple' &&
    rules.max !== undefined &&
    selected.length >= rules.max
  );
}

/** Whether the answer can be sent under the rules. */
export function canSubmit(value: QuestionValue, rules: QuestionRules): boolean {
  const count = value.selectedValues.length;
  const hasText = value.text.trim().length > 0;
  if (count === 0 && !hasText) return rules.required === false;
  if (rules.selectionMode === 'multiple') {
    // The "Other" text counts as one pick.
    const picks = count + (hasText ? 1 : 0);
    if (rules.min !== undefined && picks < rules.min) return false;
    if (rules.max !== undefined && count > rules.max) return false;
  }
  return true;
}

/** The answer to send: trimmed text, left out when empty. */
export function toResponse(value: QuestionValue): QuestionResponse {
  const text = value.text.trim();
  return text.length > 0
    ? { selectedValues: value.selectedValues, text }
    : { selectedValues: value.selectedValues };
}

/** The shortcut shown for the option at `index`: A, B, C… or 1, 2, 3… */
export function shortcutLabel(
  index: number,
  shortcuts: QuestionShortcuts,
): string | null {
  if (index < 0 || shortcuts === 'none') return null;
  if (shortcuts === 'numbers') return index < 9 ? String(index + 1) : null;
  return index < 26 ? String.fromCharCode(65 + index) : null;
}

/** The option index a pressed key points at, or -1. */
export function shortcutIndex(
  key: string,
  shortcuts: QuestionShortcuts,
): number {
  if (shortcuts === 'none' || key.length !== 1) return -1;
  if (shortcuts === 'numbers') {
    const n = Number(key);
    return Number.isInteger(n) && n >= 1 && n <= 9 ? n - 1 : -1;
  }
  const code = key.toUpperCase().charCodeAt(0);
  return code >= 65 && code <= 90 ? code - 65 : -1;
}

/**
 * Whether a keydown should be read as a shortcut: not while typing in a text
 * field, and not with a modifier (so browser and OS shortcuts keep working).
 */
export function isShortcutEvent(event: {
  key: string;
  target: EventTarget | null;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}): boolean {
  if (event.altKey || event.ctrlKey || event.metaKey) return false;
  const el = event.target as HTMLElement | null;
  if (!el || typeof el.tagName !== 'string') return true;
  const tag = el.tagName.toLowerCase();
  if (tag === 'textarea' || el.isContentEditable) return false;
  if (tag === 'input') {
    const type = (el as HTMLInputElement).type;
    return type === 'radio' || type === 'checkbox';
  }
  return true;
}

/** Arrow keys move inside a radio group and select as they go. */
export function isArrowKey(key: string): boolean {
  return (
    key === 'ArrowUp' ||
    key === 'ArrowDown' ||
    key === 'ArrowLeft' ||
    key === 'ArrowRight'
  );
}

// ---------------------------------------------------------------------------
// Question flow: one question at a time, survey style.
// ---------------------------------------------------------------------------

/** One option of a step. */
export interface QuestionOptionSpec {
  value: string;
  label: string;
  description?: string;
  recommended?: boolean;
  disabled?: boolean;
}

/**
 * One step of a flow. Serializable on purpose, so a model can write it as a
 * tool call and the flow draws it. A step with no options is a text question.
 */
export interface QuestionStep {
  id: string;
  prompt: string;
  description?: string;
  selectionMode?: QuestionSelectionMode;
  options?: readonly QuestionOptionSpec[];
  /** Adds the free-text "Other" row under the options. */
  allowOther?: boolean;
  /** Placeholder of the text row (or of the text question). */
  placeholder?: string;
  /** Text question: one line (`short`) or several (`long`). */
  textVariant?: 'short' | 'long';
  min?: number;
  max?: number;
  required?: boolean;
  /**
   * The next step. A step id, or a map from an option value to a step id
   * (`default` covers the rest). Absent: the next step in the list.
   */
  next?: string | Readonly<Record<string, string>>;
}

export type QuestionAnswers = Readonly<Record<string, QuestionResponse>>;

/** The rules of a step. */
export function stepRules(step: QuestionStep): QuestionRules {
  return {
    selectionMode: step.selectionMode ?? 'single',
    min: step.min,
    max: step.max,
    required: step.required,
  };
}

/** True when the step asks for text only. */
export function isTextStep(step: QuestionStep): boolean {
  return !step.options || step.options.length === 0;
}

/** The id of the step after `step`, or null when the flow ends. */
export function nextStepId(
  steps: readonly QuestionStep[],
  step: QuestionStep,
  response: QuestionResponse,
): string | null {
  const { next } = step;
  if (typeof next === 'string') return next;
  if (next) {
    for (const value of response.selectedValues) {
      if (next[value]) return next[value];
    }
    if (next['default']) return next['default'];
  }
  const index = steps.findIndex((s) => s.id === step.id);
  return index >= 0 && index < steps.length - 1 ? steps[index + 1].id : null;
}

/**
 * Progress of a flow from the path walked so far (`history`, step ids from the
 * first to the current). With branching the total is not known ahead, so the
 * estimate counts the steps that can still follow in list order.
 */
export function flowProgress(
  steps: readonly QuestionStep[],
  history: readonly string[],
): { current: number; total: number; ratio: number } {
  const currentId = history[history.length - 1];
  const index = steps.findIndex((s) => s.id === currentId);
  const remaining = index >= 0 ? steps.length - index - 1 : 0;
  const current = history.length;
  const total = Math.max(current + remaining, current);
  return { current, total, ratio: total === 0 ? 0 : (current - 1) / total };
}

/** A readable line for an answer: option labels, then the text. */
export function describeResponse(
  step: QuestionStep,
  response: QuestionResponse | undefined,
): string {
  if (!response) return '';
  const labels = response.selectedValues.map(
    (v) => step.options?.find((o) => o.value === v)?.label ?? v,
  );
  if (response.text) labels.push(response.text);
  return labels.join(', ');
}
