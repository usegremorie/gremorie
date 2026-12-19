import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { JsonPipe } from '@angular/common';

import { QUESTION_IMPORTS, Question } from './question';

/**
 * Question - a question with options, an optional free-text answer and a
 * send action. Mirrors React `Question`. Single choice is a radio group,
 * multiple choice a group of checkboxes with `min`/`max`. Letter shortcuts
 * (A, B, C) pick an option; `submitOnSelect` sends as soon as one is picked.
 */
const meta: Meta<Question> = {
  title: 'Inputs/Selection/Question',
  component: Question,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  decorators: [moduleMetadata({ imports: [...QUESTION_IMPORTS, JsonPipe] })],
};

export default meta;

interface WorkbenchArgs {
  selectionMode?: 'single' | 'multiple';
  submitOnSelect?: boolean;
  shortcuts?: 'letters' | 'numbers' | 'none';
  disabled?: boolean;
}

/** Workbench: the model asks, one option is recommended, "Other" sends text. */
export const Workbench: StoryObj<WorkbenchArgs> = {
  args: {
    selectionMode: 'single',
    submitOnSelect: true,
    shortcuts: 'letters',
    disabled: false,
  },
  render: (args) => ({
    props: { ...args, answer: null as unknown },
    template: `
      <div class="flex w-[34rem] max-w-full flex-col gap-3">
        <gr-question
          [selectionMode]="selectionMode ?? 'single'"
          [submitOnSelect]="!!submitOnSelect"
          [shortcuts]="shortcuts ?? 'letters'"
          [disabled]="!!disabled"
          (answer)="answer = $event"
        >
          <gr-question-header>
            <gr-question-prompt>Which browser should I use to read your profile?</gr-question-prompt>
            <gr-question-description>
              Three browsers are connected and I can't tell which one is signed in. Pick one, or tell me another way.
            </gr-question-description>
          </gr-question-header>
          <gr-question-options>
            <gr-question-option value="b1" label="Browser 1" description="Chrome · extension 1.0.112" />
            <gr-question-option value="b2" label="Browser 2" description="Chrome · extension 1.0.118" />
            <gr-question-option value="b3" label="Browser 3" description="Chrome · extension 1.0.118" recommended />
            <gr-question-option value="app" label="I'll sign in on the app" description="Sign in on the app browser and I try again" />
          </gr-question-options>
          <gr-question-other placeholder="Tell me something else">
            <gr-question-submit size="icon" />
          </gr-question-other>
        </gr-question>
        @if (answer) {
          <pre class="rounded-md bg-muted p-3 text-xs">{{ answer | json }}</pre>
        }
      </div>
    `,
  }),
};

/** Multiple choice: pick two or three; the rest lock at the limit. */
export const MultipleChoice: StoryObj = {
  render: () => ({
    template: `
      <div class="w-[34rem] max-w-full">
        <gr-question selectionMode="multiple" [min]="2" [max]="3">
          <gr-question-header>
            <gr-question-prompt>Which features matter most?</gr-question-prompt>
            <gr-question-description>Pick 2 to 3.</gr-question-description>
          </gr-question-header>
          <gr-question-options>
            <gr-question-option value="speed" label="Speed" />
            <gr-question-option value="price" label="Price" />
            <gr-question-option value="support" label="Support" />
            <gr-question-option value="design" label="Design" />
            <gr-question-option value="integrations" label="Integrations" />
          </gr-question-options>
          <gr-question-other placeholder="Something else" />
          <gr-question-actions><gr-question-submit /></gr-question-actions>
        </gr-question>
      </div>
    `,
  }),
};

/** Open question: text only. */
export const OpenText: StoryObj = {
  render: () => ({
    template: `
      <div class="w-[34rem] max-w-full">
        <gr-question>
          <gr-question-header>
            <gr-question-prompt>What should we improve first?</gr-question-prompt>
          </gr-question-header>
          <gr-question-input placeholder="Write as much as you like" />
          <gr-question-actions><gr-question-submit /></gr-question-actions>
        </gr-question>
      </div>
    `,
  }),
};

/** Number shortcuts and a disabled option. */
export const NumberShortcuts: StoryObj = {
  render: () => ({
    template: `
      <div class="w-[34rem] max-w-full">
        <gr-question shortcuts="numbers" submitOnSelect>
          <gr-question-header>
            <gr-question-prompt>Deploy to which environment?</gr-question-prompt>
          </gr-question-header>
          <gr-question-options>
            <gr-question-option value="preview" label="Preview" recommended />
            <gr-question-option value="staging" label="Staging" />
            <gr-question-option value="production" label="Production" disabled description="Needs approval" />
          </gr-question-options>
        </gr-question>
      </div>
    `,
  }),
};

/** After the answer: the receipt keeps the conversation short. */
export const Answered: StoryObj = {
  render: () => ({
    template: `
      <div class="w-[34rem] max-w-full">
        <gr-question-receipt prompt="Which browser should I use to read your profile?" answer="Browser 3" />
      </div>
    `,
  }),
};
