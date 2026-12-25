'use client';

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
} from '@gremorie/headless/question';
import { ArrowLeftIcon } from 'lucide-react';
import * as React from 'react';

import { cn } from '@gremorie/rx-core';

import { Button } from '../button/button';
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
  /** Send a step and go on. Default `OK`. */
  next?: string;
  /** Send the last step. Default `Submit`. */
  finish?: string;
  /** Go back one step. Default `Back`. */
  back?: string;
  /** Badge of a recommended option. Default `Recommended`. */
  recommended?: string;
  /** Placeholder of the "Other" row. Default `Type another answer`. */
  other?: string;
  /** Progress text. Default `{current} of {total}`. */
  progress?: (current: number, total: number) => string;
}

export type QuestionFlowProps = Omit<
  React.ComponentProps<'div'>,
  'children'
> & {
  /** The questions, in order. Serializable: a model can write them. */
  steps: readonly QuestionStep[];
  /** Answers to start from (to resume a survey). */
  defaultAnswers?: QuestionAnswers;
  /** Fires with every answer when the last step is sent. */
  onComplete?: (answers: QuestionAnswers) => void | Promise<void>;
  /** Fires when a step is answered. */
  onAnswer?: (stepId: string, response: QuestionResponse) => void;
  /** Fires with the id of the step on screen. */
  onStepChange?: (stepId: string) => void;
  /** Shortcut keys of the options. Default `letters`. */
  shortcuts?: QuestionShortcuts;
  /** Show the progress bar. Default true. */
  showProgress?: boolean;
  /** Texts of the controls. */
  labels?: QuestionFlowLabels;
  /** What to show once done. Default: the answers, one receipt each. */
  completed?: (answers: QuestionAnswers) => React.ReactNode;
};

/**
 * QuestionFlow - several questions, one at a time, survey style. Single
 * choice moves on as soon as an option is picked; multiple choice and text
 * move on with OK or Enter. Steps can branch with `next`. Built on Question.
 */
function QuestionFlow({
  className,
  steps,
  defaultAnswers = {},
  onComplete,
  onAnswer,
  onStepChange,
  shortcuts = 'letters',
  showProgress = true,
  labels = {},
  completed,
  ...props
}: QuestionFlowProps) {
  const [history, setHistory] = React.useState<string[]>(() =>
    steps[0] ? [steps[0].id] : [],
  );
  const [answers, setAnswers] = React.useState<QuestionAnswers>(defaultAnswers);
  const [done, setDone] = React.useState(false);
  const currentId = history[history.length - 1];
  const step = steps.find((s) => s.id === currentId);
  const progress = flowProgress(steps, history);
  const text = {
    next: labels.next ?? 'OK',
    finish: labels.finish ?? 'Submit',
    back: labels.back ?? 'Back',
    recommended: labels.recommended ?? 'Recommended',
    other: labels.other ?? 'Type another answer',
    progress: labels.progress ?? ((c: number, t: number) => `${c} of ${t}`),
  };

  const rootRef = React.useRef<HTMLDivElement>(null);
  const movedRef = React.useRef(false);

  React.useEffect(() => {
    if (currentId && !done) onStepChange?.(currentId);
  }, [currentId, done, onStepChange]);

  // After a step change, focus the new question so its shortcut keys keep
  // working (the picked row was removed). Not on first render.
  React.useEffect(() => {
    if (!movedRef.current) {
      movedRef.current = true;
      return;
    }
    rootRef.current
      ?.querySelector<HTMLElement>(
        '[data-slot=question-input], [data-slot=question]',
      )
      ?.focus();
  }, [currentId, done]);

  if (!step && !done) return null;

  const answer = (response: QuestionResponse) => {
    if (!step) return;
    const nextAnswers = { ...answers, [step.id]: response };
    setAnswers(nextAnswers);
    onAnswer?.(step.id, response);
    const nextId = nextStepId(steps, step, response);
    if (nextId && steps.some((s) => s.id === nextId)) {
      setHistory((h) => [...h, nextId]);
    } else {
      setDone(true);
      void onComplete?.(nextAnswers);
    }
  };

  const ratio = done ? 1 : progress.ratio;

  return (
    <div
      ref={rootRef}
      data-slot="question-flow"
      data-state={done ? 'complete' : 'active'}
      className={cn('flex w-full flex-col gap-3', className)}
      {...props}
    >
      {showProgress && (
        <div
          data-slot="question-flow-progress"
          className="flex items-center gap-3"
        >
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(ratio * 100)}
            aria-valuetext={
              done ? undefined : text.progress(progress.current, progress.total)
            }
            className="h-1 flex-1 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${ratio * 100}%` }}
            />
          </div>
          {!done && (
            <span className="text-xs text-muted-foreground tabular-nums">
              {text.progress(progress.current, progress.total)}
            </span>
          )}
        </div>
      )}

      {done ? (
        completed ? (
          completed(answers)
        ) : (
          <div
            data-slot="question-flow-summary"
            className="flex flex-col gap-2"
          >
            {history.map((id) => {
              const s = steps.find((x) => x.id === id);
              if (!s || !answers[id]) return null;
              return (
                <QuestionReceipt
                  key={id}
                  prompt={s.prompt}
                  answer={describeResponse(s, answers[id]) || '-'}
                />
              );
            })}
          </div>
        )
      ) : (
        step && (
          <FlowStep
            key={step.id}
            step={step}
            initial={answers[step.id]}
            isLast={
              nextStepId(
                steps,
                step,
                answers[step.id] ?? { selectedValues: [] },
              ) === null
            }
            canGoBack={history.length > 1}
            onBack={() => setHistory((h) => h.slice(0, -1))}
            onAnswer={answer}
            shortcuts={shortcuts}
            text={text}
          />
        )
      )}
    </div>
  );
}

