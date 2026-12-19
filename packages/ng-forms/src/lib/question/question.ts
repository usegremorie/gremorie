import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  model,
  output,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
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
import { BrnRadioGroup } from '@spartan-ng/brain/radio-group';
import { Button, cn } from '@gremorie/ng-core';

import { Checkbox } from '../checkbox/checkbox';
import { RadioGroupItem } from '../radio-group/radio-group';

export type {
  QuestionResponse,
  QuestionSelectionMode,
  QuestionShortcuts,
  QuestionValue,
} from '@gremorie/headless/question';

let nextId = 0;

/**
 * Question - a question with options, an optional free-text answer and a send
 * action. Mirrors React `Question` from `@gremorie/rx-forms`; the logic is
 * shared through `@gremorie/headless/question`.
 *
 * Single choice is the brain radio group (`gr-radio-group-item`, native radios:
 * arrows move and select); multiple choice is `gr-checkbox`, with `min` and
 * `max`. Each option is a `<label>` row with a shortcut key (A, B, C or 1, 2,
 * 3), a title, an optional "recommended" badge and a description.
 *
 * `submitOnSelect` sends as soon as an option is clicked, picked with Space or
 * Enter, or pressed by its shortcut. Arrows only move.
 *
 * ## React → Angular mapping
 *
 * - `Question` → `gr-question` (renders the `<form>`); `value` →
 *   `[(value)]`; `onSubmit` → `(answer)`.
 * - `QuestionHeader`, `QuestionPrompt`, `QuestionDescription`,
 *   `QuestionOptions`, `QuestionOption`, `QuestionOther`, `QuestionInput`,
 *   `QuestionActions`, `QuestionSubmit`, `QuestionReceipt` → `gr-question-*`.
 *
 * @example
 * ```html
 * <gr-question submitOnSelect (answer)="send($event)">
 *   <gr-question-header><gr-question-prompt>Which browser?</gr-question-prompt></gr-question-header>
 *   <gr-question-options>
 *     <gr-question-option value="b1" label="Browser 1" recommended />
 *   </gr-question-options>
 *   <gr-question-other />
 * </gr-question>
 * ```
 */
