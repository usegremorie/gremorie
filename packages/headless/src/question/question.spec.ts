import { describe, expect, it } from 'vitest';

import {
  canSubmit,
  describeResponse,
  flowProgress,
  isShortcutEvent,
  nextStepId,
  selectValue,
  setText,
  shortcutIndex,
  shortcutLabel,
  toResponse,
  toggleValue,
  type QuestionStep,
} from './question';

describe('toggleValue', () => {
  it('single replaces and does not unpick', () => {
    expect(toggleValue(['a'], 'b', { selectionMode: 'single' })).toEqual(['b']);
    expect(toggleValue(['a'], 'a', { selectionMode: 'single' })).toEqual(['a']);
  });
  it('multiple toggles and stops at max', () => {
    const m = { selectionMode: 'multiple' as const, max: 2 };
    expect(toggleValue([], 'a', m)).toEqual(['a']);
    expect(toggleValue(['a'], 'a', m)).toEqual([]);
    expect(toggleValue(['a', 'b'], 'c', m)).toEqual(['a', 'b']);
    expect(toggleValue(['a', 'b'], 'b', m)).toEqual(['a']);
  });
});

describe('text and option exclusivity', () => {
  it('single: typing clears the option, picking clears the text', () => {
    const typed = setText({ selectedValues: ['a'], text: '' }, 'x', 'single');
    expect(typed).toEqual({ selectedValues: [], text: 'x' });
    const picked = selectValue(typed, 'b', { selectionMode: 'single' });
    expect(picked).toEqual({ selectedValues: ['b'], text: '' });
  });
  it('multiple: both add up', () => {
    const typed = setText({ selectedValues: ['a'], text: '' }, 'x', 'multiple');
    expect(typed).toEqual({ selectedValues: ['a'], text: 'x' });
    expect(
      selectValue(typed, 'b', { selectionMode: 'multiple' }).selectedValues,
    ).toEqual(['a', 'b']);
  });
});

describe('canSubmit', () => {
  it('needs an answer unless not required', () => {
    const empty = { selectedValues: [], text: '  ' };
    expect(canSubmit(empty, { selectionMode: 'single' })).toBe(false);
    expect(canSubmit(empty, { selectionMode: 'single', required: false })).toBe(
      true,
    );
  });
  it('applies min, counting the text as one pick', () => {
    const r = { selectionMode: 'multiple' as const, min: 2 };
    expect(canSubmit({ selectedValues: ['a'], text: '' }, r)).toBe(false);
    expect(canSubmit({ selectedValues: ['a'], text: 'x' }, r)).toBe(true);
    expect(canSubmit({ selectedValues: [], text: 'x' }, r)).toBe(false);
    expect(canSubmit({ selectedValues: ['a', 'b'], text: '' }, r)).toBe(true);
  });
});

describe('toResponse', () => {
  it('trims the text and leaves it out when empty', () => {
    expect(toResponse({ selectedValues: ['a'], text: '  ' })).toEqual({
      selectedValues: ['a'],
    });
    expect(toResponse({ selectedValues: [], text: ' hi ' })).toEqual({
      selectedValues: [],
      text: 'hi',
    });
  });
});

describe('shortcuts', () => {
  it('labels letters and numbers', () => {
    expect(shortcutLabel(0, 'letters')).toBe('A');
    expect(shortcutLabel(3, 'letters')).toBe('D');
    expect(shortcutLabel(0, 'numbers')).toBe('1');
    expect(shortcutLabel(9, 'numbers')).toBeNull();
    expect(shortcutLabel(0, 'none')).toBeNull();
  });
  it('maps keys back to an index', () => {
    expect(shortcutIndex('c', 'letters')).toBe(2);
    expect(shortcutIndex('C', 'letters')).toBe(2);
    expect(shortcutIndex('3', 'numbers')).toBe(2);
    expect(shortcutIndex('0', 'numbers')).toBe(-1);
    expect(shortcutIndex('Enter', 'letters')).toBe(-1);
    expect(shortcutIndex('a', 'none')).toBe(-1);
  });
  it('ignores typing and modified keys', () => {
    const base = { key: 'a', altKey: false, ctrlKey: false, metaKey: false };
    const input = { tagName: 'INPUT', type: 'text' } as unknown as EventTarget;
    const radio = { tagName: 'INPUT', type: 'radio' } as unknown as EventTarget;
    const area = { tagName: 'TEXTAREA' } as unknown as EventTarget;
    expect(isShortcutEvent({ ...base, target: input })).toBe(false);
    expect(isShortcutEvent({ ...base, target: area })).toBe(false);
    expect(isShortcutEvent({ ...base, target: radio })).toBe(true);
    expect(isShortcutEvent({ ...base, target: radio, metaKey: true })).toBe(
      false,
    );
  });
});

describe('flow', () => {
  const steps: QuestionStep[] = [
    {
      id: 'role',
      prompt: 'Role',
      options: [
        { value: 'dev', label: 'Developer' },
        { value: 'design', label: 'Designer' },
      ],
      next: { design: 'tools', default: 'stack' },
    },
    { id: 'stack', prompt: 'Stack', next: 'end' },
    { id: 'tools', prompt: 'Tools' },
    { id: 'end', prompt: 'Anything else?' },
  ];

  it('follows branches, step ids and list order', () => {
    expect(nextStepId(steps, steps[0], { selectedValues: ['design'] })).toBe(
      'tools',
    );
    expect(nextStepId(steps, steps[0], { selectedValues: ['dev'] })).toBe(
      'stack',
    );
    expect(nextStepId(steps, steps[1], { selectedValues: [] })).toBe('end');
    expect(nextStepId(steps, steps[2], { selectedValues: [] })).toBe('end');
    expect(nextStepId(steps, steps[3], { selectedValues: [] })).toBeNull();
  });

  it('estimates progress from the walked path', () => {
    expect(flowProgress(steps, ['role'])).toEqual({
      current: 1,
      total: 4,
      ratio: 0,
    });
    expect(flowProgress(steps, ['role', 'tools', 'end']).current).toBe(3);
    expect(flowProgress(steps, ['role', 'tools', 'end']).total).toBe(3);
  });

  it('describes an answer with labels and text', () => {
    expect(
      describeResponse(steps[0], { selectedValues: ['dev'], text: 'and PM' }),
    ).toBe('Developer, and PM');
  });
});
