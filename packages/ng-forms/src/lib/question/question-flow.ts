import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  effect,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  TemplateRef,
  untracked,
  ViewEncapsulation,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  describeResponse,
  flowProgress,
  isTextStep,
  nextStepId,
  stepRules,
  type QuestionAnswers,
  type QuestionResponse,
  type QuestionShortcuts,
  type QuestionStep,
  type QuestionValue,
} from '@gremorie/headless/question';
import { Button, cn } from '@gremorie/ng-core';

import {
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
} from './question';

export type {
  QuestionAnswers,
  QuestionOptionSpec,
  QuestionStep,
} from '@gremorie/headless/question';

export interface QuestionFlowLabels {
  next?: string;
  finish?: string;
  back?: string;
  recommended?: string;
  other?: string;
  progress?: (current: number, total: number) => string;
}

/**
 * QuestionFlow - several questions, one at a time, survey style. Mirrors React
 * `QuestionFlow` from `@gremorie/rx-forms`. Single choice moves on as soon as
 * an option is picked; multiple choice and text move on with OK or Enter.
 * Steps can branch with `next`. Built on `gr-question`.
 *
 * React `completed` (render prop) → an `<ng-template #completed let-answers>`
 * projected inside `gr-question-flow`.
 *
 * @example
 * ```html
 * <gr-question-flow [steps]="steps" (complete)="save($event)" />
 * ```
 */
@Component({
  selector: 'gr-question-flow',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    Button,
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
  ],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    'data-slot': 'question-flow',
    '[attr.data-state]': "done() ? 'complete' : 'active'",
    '[class]': 'hostClass()',
  },
  template: `
    @if (showProgress()) {
      <div data-slot="question-flow-progress" class="flex items-center gap-3">
        <div
          role="progressbar"
          aria-valuemin="0"
          aria-valuemax="100"
          [attr.aria-valuenow]="percent()"
          [attr.aria-valuetext]="done() ? null : progressText()"
          class="h-1 flex-1 overflow-hidden rounded-full bg-muted"
        >
          <div
            class="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
            [style.width.%]="percent()"
          ></div>
        </div>
        @if (!done()) {
          <span class="text-xs text-muted-foreground tabular-nums">{{
            progressText()
          }}</span>
        }
      </div>
    }

    @if (done()) {
      @if (completedTpl(); as tpl) {
        <ng-container
          [ngTemplateOutlet]="tpl"
          [ngTemplateOutletContext]="{ $implicit: answers() }"
        />
      } @else {
        <div data-slot="question-flow-summary" class="flex flex-col gap-2">
          @for (item of summary(); track item.id) {
            <gr-question-receipt
              [prompt]="item.prompt"
              [answer]="item.answer"
            />
          }
        </div>
      }
    } @else {
      @for (s of currentStep(); track s.id) {
        <gr-question
          [attr.data-step]="s.id"
          [selectionMode]="rules().selectionMode"
          [min]="rules().min"
          [max]="rules().max"
          [required]="rules().required ?? true"
          [submitOnSelect]="autoAdvance()"
          [shortcuts]="shortcuts()"
          [(value)]="stepValue"
          (answer)="onAnswer(s, $event)"
        >
          <gr-question-header>
            <gr-question-prompt>{{ s.prompt }}</gr-question-prompt>
            @if (s.description) {
              <gr-question-description>{{
                s.description
              }}</gr-question-description>
            }
          </gr-question-header>
          @if (textOnly()) {
            <gr-question-input
              [variant]="s.textVariant ?? 'long'"
              [placeholder]="s.placeholder ?? ''"
            />
          } @else {
            <gr-question-options>
              @for (o of s.options; track o.value) {
                <gr-question-option
                  [value]="o.value"
                  [label]="o.label"
                  [description]="o.description ?? ''"
                  [recommended]="!!o.recommended"
                  [recommendedLabel]="text().recommended"
                  [disabled]="!!o.disabled"
                />
              }
            </gr-question-options>
            @if (s.allowOther) {
              <gr-question-other
                [placeholder]="s.placeholder ?? text().other"
              />
            }
          }
          @if (canGoBack() || showSubmit()) {
            <gr-question-actions [class]="canGoBack() ? 'justify-between' : ''">
              @if (canGoBack()) {
                <ai-button
                  variant="ghost"
                  data-slot="question-flow-back"
                  (pressedChange)="back()"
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
                    <path d="m12 19-7-7 7-7" />
                    <path d="M19 12H5" />
                  </svg>
                  {{ text().back }}
                </ai-button>
              }
              @if (showSubmit()) {
                <gr-question-submit>{{
                  isLast() ? text().finish : text().next
                }}</gr-question-submit>
              }
            </gr-question-actions>
          }
        </gr-question>
      }
    }
  `,
})
export class QuestionFlow {
  /** The questions, in order. Serializable: a model can write them. */
  readonly steps = input.required<readonly QuestionStep[]>();
  /** Answers to start from. */
  readonly defaultAnswers = input<QuestionAnswers>({});
  /** Shortcut keys of the options. */
  readonly shortcuts = input<QuestionShortcuts>('letters');
  /** Show the progress bar. */
  readonly showProgress = input(true, { transform: booleanAttribute });
  /** Texts of the controls. */
  readonly labels = input<QuestionFlowLabels>({});
  readonly class = input<string>('');