@Component({
  selector: 'gr-question',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <form
      #form
      data-slot="question"
      [attr.data-selection-mode]="selectionMode()"
      [attr.data-disabled]="disabled() ? 'true' : null"
      [attr.aria-labelledby]="promptId"
      tabindex="-1"
      [class]="formClass()"
      (submit)="onFormSubmit($event)"
      (keydown)="onKeyDown($event)"
      (keyup)="arrowKey = false"
    >
      <ng-content />
    </form>
  `,
})
export class Question {
  /** Single (radio) or multiple (checkbox) choice. */
  readonly selectionMode = input<QuestionSelectionMode>('single');
  /** Picked options and text. Two-way: `[(value)]`. */
  readonly value = model<QuestionValue>(EMPTY_QUESTION_VALUE);
  /** Fewest options to pick (multiple). */
  readonly min = input<number | undefined>(undefined);
  /** Most options to pick (multiple). */
  readonly max = input<number | undefined>(undefined);
  /** When false an empty answer can be sent. */
  readonly required = input(true, { transform: booleanAttribute });
  /** Send as soon as an option is picked (single). */
  readonly submitOnSelect = input(false, { transform: booleanAttribute });
  /** Shortcut keys shown on the options. */
  readonly shortcuts = input<QuestionShortcuts>('letters');
  /** Disables every option, the text and the send action. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Extra classes merged onto the form. Mirrors React `className`. */
  readonly class = input<string>('');

  /** Fires with the answer when it is sent. Mirrors React `onSubmit`. */
  readonly answer = output<QuestionResponse>();

  readonly promptId = `gr-question-${++nextId}-prompt`;
  readonly descriptionId = `gr-question-${nextId}-description`;

  /** Options in content order, for the shortcut keys. */
  readonly options = contentChildren(
    forwardRef(() => QuestionOption),
    { descendants: true },
  );

  /** True while an arrow key is down: arrows select as they move. */
  arrowKey = false;

  readonly rules = computed(() => ({
    selectionMode: this.selectionMode(),
    min: this.min(),
    max: this.max(),
    required: this.required(),
  }));

  readonly autoSubmit = computed(
    () => this.submitOnSelect() && this.selectionMode() === 'single',
  );

  readonly canSubmit = computed(
    () => !this.disabled() && canSubmit(this.value(), this.rules()),
  );

  protected readonly formClass = computed(() =>
    cn(
      'flex w-full flex-col gap-4 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-border outline-none',
      this.class(),
    ),
  );

  constructor() {
    const host = inject(ElementRef<HTMLElement>);
    const destroyRef = inject(DestroyRef);
    // Capture phase: the flag must be up before the radio reacts to the key.
    afterNextRender(() => {
      const form = (host.nativeElement as HTMLElement).querySelector('form');
      if (!form) return;
      const onKey = (e: KeyboardEvent) => {
        if (isArrowKey(e.key)) this.arrowKey = true;
      };
      form.addEventListener('keydown', onKey, true);
      destroyRef.onDestroy(() =>
        form.removeEventListener('keydown', onKey, true),
      );
    });
  }

  select(optionValue: string): void {
    this.value.set(selectValue(this.value(), optionValue, this.rules()));
  }

  setText(text: string): void {
    this.value.set(setTextValue(this.value(), text, this.selectionMode()));
  }

  /** Send `next` if it meets the rules. */
  submitWith(next: QuestionValue): void {
    if (this.disabled() || !canSubmit(next, this.rules())) return;
    this.answer.emit(toResponse(next));
  }

  /** Pick an option and send it (submitOnSelect). */
  pickAndSubmit(optionValue: string): void {
    const next = selectValue(this.value(), optionValue, this.rules());
    this.value.set(next);
    this.submitWith(next);
  }

  protected onFormSubmit(event: Event): void {
    event.preventDefault();
    this.submitWith(this.value());
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    const target = event.target as HTMLElement;
    const isRadio =
      target.tagName === 'INPUT' &&
      (target as HTMLInputElement).type === 'radio';
    const onControl = isRadio || target.getAttribute('role') === 'checkbox';
    const row = target.closest<HTMLElement>('[data-slot=question-option]');

    if (
      onControl &&
      (event.key === 'Enter' || (event.key === ' ' && isRadio))
    ) {
      const v = row?.dataset['value'];
      if (this.autoSubmit() && v) {
        event.preventDefault();
        this.pickAndSubmit(v);
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        this.submitWith(this.value());
      }
      return;
    }

    if (event.defaultPrevented || !isShortcutEvent(event)) return;
    const index = shortcutIndex(event.key, this.shortcuts());
    const option = this.options()[index];
    if (!option || option.isDisabled()) return;
    event.preventDefault();
    if (this.autoSubmit()) this.pickAndSubmit(option.value());
    else this.select(option.value());
    option.focus();
  }
}

/** Groups the prompt and the description. */
@Component({
  selector: 'gr-question-header',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'question-header', '[class]': 'hostClass()' },
  template: `<ng-content />`,
})
export class QuestionHeader {
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn('flex flex-col gap-1', this.class()),
  );
}

/** The question. Names the options. */
@Component({
  selector: 'gr-question-prompt',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'question-prompt',
    '[id]': 'question.promptId',
    '[class]': 'hostClass()',
  },
  template: `<ng-content />`,
})
export class QuestionPrompt {
  readonly class = input<string>('');
  protected readonly question = inject(Question);
  protected readonly hostClass = computed(() =>
    cn('block text-base leading-snug font-semibold', this.class()),
  );
}

/** Context under the question. */
@Component({
  selector: 'gr-question-description',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'question-description',
    '[id]': 'question.descriptionId',
    '[class]': 'hostClass()',
  },
  template: `<ng-content />`,
})
export class QuestionDescription {
  readonly class = input<string>('');
  protected readonly question = inject(Question);
  protected readonly hostClass = computed(() =>
    cn('block text-sm text-muted-foreground', this.class()),
  );
}

/**
 * The options: a radio group (single, the brain `BrnRadioGroup` on the host,
 * like `gr-radio-group`) or a group of checkboxes (multiple).
 */
@Component({
  selector: 'gr-question-options',
  standalone: true,
  hostDirectives: [BrnRadioGroup],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'question-options',
    '[attr.role]':
      "question.selectionMode() === 'single' ? 'radiogroup' : 'group'",
    '[attr.aria-labelledby]': 'question.promptId',
    '[class]': 'hostClass()',
  },
  template: `<ng-content />`,
})
export class QuestionOptions {
  readonly class = input<string>('');
  protected readonly question = inject(Question);
  private readonly group = inject(BrnRadioGroup);
  protected readonly hostClass = computed(() =>
    cn('flex flex-col gap-1', this.class()),
  );

  constructor() {
    effect(() => {
      const picked = this.question.value().selectedValues[0];
      const disabled = this.question.disabled();
      untracked(() => {
        if (this.question.selectionMode() !== 'single') return;
        if (this.group.value() !== picked) this.group.value.set(picked);
        this.group.disabledState.set(disabled);
      });
    });
    this.group.valueChange.subscribe((v: unknown) => {
      if (typeof v === 'string') this.question.select(v);
    });
  }
}

/** One option: a label row around the radio or checkbox. */
@Component({
  selector: 'gr-question-option',
  standalone: true,
  imports: [RadioGroupItem, Checkbox],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  // The row is a <label>: the keyboard reaches the radio or checkbox inside
  // it, so the click handler only adds the pointer pick of submitOnSelect.
  template: `
    <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events, @angular-eslint/template/interactive-supports-focus -->
    <label
      [attr.for]="controlId"
      data-slot="question-option"
      [attr.data-value]="value()"
      [attr.data-state]="checked() ? 'checked' : 'unchecked'"
      [attr.data-recommended]="recommended() ? '' : null"
      [attr.data-disabled]="isDisabled() ? 'true' : null"
      [class]="rowClass()"
      (click)="onRowClick($event)"
    >
      @if (key(); as k) {
        <kbd
          data-slot="question-option-key"
          aria-hidden="true"
          class="grid size-7 shrink-0 place-items-center rounded-md bg-muted font-sans text-xs font-medium text-muted-foreground group-data-[state=checked]/question-option:bg-primary group-data-[state=checked]/question-option:text-primary-foreground"
          >{{ k }}</kbd
        >
      }
      <span class="flex min-w-0 flex-1 flex-col gap-0.5">
        <span class="flex flex-wrap items-center gap-2">
          <span
            [id]="labelId"
            data-slot="question-option-label"
            class="text-sm font-medium"
            >{{ label() }}<ng-content
          /></span>
          @if (recommended()) {
            <span
              data-slot="question-option-badge"
              class="inline-flex items-center rounded-full border border-border px-2 py-0 text-xs font-medium text-foreground"
              >{{ recommendedLabel() }}</span
            >
          }
        </span>
        @if (description()) {
          <span
            [id]="descriptionId"
            data-slot="question-option-description"
            class="text-sm text-muted-foreground"
            >{{ description() }}</span
          >
        }
      </span>
      @if (question.selectionMode() === 'single') {
        <gr-radio-group-item
          [value]="value()"
          [id]="controlId"
          [disabled]="isDisabled()"
          [ariaLabelledby]="labelId"
          [ariaDescribedby]="description() ? descriptionId : ''"
          [class]="question.autoSubmit() ? 'sr-only size-px' : ''"
        />
        @if (question.autoSubmit()) {
          <svg
            data-slot="question-option-arrow"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          >
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        }
      } @else {
        <gr-checkbox
          [checked]="checked()"
          (checkedChange)="onCheckedChange()"
          [id]="controlId"
          [disabled]="isDisabled()"
          [ariaLabelledby]="labelId"
          [ariaDescribedby]="description() ? descriptionId : ''"
        />
      }
    </label>
  `,
})
export class QuestionOption {
  /** The value this option sends. */
  readonly value = input.required<string>();
  /** Title of the option. Projected content is appended to it. */
  readonly label = input<string>('');
  /** Secondary line under the title. */
  readonly description = input<string>('');
  /** Marks the suggested option with a badge. */
  readonly recommended = input(false, { transform: booleanAttribute });
  /** Text of the recommended badge. */
  readonly recommendedLabel = input<string>('Recommended');
  /** Disables just this option. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Extra classes merged onto the row. Mirrors React `className`. */
  readonly class = input<string>('');

  protected readonly question = inject(Question);
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly uid = `gr-question-option-${++nextId}`;
  protected readonly controlId = `${this.uid}-control`;
  protected readonly labelId = `${this.uid}-label`;
  protected readonly descriptionId = `${this.uid}-description`;

  protected readonly checked = computed(() =>
    this.question.value().selectedValues.includes(this.value()),
  );

  readonly isDisabled = computed(
    () =>
      this.question.disabled() ||
      this.disabled() ||
      (!this.checked() &&
        isAtMax(this.question.value().selectedValues, this.question.rules())),
  );

  protected readonly key = computed(() =>
    shortcutLabel(
      this.question.options().indexOf(this),
      this.question.shortcuts(),
    ),
  );

  protected readonly rowClass = computed(() =>
    cn(
      'group/question-option flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-colors',
      'hover:bg-accent data-[state=checked]:bg-accent',
      'has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50',
      'data-[disabled=true]:cursor-not-allowed data-[disabled=true]:opacity-50 data-[disabled=true]:hover:bg-transparent',
      this.class(),
    ),
  );

  /** Move focus to the control. */
  focus(): void {
    (this.host.nativeElement as HTMLElement)
      .querySelector<HTMLElement>('input[type=radio],[role=checkbox]')
      ?.focus();
  }

  /**
   * A pointer click on the row. Keyboard picks reach the control, not the
   * row, so arrows never send from here.
   */
  protected onRowClick(event: Event): void {
    if (this.isDisabled() || !this.question.autoSubmit()) return;
    if (this.question.arrowKey) return;
    // The pick is made here; stop the label from also clicking the radio,
    // which would write into the next step of a flow.
    event.preventDefault();
    this.question.pickAndSubmit(this.value());
  }

  protected onCheckedChange(): void {
    this.question.select(this.value());
  }
}

/**
 * The free-text row under the options ("Other"). In single choice the text
 * replaces the picked option; in multiple choice it adds to it. Enter sends.
 */
@Component({
  selector: 'gr-question-other',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    <div
      data-slot="question-other"
      [attr.data-state]="filled() ? 'filled' : 'empty'"
      [class]="containerClass()"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      >
        <path
          d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
        />
        <path d="m15 5 4 4" />
      </svg>
      <input
        data-slot="question-other-input"
        [attr.aria-labelledby]="question.promptId"
        [disabled]="question.disabled()"
        [value]="question.value().text"
        [attr.placeholder]="placeholder()"
        (input)="question.setText($any($event.target).value)"
        [class]="inputClass()"
      />
      <ng-content />
    </div>
  `,
})
export class QuestionOther {
  readonly placeholder = input<string>('Type another answer');
  /** Classes of the input. Mirrors React `className`. */
  readonly class = input<string>('');
  /** Classes of the row. Mirrors React `containerClassName`. */
  readonly containerClassName = input<string>('');
  protected readonly question = inject(Question);
  protected readonly filled = computed(
    () => this.question.value().text.trim().length > 0,
  );
  protected readonly containerClass = computed(() =>
    cn(
      'flex items-center gap-2 rounded-lg bg-field py-1.5 pr-1.5 pl-3 transition-[box-shadow] has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50',
      this.question.disabled() && 'opacity-50',
      this.containerClassName(),
    ),
  );
  protected readonly inputClass = computed(() =>
    cn(
      'h-8 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed md:text-sm',
      this.class(),
    ),
  );
}

