// @vitest-environment jsdom
import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  Question,
  QuestionOption,
  QuestionOptions,
  QuestionOther,
  QuestionPrompt,
  QuestionSubmit,
} from './question';
import { QuestionFlow, type QuestionStep } from './question-flow';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

// Radix measures with ResizeObserver; jsdom has none.
globalThis.ResizeObserver ??= class {
  observe = () => undefined;
  unobserve = () => undefined;
  disconnect = () => undefined;
} as unknown as typeof ResizeObserver;

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const render = (ui: React.ReactNode) => act(() => root.render(ui));
const rows = () =>
  Array.from(host.querySelectorAll<HTMLElement>('[data-slot=question-option]'));
const control = (i: number) =>
  rows()[i].querySelector<HTMLElement>('[role=radio],[role=checkbox]')!;
const form = () => host.querySelector('form')!;

function key(target: HTMLElement, k: string) {
  act(() => {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }),
    );
  });
}

function click(el: HTMLElement) {
  act(() => el.click());
}

function type(el: HTMLInputElement, text: string) {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )!.set!;
  act(() => {
    setter.call(el, text);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function Single(props: Partial<React.ComponentProps<typeof Question>>) {
  return (
    <Question {...props}>
      <QuestionPrompt>Which browser?</QuestionPrompt>
      <QuestionOptions>
        <QuestionOption value="b1" label="Browser 1" />
        <QuestionOption value="b2" label="Browser 2" description="Chrome" />
        <QuestionOption value="b3" label="Browser 3" recommended />
      </QuestionOptions>
      <QuestionOther>
        <QuestionSubmit size="icon" />
      </QuestionOther>
    </Question>
  );
}

describe('Question', () => {
  it('shows letter keys, the recommended badge and names the group', () => {
    render(<Single />);
    expect(rows().map((r) => r.querySelector('kbd')?.textContent)).toEqual([
      'A',
      'B',
      'C',
    ]);
    expect(
      rows()[2].querySelector('[data-slot=question-option-badge]')?.textContent,
    ).toBe('Recommended');
    const group = host.querySelector('[role=radiogroup]')!;
    const prompt = host.querySelector('[data-slot=question-prompt]')!;
    expect(group.getAttribute('aria-labelledby')).toBe(prompt.id);
    expect(control(1).getAttribute('aria-describedby')).toBeTruthy();
  });

  it('submitOnSelect sends on click with that option', () => {
    const onSubmit = vi.fn();
    render(<Single submitOnSelect onSubmit={onSubmit} />);
    click(control(1));
    expect(onSubmit).toHaveBeenCalledWith(
      { selectedValues: ['b2'] },
      undefined,
    );
  });

  it('a shortcut letter picks, and sends in submitOnSelect', () => {
    const onSubmit = vi.fn();
    render(<Single submitOnSelect onSubmit={onSubmit} />);
    key(form(), 'c');
    expect(onSubmit).toHaveBeenCalledWith(
      { selectedValues: ['b3'] },
      undefined,
    );
  });

  it('without submitOnSelect a letter only picks; the send button sends', () => {
    const onSubmit = vi.fn();
    render(<Single onSubmit={onSubmit} />);
    const send = host.querySelector<HTMLButtonElement>(
      '[data-slot=question-submit]',
    )!;
    expect(send.disabled).toBe(true);
    key(form(), 'a');
    expect(rows()[0].dataset['state']).toBe('checked');
    expect(onSubmit).not.toHaveBeenCalled();
    expect(send.disabled).toBe(false);
    act(() => form().requestSubmit());
    expect(onSubmit).toHaveBeenCalledWith(
      { selectedValues: ['b1'] },
      expect.anything(),
    );
  });

  it('typing "Other" clears the option in single choice', () => {
    const onSubmit = vi.fn();
    render(
      <Single
        defaultValue={{ selectedValues: ['b1'], text: '' }}
        onSubmit={onSubmit}
      />,
    );
    const input = host.querySelector<HTMLInputElement>(
      '[data-slot=question-other-input]',
    )!;
    type(input, 'Firefox');
    expect(rows()[0].dataset['state']).toBe('unchecked');
    act(() => form().requestSubmit());
    expect(onSubmit).toHaveBeenCalledWith(
      { selectedValues: [], text: 'Firefox' },
      expect.anything(),
    );
  });

  it('letters are ignored while typing', () => {
    render(<Single />);
    const input = host.querySelector<HTMLInputElement>(
      '[data-slot=question-other-input]',
    )!;
    key(input, 'a');
    expect(rows()[0].dataset['state']).toBe('unchecked');
  });

  it('multiple choice stops at max and keeps the rest disabled', () => {
    const onSubmit = vi.fn();
    render(
      <Question selectionMode="multiple" min={1} max={2} onSubmit={onSubmit}>
        <QuestionPrompt>Pick</QuestionPrompt>
        <QuestionOptions>
          <QuestionOption value="a" />
          <QuestionOption value="b" />
          <QuestionOption value="c" />
        </QuestionOptions>
        <QuestionSubmit />
      </Question>,
    );
    expect(host.querySelector('[role=group]')).not.toBeNull();
    click(control(0));
    click(control(1));
    expect(rows()[2].dataset['disabled']).toBe('true');
    expect((control(2) as HTMLButtonElement).disabled).toBe(true);
    act(() => form().requestSubmit());
    expect(onSubmit).toHaveBeenCalledWith(
      { selectedValues: ['a', 'b'] },
      expect.anything(),
    );
  });
});

describe('QuestionFlow', () => {
  const steps: QuestionStep[] = [
    {
      id: 'role',
      prompt: 'Your role?',
      options: [
        { value: 'dev', label: 'Developer' },
        { value: 'design', label: 'Designer' },
      ],
      next: { design: 'tools', default: 'feedback' },
    },
    {
      id: 'tools',
      prompt: 'Tools?',
      selectionMode: 'multiple',
      options: [
        { value: 'figma', label: 'Figma' },
        { value: 'sketch', label: 'Sketch' },
      ],
    },
    {
      id: 'feedback',
      prompt: 'Anything else?',
      textVariant: 'short',
      required: false,
    },
  ];

  it('auto-advances, branches, goes back and completes', () => {
    const onComplete = vi.fn();
    render(<QuestionFlow steps={steps} onComplete={onComplete} />);
    expect(host.textContent).toContain('1 of 3');
    click(control(1)); // Designer -> tools
    expect(host.querySelector('[data-slot=question-prompt]')?.textContent).toBe(
      'Tools?',
    );
    click(
      host.querySelector<HTMLButtonElement>('[data-slot=question-flow-back]')!,
    ); // back
    expect(host.querySelector('[data-slot=question-prompt]')?.textContent).toBe(
      'Your role?',
    );
    expect(rows()[1].dataset['state']).toBe('checked');
    click(control(1));
    click(control(0)); // Figma
    act(() => form().requestSubmit());
    expect(host.querySelector('[data-slot=question-prompt]')?.textContent).toBe(
      'Anything else?',
    );
    act(() => form().requestSubmit()); // optional, empty
    expect(onComplete).toHaveBeenCalledWith({
      role: { selectedValues: ['design'] },
      tools: { selectedValues: ['figma'] },
      feedback: { selectedValues: [] },
    });
    expect(host.querySelectorAll('[data-slot=question-receipt]').length).toBe(
      3,
    );
  });

  it('a single-choice pick does not leak into the next text step', () => {
    const onComplete = vi.fn();
    render(<QuestionFlow steps={steps} onComplete={onComplete} />);
    click(control(0)); // Developer -> feedback (text)
    expect(host.querySelector('[data-slot=question-prompt]')?.textContent).toBe(
      'Anything else?',
    );
    act(() => form().requestSubmit());
    expect(onComplete).toHaveBeenCalledWith({
      role: { selectedValues: ['dev'] },
      feedback: { selectedValues: [] },
    });
  });
});
