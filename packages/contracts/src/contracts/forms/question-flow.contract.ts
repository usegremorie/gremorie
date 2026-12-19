import { defineContract } from '../../types';

/**
 * QuestionFlow - several questions, one at a time, survey style, built on
 * Question. React: `@gremorie/rx-forms`. Angular: `@gremorie/ng-forms`.
 * Steps, branching and progress shared through `@gremorie/headless/question`.
 */
export const questionFlow = defineContract({
  name: 'question-flow',
  category: 'forms',
  status: 'preview',
  anatomy: `
    <question-flow> (steps, history, answers)
    ├─ question-flow-progress      progressbar + "2 of 5"
    ├─ question (current step)     options | text, "Other"
    │  └─ question-actions
    │     ├─ question-flow-back
    │     └─ question-submit       OK / Submit
    └─ question-flow-summary       one question-receipt per answer (when done)`,
  props: [
    {
      name: 'steps',
      type: 'QuestionStep[]',
      required: true,
      desc: 'Serializable steps: { id, prompt, description?, selectionMode?, options?, allowOther?, placeholder?, textVariant?, min?, max?, required?, next? }. No options = text question.',
    },
    {
      name: 'defaultAnswers',
      type: 'Record<string, QuestionResponse>',
      desc: 'Answers to start from.',
    },
    {
      name: 'onComplete',
      type: '(answers: Record<string, QuestionResponse>) => void',
      adapts: { ng: 'output: complete' },
      desc: 'Fires with every answer when the last step is sent.',
    },
    {
      name: 'onAnswer',
      type: '(stepId: string, response: QuestionResponse) => void',
      adapts: { ng: 'output: answer ({ stepId, response })' },
      desc: 'Fires when a step is answered.',
    },
    {
      name: 'onStepChange',
      type: '(stepId: string) => void',
      adapts: { ng: 'output: stepChange' },
      desc: 'Fires with the step on screen.',
    },
    {
      name: 'shortcuts',
      type: "'letters' | 'numbers' | 'none'",
      default: 'letters',
      options: ['letters', 'numbers', 'none'],
      desc: 'Shortcut keys of the options.',
    },
    {
      name: 'showProgress',
      type: 'boolean',
      default: true,
      desc: 'Shows the progress bar and "current of total".',
    },
    {
      name: 'labels',
      type: 'QuestionFlowLabels',
      desc: 'Texts: next, finish, back, recommended, other, progress(current, total).',
    },
    {
      name: 'completed',
      type: '(answers) => ReactNode',
      adapts: { ng: 'template: <ng-template #completed let-answers>' },
      desc: 'What to show when done; default is the answers as receipts.',
    },
    {
      name: 'className',
      type: 'string',
      adapts: { ng: 'input: class' },
      desc: 'Merged onto the root.',
    },
  ],
  guidance: {
    summary:
      'Run a short survey or onboarding one question at a time, with branching and progress.',
    whenToUse: [
      'A survey, quiz or onboarding of a few questions.',
      'A model asks several questions in one tool call.',
    ],
    whenNotToUse: [
      { text: 'A single question', use: 'question' },
      { text: 'A long form people scan and edit at once', use: 'form' },
    ],
    rules: [
      'Keep it short: five to seven steps.',
      'Single choice moves on by itself; multiple choice and text need OK or Enter.',
      'Branch with next: a step id or { optionValue: stepId, default: stepId }.',
      'With branching the total is an estimate that settles as people answer.',
    ],
    example:
      '<QuestionFlow steps={[{ id: "role", prompt: "Your role?", options: [{ value: "dev", label: "Developer" }] }]} onComplete={save} />',
  },
  preview: {
    rx: 'inputs-selection-questionflow--workbench',
    ng: 'inputs-selection-questionflow--workbench',
  },
  tag: { rx: 'QuestionFlow', ng: 'gr-question-flow' },
  example: { shortcuts: 'letters', showProgress: true },
  figma: { nodeId: null },
});
