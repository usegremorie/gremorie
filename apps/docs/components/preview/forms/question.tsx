'use client';

import {
  Question,
  QuestionDescription,
  QuestionHeader,
  QuestionOption,
  QuestionOptions,
  QuestionOther,
  QuestionPrompt,
  QuestionReceipt,
  QuestionSubmit,
  type QuestionResponse,
} from '@gremorie/rx-forms';
import * as React from 'react';

const options = [
  {
    value: 'b1',
    label: 'Browser 1',
    description: 'Chrome · extension 1.0.112',
  },
  {
    value: 'b2',
    label: 'Browser 2',
    description: 'Chrome · extension 1.0.118',
  },
  {
    value: 'b3',
    label: 'Browser 3',
    description: 'Chrome · extension 1.0.118',
    recommended: true,
  },
  {
    value: 'app',
    label: "I'll sign in on the app",
    description: 'Sign in on the app browser and I try again',
  },
];

const prompt = 'Which browser should I use to read your profile?';

export function QuestionPreview() {
  const [answer, setAnswer] = React.useState<QuestionResponse | null>(null);

  if (answer) {
    const picked = options.find((o) => o.value === answer.selectedValues[0]);
    return (
      <div className="flex w-full max-w-lg flex-col gap-2">
        <QuestionReceipt
          prompt={prompt}
          answer={picked?.label ?? answer.text}
        />
        <button
          type="button"
          className="self-start text-sm text-muted-foreground underline-offset-4 hover:underline"
          onClick={() => setAnswer(null)}
        >
          Ask again
        </button>
      </div>
    );
  }

  return (
    <Question submitOnSelect onSubmit={setAnswer} className="max-w-lg">
      <QuestionHeader>
        <QuestionPrompt>{prompt}</QuestionPrompt>
        <QuestionDescription>
          Three browsers are connected and I can&apos;t tell which one is signed
          in. Pick one, or tell me another way.
        </QuestionDescription>
      </QuestionHeader>
      <QuestionOptions>
        {options.map((o) => (
          <QuestionOption key={o.value} {...o} />
        ))}
      </QuestionOptions>
      <QuestionOther placeholder="Tell me something else">
        <QuestionSubmit size="icon" />
      </QuestionOther>
    </Question>
  );
}
