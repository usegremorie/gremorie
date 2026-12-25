'use client';

import {
  Question,
  QuestionActions,
  QuestionHeader,
  QuestionInput,
  QuestionPrompt,
  QuestionSubmit,
} from '@gremorie/rx-forms';

export function QuestionTextPreview() {
  return (
    <Question onSubmit={() => undefined} className="max-w-lg">
      <QuestionHeader>
        <QuestionPrompt>What should we improve first?</QuestionPrompt>
      </QuestionHeader>
      <QuestionInput placeholder="Write as much as you like" />
      <QuestionActions>
        <QuestionSubmit />
      </QuestionActions>
    </Question>
  );
}