const FIELD_CLASS =
  'w-full rounded-sm border border-transparent bg-field px-3 text-base transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm';

/** A text-only answer, for an open question. */
@Component({
  selector: 'gr-question-input',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents' },
  template: `
    @if (variant() === 'short') {
      <input
        data-slot="question-input"
        [attr.aria-labelledby]="question.promptId"
        [attr.placeholder]="placeholder() || null"
        [disabled]="question.disabled()"
        [value]="question.value().text"
        (input)="question.setText($any($event.target).value)"
        [class]="shortClass()"
      />
    } @else {
      <textarea
        data-slot="question-input"
        [attr.aria-labelledby]="question.promptId"
        [attr.placeholder]="placeholder() || null"
        [disabled]="question.disabled()"
        [value]="question.value().text"
        (input)="question.setText($any($event.target).value)"
        [class]="longClass()"
      ></textarea>
    }
  `,
})
export class QuestionInput {
  /** One line (`short`, Enter sends) or several (`long`). */
  readonly variant = input<'short' | 'long'>('long');
  readonly placeholder = input<string>('');
  readonly class = input<string>('');
  protected readonly question = inject(Question);
  protected readonly shortClass = computed(() =>
    cn('h-9', FIELD_CLASS, this.class()),
  );
  protected readonly longClass = computed(() =>
    cn(
      'field-sizing-content min-h-20 max-h-64 py-2',
      FIELD_CLASS,
      this.class(),
    ),
  );
}

