import { defineContract } from '../../types';

/**
 * Question - a question with options, an optional free-text answer and a send
 * action, for a model asking the person and for surveys. React:
 * `@gremorie/rx-forms`. Angular: `@gremorie/ng-forms`. Logic shared through
 * `@gremorie/headless/question`.
 */
export const question = defineContract({
  name: 'question',
  category: 'forms',
  status: 'preview',
  anatomy: `
    <question> (form, value and rules)
    ├─ question-header
    │  ├─ question-prompt          names the options
    │  └─ question-description
    ├─ question-options            radiogroup (single) | group (multiple)
    │  └─ question-option ×n       label row
    │     ├─ question-option-key   A / B / C or 1 / 2 / 3 (aria-hidden)
    │     ├─ question-option-label
    │     ├─ question-option-badge (recommended)
    │     ├─ question-option-description
    │     └─ radio-group-item | checkbox (sr-only + arrow when submitOnSelect)
    ├─ question-other              free-text row, optional send inside
    ├─ question-input              text-only answer (short | long)
    ├─ question-actions → question-submit
    └─ question-receipt            the asked question and its answer`,
  props: [
    {
      name: 'selectionMode',
      type: "'single' | 'multiple'",
      default: 'single',
      options: ['single', 'multiple'],
      desc: 'Radio (single) or checkbox (multiple) choice.',
    },
    {
      name: 'value',
      type: 'QuestionValue',
      adapts: { ng: 'model: value (two-way)' },
      desc: 'Picked options and text: { selectedValues; text }.',
    },
    {
      name: 'defaultValue',
      type: 'QuestionValue',
      adapts: { ng: 'seed through value' },
      desc: 'Initial value when uncontrolled.',
    },
    {
      name: 'onValueChange',
      type: '(value: QuestionValue) => void',
      adapts: { ng: 'output: valueChange' },
      desc: 'Fires on every change of the options or the text.',
    },
    {
      name: 'onSubmit',
      type: '(response: QuestionResponse) => void',
      adapts: { ng: 'output: answer' },
      desc: 'Fires with { selectedValues; text? } when the answer is sent.',
    },
    {
      name: 'min',
      type: 'number',
      desc: 'Fewest options to pick (multiple). "Other" text counts as one.',
    },
    {
      name: 'max',
      type: 'number',
      desc: 'Most options to pick (multiple); the rest lock.',
    },
    {
      name: 'required',
      type: 'boolean',
      default: true,
      desc: 'When false an empty answer can be sent.',
    },
    {
      name: 'submitOnSelect',
      type: 'boolean',
      default: false,
      desc: 'Single: send as soon as an option is clicked, picked with Space/Enter or by its shortcut. Arrows only move.',
    },
    {
      name: 'shortcuts',
      type: "'letters' | 'numbers' | 'none'",
      default: 'letters',
      options: ['letters', 'numbers', 'none'],
      desc: 'Keys shown on the options and read while focus is in the question (not while typing).',
    },
    {
      name: 'disabled',
      type: 'boolean',
      default: false,
      desc: 'Disables options, text and send.',
    },
    {
      name: 'className',
      type: 'string',
      adapts: { ng: 'input: class' },
      desc: 'Merged onto the form.',
    },
  ],
  guidance: {
    summary:
      'Ask one question with options, a recommended pick and a free-text way out, from a model or in a survey.',
    whenToUse: [
      'A model needs the person to choose before it goes on (human in the loop).',
      'One question of a survey or onboarding, with letter shortcuts.',
    ],
    whenNotToUse: [
      { text: 'A setting inside a larger form', use: 'radio-group' },
      { text: 'Many options or a long list', use: 'select' },
      { text: 'Several questions one after another', use: 'question-flow' },
    ],
    rules: [
      'Write the prompt as a question; the options are named by it.',
      'Two to five options. Mark at most one as recommended.',
      'Add QuestionOther when the options may not cover every answer.',
      'In single choice the "Other" text replaces the option; in multiple choice it adds to them.',
      'submitOnSelect only for single choice with no other field to fill.',
      'After the answer, show QuestionReceipt in a conversation instead of the open card.',
    ],
    example:
      '<Question submitOnSelect onSubmit={send}><QuestionHeader><QuestionPrompt>Which browser?</QuestionPrompt></QuestionHeader><QuestionOptions><QuestionOption value="b1" label="Browser 1" recommended /></QuestionOptions><QuestionOther /></Question>',
  },
  preview: {
    rx: 'inputs-selection-question--workbench',
    ng: 'inputs-selection-question--workbench',
  },
  tag: { rx: 'Question', ng: 'gr-question' },
  example: {
    selectionMode: 'single',
    submitOnSelect: true,
    shortcuts: 'letters',
    disabled: false,
  },
  figma: { nodeId: null },
});