function FlowStep({
  step,
  initial,
  isLast,
  canGoBack,
  onBack,
  onAnswer,
  shortcuts,
  text,
}: {
  step: QuestionStep;
  initial?: QuestionResponse;
  isLast: boolean;
  canGoBack: boolean;
  onBack: () => void;
  onAnswer: (response: QuestionResponse) => void;
  shortcuts: QuestionShortcuts;
  text: Required<Omit<QuestionFlowLabels, 'progress'>>;
}) {
  const rules = stepRules(step);
  const textOnly = isTextStep(step);
  const autoAdvance = !textOnly && rules.selectionMode === 'single';
  const showSubmit =
    !autoAdvance || Boolean(step.allowOther) || rules.required === false;
  return (
    <Question
      data-step={step.id}
      selectionMode={rules.selectionMode}
      min={rules.min}
      max={rules.max}
      required={rules.required}
      submitOnSelect={autoAdvance}
      shortcuts={shortcuts}
      defaultValue={{
        selectedValues: initial?.selectedValues ?? [],
        text: initial?.text ?? '',
      }}
      onSubmit={onAnswer}
    >
      <QuestionHeader>
        <QuestionPrompt>{step.prompt}</QuestionPrompt>
        {step.description && (
          <QuestionDescription>{step.description}</QuestionDescription>
        )}
      </QuestionHeader>
      {textOnly ? (
        <QuestionInput
          variant={step.textVariant ?? 'long'}
          placeholder={step.placeholder}
        />
      ) : (
        <QuestionOptions>
          {step.options?.map((o) => (
            <QuestionOption
              key={o.value}
              value={o.value}
              label={o.label}
              description={o.description}
              recommended={o.recommended}
              recommendedLabel={text.recommended}
              disabled={o.disabled}
            />
          ))}
        </QuestionOptions>
      )}
      {!textOnly && step.allowOther && (
        <QuestionOther placeholder={step.placeholder ?? text.other} />
      )}
      {(canGoBack || showSubmit) && (
        <QuestionActions className={cn(canGoBack && 'justify-between')}>
          {canGoBack && (
            <Button
              type="button"
              variant="ghost"
              data-slot="question-flow-back"
              onClick={onBack}
            >
              <ArrowLeftIcon />
              {text.back}
            </Button>
          )}
          {showSubmit && (
            <QuestionSubmit>{isLast ? text.finish : text.next}</QuestionSubmit>
          )}
        </QuestionActions>
      )}
    </Question>
  );
}

export { QuestionFlow };
