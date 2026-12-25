'use client';

import { QuestionFlow, type QuestionStep } from '@gremorie/rx-forms';
import * as React from 'react';

const steps: QuestionStep[] = [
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

export function QuestionFlowPreview() {
  const [run, setRun] = React.useState(0);
  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <QuestionFlow key={run} steps={steps} />
      <button
        type="button"
        className="self-start text-sm text-muted-foreground underline-offset-4 hover:underline"
        onClick={() => setRun((r) => r + 1)}
      >
        Restart
      </button>
    </div>
  );
}
