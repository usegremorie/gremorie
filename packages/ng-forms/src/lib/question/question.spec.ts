import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  QUESTION_IMPORTS,
  type QuestionResponse,
  type QuestionValue,
} from './question';
import { QuestionFlow, type QuestionStep } from './question-flow';

@Component({
  standalone: true,
  imports: [...QUESTION_IMPORTS],
  template: `
    <gr-question
      [submitOnSelect]="auto()"
      [(value)]="value"
      (answer)="answers.push($event)"
    >
      <gr-question-header>
        <gr-question-prompt>Which browser?</gr-question-prompt>
      </gr-question-header>
      <gr-question-options>
        <gr-question-option value="b1" label="Browser 1" />
        <gr-question-option value="b2" label="Browser 2" description="Chrome" />
        <gr-question-option value="b3" label="Browser 3" recommended />
      </gr-question-options>
      <gr-question-other>
        <gr-question-submit size="icon" />
      </gr-question-other>
    </gr-question>
  `,
})
class Single {
  readonly auto = signal(false);
  readonly value = signal<QuestionValue>({ selectedValues: [], text: '' });
  readonly answers: QuestionResponse[] = [];
}

@Component({
  standalone: true,
  imports: [...QUESTION_IMPORTS],
  template: `
    <gr-question
      selectionMode="multiple"
      [min]="1"
      [max]="2"
      (answer)="answers.push($event)"
    >
      <gr-question-prompt>Pick</gr-question-prompt>
      <gr-question-options>
        <gr-question-option value="a" label="A" />
        <gr-question-option value="b" label="B" />
        <gr-question-option value="c" label="C" />
      </gr-question-options>
      <gr-question-submit />
    </gr-question>
  `,
})
class Multi {
  readonly answers: QuestionResponse[] = [];
}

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

@Component({
  standalone: true,
  imports: [QuestionFlow],
  template: `<gr-question-flow [steps]="steps" (complete)="done = $event" />`,
})
class Flow {
  readonly steps = steps;
  done: unknown = null;
}

function mount<T>(component: new () => T) {
  TestBed.configureTestingModule({ imports: [component] });
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const rows = () =>
    Array.from(el.querySelectorAll<HTMLElement>('[data-slot=question-option]'));
  const control = (i: number) =>
    rows()[i].querySelector<HTMLElement>('input[type=radio],[role=checkbox]')!;
  const form = () => el.querySelector('form')!;
  const run = (fn: () => void) => {
    fn();
    fixture.detectChanges();
  };
  const key = (target: HTMLElement, k: string) =>
    run(() =>
      target.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: k,
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
  const submit = () =>
    run(() => form().dispatchEvent(new Event('submit', { cancelable: true })));
  const prompt = () =>
    el.querySelector('[data-slot=question-prompt]')?.textContent?.trim();
  return { fixture, el, rows, control, form, run, key, submit, prompt };
}

describe('gr-question', () => {
  it('shows letter keys, the badge, and names the group', () => {
    const { el, rows, control } = mount(Single);
    expect(rows().map((r) => r.querySelector('kbd')?.textContent)).toEqual([
      'A',
      'B',
      'C',
    ]);
    expect(
      rows()[2].querySelector('[data-slot=question-option-badge]')?.textContent,
    ).toBe('Recommended');
    const group = el.querySelector('[data-slot=question-options]')!;
    expect(group.getAttribute('role')).toBe('radiogroup');
    expect(group.getAttribute('aria-labelledby')).toBe(
      el.querySelector('[data-slot=question-prompt]')!.id,
    );
    expect(control(1).getAttribute('aria-describedby')).toBeTruthy();
  });

  it('submitOnSelect sends on a row click', () => {
    const { fixture, rows, run } = mount(Single);
    run(() => fixture.componentInstance.auto.set(true));
    run(() => rows()[1].click());
    expect(fixture.componentInstance.answers).toEqual([
      { selectedValues: ['b2'] },
    ]);
  });

  it('a shortcut letter picks, and sends in submitOnSelect', () => {
    const { fixture, form, key, run } = mount(Single);
    key(form(), 'a');
    expect(fixture.componentInstance.value().selectedValues).toEqual(['b1']);
    expect(fixture.componentInstance.answers).toEqual([]);
    run(() => fixture.componentInstance.auto.set(true));
    key(form(), 'c');
    expect(fixture.componentInstance.answers).toEqual([
      { selectedValues: ['b3'] },
    ]);
  });

  it('typing "Other" clears the option in single choice', () => {
    const { fixture, el, key, form, run, submit } = mount(Single);
    key(form(), 'a');
    const input = el.querySelector<HTMLInputElement>(
      '[data-slot=question-other-input]',
    )!;
    key(input, 'b');
    expect(fixture.componentInstance.value().selectedValues).toEqual(['b1']);
    run(() => {
      input.value = 'Firefox';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(fixture.componentInstance.value()).toEqual({
      selectedValues: [],
      text: 'Firefox',
    });
    submit();
    expect(fixture.componentInstance.answers).toEqual([
      { selectedValues: [], text: 'Firefox' },
    ]);
  });

  it('the send button waits for an answer', () => {
    const { el, form, key } = mount(Single);
    const send = () =>
      el.querySelector<HTMLButtonElement>(
        '[data-slot=question-submit] button',
      )!;
    expect(send().disabled).toBe(true);
    expect(send().getAttribute('aria-label')).toBe('Send');
    key(form(), 'b');
    expect(send().disabled).toBe(false);
  });
});

describe('gr-question multiple', () => {
  it('stops at max and sends the picks', () => {
    const { fixture, el, rows, control, run, submit } = mount(Multi);
    expect(
      el.querySelector('[data-slot=question-options]')!.getAttribute('role'),
    ).toBe('group');
    run(() => control(0).click());
    run(() => control(1).click());
    expect(rows()[2].dataset['disabled']).toBe('true');
    expect(rows()[0].dataset['disabled']).not.toBe('true');
    expect((control(2) as HTMLButtonElement).disabled).toBe(true);
    submit();
    expect(fixture.componentInstance.answers).toEqual([
      { selectedValues: ['a', 'b'] },
    ]);
  });
});

describe('gr-question-flow', () => {
  it('auto-advances, branches, goes back and completes', () => {
    const { fixture, el, rows, control, run, submit, prompt } = mount(Flow);
    expect(el.textContent).toContain('1 of 3');
    run(() => rows()[1].click()); // Designer -> tools
    expect(prompt()).toBe('Tools?');
    run(() =>
      el
        .querySelector<HTMLButtonElement>(
          '[data-slot=question-flow-back] button',
        )!
        .click(),
    );
    expect(prompt()).toBe('Your role?');
    expect(rows()[1].dataset['state']).toBe('checked');
    run(() => rows()[1].click());
    run(() => control(0).click()); // Figma
    submit();
    expect(prompt()).toBe('Anything else?');
    submit();
    expect(fixture.componentInstance.done).toEqual({
      role: { selectedValues: ['design'] },
      tools: { selectedValues: ['figma'] },
      feedback: { selectedValues: [] },
    });
    expect(el.querySelectorAll('[data-slot=question-receipt]').length).toBe(3);
  });

  it('a single-choice pick does not leak into the next text step', () => {
    const { fixture, rows, run, submit, prompt } = mount(Flow);
    run(() => rows()[0].click()); // Developer -> feedback (text)
    expect(prompt()).toBe('Anything else?');
    submit();
    expect(fixture.componentInstance.done).toEqual({
      role: { selectedValues: ['dev'] },
      feedback: { selectedValues: [] },
    });
  });
});
