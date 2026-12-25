'use client';

import {
  Question,
  QuestionHeader,
  QuestionOption,
  QuestionOptions,
  QuestionPrompt,
} from '@gremorie/rx-forms';

export function QuestionNumbersPreview() {
  return (
    <Question
      shortcuts="numbers"
      submitOnSelect
      onSubmit={() => undefined}
      className="max-w-lg"
    >
      <QuestionHeader>
        <QuestionPrompt>Deploy to which environment?</QuestionPrompt>
      </QuestionHeader>
      <QuestionOptions>
        <QuestionOption value="preview" label="Preview" recommended />
        <QuestionOption value="staging" label="Staging" />
        <QuestionOption
          value="production"
          label="Production"
          description="Needs approval"
          disabled
        />
      </QuestionOptions>
    </Question>
  );
}