  /** Fires with every answer when the last step is sent. */
  readonly complete = output<QuestionAnswers>();
  /** Fires when a step is answered. */
  readonly answer = output<{ stepId: string; response: QuestionResponse }>();
  /** Fires with the id of the step on screen. */
  readonly stepChange = output<string>();

  protected readonly completedTpl =
    contentChild<TemplateRef<{ $implicit: QuestionAnswers }>>('completed');

  protected readonly history = linkedSignal<readonly QuestionStep[], string[]>({
    source: this.steps,
    computation: (steps) => (steps[0] ? [steps[0].id] : []),
  });
  protected readonly answers = linkedSignal(() => this.defaultAnswers());
  protected readonly done = signal(false);

  protected readonly step = computed(() => {
    const id = this.history()[this.history().length - 1];
    return this.steps().find((s) => s.id === id);
  });
  /** One-item list so the step's question is rebuilt when the step changes. */
  protected readonly currentStep = computed(() => {
    const s = this.step();
    return s ? [s] : [];
  });

  protected readonly rules = computed(() => {
    const s = this.step();
    return s ? stepRules(s) : stepRules({ id: '', prompt: '' });
  });
  protected readonly textOnly = computed(() => {
    const s = this.step();
    return s ? isTextStep(s) : false;
  });
  protected readonly autoAdvance = computed(
    () => !this.textOnly() && this.rules().selectionMode === 'single',
  );
  protected readonly showSubmit = computed(
    () =>
      !this.autoAdvance() ||
      !!this.step()?.allowOther ||
      this.rules().required === false,
  );
  protected readonly canGoBack = computed(() => this.history().length > 1);
  protected readonly isLast = computed(() => {
    const s = this.step();
    if (!s) return true;
    const known = this.answers()[s.id] ?? { selectedValues: [] };
    return nextStepId(this.steps(), s, known) === null;
  });

  /** The value of the step on screen, seeded from its saved answer. */
  protected readonly stepValue = linkedSignal<QuestionValue>(() => {
    const s = this.step();
    const saved = s ? untracked(() => this.answers()[s.id]) : undefined;
    return {
      selectedValues: saved?.selectedValues ?? [],
      text: saved?.text ?? '',
    };
  });

  protected readonly text = computed(() => {
    const l = this.labels();
    return {
      next: l.next ?? 'OK',
      finish: l.finish ?? 'Submit',
      back: l.back ?? 'Back',
      recommended: l.recommended ?? 'Recommended',
      other: l.other ?? 'Type another answer',
      progress: l.progress ?? ((c: number, t: number) => `${c} of ${t}`),
    };
  });

  protected readonly progress = computed(() =>
    flowProgress(this.steps(), this.history()),
  );
  protected readonly percent = computed(() =>
    Math.round((this.done() ? 1 : this.progress().ratio) * 100),
  );
  protected readonly progressText = computed(() =>
    this.text().progress(this.progress().current, this.progress().total),
  );

  protected readonly summary = computed(() =>
    this.history()
      .map((id) => this.steps().find((s) => s.id === id))
      .filter((s): s is QuestionStep => !!s && !!this.answers()[s.id])
      .map((s) => ({
        id: s.id,
        prompt: s.prompt,
        answer: describeResponse(s, this.answers()[s.id]) || '-',
      })),
  );

  protected readonly hostClass = computed(() =>
    cn('flex w-full flex-col gap-3', this.class()),
  );

  constructor() {
    const host = inject(ElementRef<HTMLElement>);
    let first = true;
    effect(() => {
      const s = this.step();
      const done = this.done();
      if (s && !done) untracked(() => this.stepChange.emit(s.id));
      if (first) {
        first = false;
        return;
      }
      // After a step change, focus the new question so its shortcut keys keep
      // working (the picked row was removed). Not on first render.
      setTimeout(() => {
        const root = host.nativeElement as HTMLElement;
        const form = root.querySelector<HTMLElement>('[data-slot=question]');
        (
          root.querySelector<HTMLElement>('[data-slot=question-input]') ?? form
        )?.focus();
      });
    });
  }

  protected onAnswer(step: QuestionStep, response: QuestionResponse): void {
    const answers = { ...this.answers(), [step.id]: response };
    this.answers.set(answers);
    this.answer.emit({ stepId: step.id, response });
    const nextId = nextStepId(this.steps(), step, response);
    if (nextId && this.steps().some((s) => s.id === nextId)) {
      this.history.update((h) => [...h, nextId]);
    } else {
      this.done.set(true);
      this.complete.emit(answers);
    }
  }

  protected back(): void {
    this.history.update((h) => (h.length > 1 ? h.slice(0, -1) : h));
  }
}
