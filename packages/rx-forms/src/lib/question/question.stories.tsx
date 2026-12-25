import type { Meta, StoryObj } from '@storybook/react';
import * as React from 'react';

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
  type QuestionResponse,
} from './question';

/**
 * # Question
 *
 * A question with options, an optional free-text answer and a send action.
 * Works as a model asking the person (human in the loop) and as one question
 * of a survey. Single choice is a radio group, multiple choice a group of
 * checkboxes with `min`/`max`. Letter shortcuts (A, B, C) pick an option;
 * `submitOnSelect` sends as soon as one is picked.
 */
const meta = {
  title: 'Inputs/Selection/Question',
  component: Question,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  decorators: [
    (Story) => (
      <div className="w-[34rem] max-w-full">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Question>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Workbench: the model asks, one option is recommended, "Other" sends text. */
export const Workbench: Story = {
  args: {
    selectionMode: 'single',
    submitOnSelect: true,
    shortcuts: 'letters',
    disabled: false,
  },
  render: (args) => {
    const [answer, setAnswer] = React.useState<QuestionResponse | null>(null);
    return (
      <div className="flex flex-col gap-3">
        <Question {...args} onSubmit={setAnswer}>
          <QuestionHeader>
            <QuestionPrompt>
              Which browser should I use to read your profile?
            </QuestionPrompt>
            <QuestionDescription>
              Three browsers are connected and I can't tell which one is signed
              in. Pick one, or tell me another way.
            </QuestionDescription>
          </QuestionHeader>
          <QuestionOptions>
            <QuestionOption
              value="b1"
              label="Browser 1"
              description="Chrome · extension 1.0.112"
            />
            <QuestionOption
              value="b2"
              label="Browser 2"
              description="Chrome · extension 1.0.118"
            />
            <QuestionOption
              value="b3"
              label="Browser 3"
              description="Chrome · extension 1.0.118"
              recommended
            />
            <QuestionOption
              value="app"
              label="I'll sign in on the app"
              description="Sign in on the app browser and I try again"
            />
          </QuestionOptions>
          <QuestionOther placeholder="Tell me something else">
            <QuestionSubmit size="icon" />
          </QuestionOther>
        </Question>
        {answer && (
          <pre className="rounded-md bg-muted p-3 text-xs">
            {JSON.stringify(answer, null, 2)}
          </pre>
        )}
      </div>
    );
  },
};

/** Multiple choice: pick two or three; the rest lock at the limit. */
export const MultipleChoice: Story = {
  render: () => (
    <Question
      selectionMode="multiple"
      min={2}
      max={3}
      onSubmit={() => undefined}
    >
      <QuestionHeader>
        <QuestionPrompt>Which features matter most?</QuestionPrompt>
        <QuestionDescription>Pick 2 to 3.</QuestionDescription>
      </QuestionHeader>
      <QuestionOptions>
        <QuestionOption value="speed" label="Speed" />
        <QuestionOption value="price" label="Price" />
        <QuestionOption value="support" label="Support" />
        <QuestionOption value="design" label="Design" />
        <QuestionOption value="integrations" label="Integrations" />
      </QuestionOptions>
      <QuestionOther placeholder="Something else" />
      <QuestionActions>
        <QuestionSubmit />
      </QuestionActions>
    </Question>
  ),
};

/** Open question: text only. */
export const OpenText: Story = {
  render: () => (
    <Question onSubmit={() => undefined}>
      <QuestionHeader>
        <QuestionPrompt>What should we improve first?</QuestionPrompt>
      </QuestionHeader>
      <QuestionInput placeholder="Write as much as you like" />
      <QuestionActions>
        <QuestionSubmit />
      </QuestionActions>
    </Question>
  ),
};

/** Number shortcuts and a disabled option. */
export const NumberShortcuts: Story = {
  render: () => (
    <Question shortcuts="numbers" submitOnSelect onSubmit={() => undefined}>
      <QuestionHeader>
        <QuestionPrompt>Deploy to which environment?</QuestionPrompt>
      </QuestionHeader>
      <QuestionOptions>
        <QuestionOption value="preview" label="Preview" recommended />
        <QuestionOption value="staging" label="Staging" />
        <QuestionOption
          value="production"
          label="Production"
          disabled
          description="Needs approval"
        />
      </QuestionOptions>
    </Question>
  ),
};

/** After the answer: the receipt keeps the conversation short. */
export const Answered: Story = {
  render: () => (
    <QuestionReceipt
      prompt="Which browser should I use to read your profile?"
      answer="Browser 3"
    />
  ),
};