/** Row of actions at the bottom. */
@Component({
  selector: 'gr-question-actions',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'question-actions', '[class]': 'hostClass()' },
  template: `<ng-content />`,
})
export class QuestionActions {
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn('flex items-center justify-end gap-2', this.class()),
  );
}

/**
 * Sends the answer. Disabled until the answer meets the rules. With the icon
 * size and no content it shows the Enter icon.
 */
@Component({
  selector: 'gr-question-submit',
  standalone: true,
  imports: [Button],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'contents', 'data-slot': 'question-submit' },
  template: `
    <ai-button
      type="submit"
      [variant]="variant()"
      [size]="size()"
      [disabled]="disabled() || !question.canSubmit()"
      [ariaLabel]="size() === 'icon' ? ariaLabel() || 'Send' : ariaLabel()"
      [class]="class()"
    >
      <ng-content>
        @if (size() === 'icon') {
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
            <path d="M20 4v7a4 4 0 0 1-4 4H4" />
            <path d="m9 10-5 5 5 5" />
          </svg>
        } @else {
          Send
        }
      </ng-content>
    </ai-button>
  `,
})
export class QuestionSubmit {
  readonly variant = input<'default' | 'secondary' | 'outline' | 'ghost'>(
    'default',
  );
  readonly size = input<'default' | 'sm' | 'lg' | 'icon'>('default');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input<string>('');
  readonly class = input<string>('');
  protected readonly question = inject(Question);
}

/** The question after it was answered: the prompt and the answer, compact. */
@Component({
  selector: 'gr-question-receipt',
  standalone: true,
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'data-slot': 'question-receipt', '[class]': 'hostClass()' },
  template: `
    <span class="text-sm text-muted-foreground">{{ prompt() }}</span>
    <span class="text-sm font-medium">{{ answer() }}</span>
  `,
})
export class QuestionReceipt {
  readonly prompt = input.required<string>();
  readonly answer = input.required<string>();
  readonly class = input<string>('');
  protected readonly hostClass = computed(() =>
    cn(
      'flex flex-col gap-0.5 rounded-xl bg-card px-4 py-3 text-card-foreground ring-1 ring-border',
      this.class(),
    ),
  );
}

export const QUESTION_IMPORTS = [
  Question,
  QuestionHeader,
  QuestionPrompt,
  QuestionDescription,
  QuestionOptions,
  QuestionOption,
  QuestionOther,
  QuestionInput,
  QuestionActions,
  QuestionSubmit,
  QuestionReceipt,
] as const;
