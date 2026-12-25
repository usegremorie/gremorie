import type { Meta, StoryObj } from '@storybook/react';

import { QuestionFlow, type QuestionStep } from './question-flow';

/**
 * # QuestionFlow
 *
 * Several questions, one at a time, survey style. Single choice moves on as
 * soon as an option is picked; multiple choice and text move on with OK or
 * Enter. Steps can branch with `next`, and are plain data: a model can write
 * them as a tool call.
 */
const meta = {
  title: 'Inputs/Selection/QuestionFlow',
  component: QuestionFlow,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div className="w-[34rem] max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof QuestionFlow>;

export default meta;
type Story = StoryObj<typeof meta>;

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

/** Workbench: a five-step survey with a branch on the first answer. */
export const Workbench: Story = {
  args: { steps: survey, shortcuts: 'letters', showProgress: true },
};
