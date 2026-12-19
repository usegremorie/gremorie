'use client';

import {
  Question,
  QuestionActions,
  QuestionDescription,
  QuestionHeader,
  QuestionOption,
  QuestionOptions,
  QuestionOther,
  QuestionPrompt,
  QuestionSubmit,
} from '@gremorie/rx-forms';

export function QuestionMultiplePreview() {
  return (
    <Question
      selectionMode="multiple"
      min={2}
      max={3}
      onSubmit={() => undefined}
      className="max-w-lg"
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
  );
}
