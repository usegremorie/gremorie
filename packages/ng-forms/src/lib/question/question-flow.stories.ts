import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';

import { QuestionFlow, type QuestionStep } from './question-flow';

/**
 * QuestionFlow - several questions, one at a time, survey style. Mirrors
 * React `QuestionFlow`. Single choice moves on as soon as an option is
 * picked; multiple choice and text move on with OK or Enter. Steps can branch
 * with `next`, and are plain data: a model can write them as a tool call.
 */
const meta: Meta<QuestionFlow> = {
  title: 'Inputs/Selection/QuestionFlow',
  component: QuestionFlow,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  decorators: [moduleMetadata({ imports: [QuestionFlow] })],
};

export default meta;

const survey: QuestionStep[] = [
  {
    id: 'role',
    prompt: 'What best describes your role?',
    options: [
      { value: 'dev', label: 'Developer' },
      { value: 'design', label: 'Designer' },
      { value: 'pm', label: 'Product manager' },
    ],
    allowOther: true,
    next: { design: 'tools', default: 'frameworks' },
  },
  {
    id: 'frameworks',
    prompt: 'Which frameworks do you ship with?',
    description: 'Pick all that apply.',
    selectionMode: 'multiple',
    min: 1,
    options: [
      { value: 'react', label: 'React' },
      { value: 'angular', label: 'Angular' },
      { value: 'vue', label: 'Vue' },
    ],
    next: 'nps',
  },
  {
    id: 'tools',
    prompt: 'Where do you design?',
    options: [
      { value: 'figma', label: 'Figma', recommended: true },
      { value: 'penpot', label: 'Penpot' },
      { value: 'code', label: 'Straight in code' },
    ],
  },
  {
    id: 'nps',
    prompt: 'How likely are you to recommend us?',
    options: [
      { value: 'high', label: 'Very likely' },
      { value: 'mid', label: 'Maybe' },
      { value: 'low', label: 'Not likely' },
    ],
  },
  {
    id: 'feedback',
    prompt: 'Anything else you want to tell us?',
    placeholder: 'Optional',
    required: false,
  },
];

interface WorkbenchArgs {
  shortcuts?: 'letters' | 'numbers' | 'none';
  showProgress?: boolean;
}

/** Workbench: a five-step survey with a branch on the first answer. */
export const Workbench: StoryObj<WorkbenchArgs> = {
  args: { shortcuts: 'letters', showProgress: true },
  render: (args) => ({
    props: { ...args, steps: survey },
    template: `
      <div class="w-[34rem] max-w-full">
        <gr-question-flow
          [steps]="steps"
          [shortcuts]="shortcuts ?? 'letters'"
          [showProgress]="showProgress ?? true"
        />
      </div>
    `,
  }),
};
