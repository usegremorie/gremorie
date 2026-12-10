// @vitest-environment jsdom
import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { NumberField } from './number-field';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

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

function render(ui: React.ReactNode) {
  act(() => root.render(ui));
}

const input = () => host.querySelector('input') as HTMLInputElement;
const button = (label: string) =>
  host.querySelector(`button[aria-label="${label}"]`) as HTMLButtonElement;

function type(text: string) {
  const setter = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    'value',
  )!.set!;
  act(() => {
    setter.call(input(), text);
    input().dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function key(k: string, shiftKey = false) {
  act(() => {
    input().dispatchEvent(
      new KeyboardEvent('keydown', { key: k, shiftKey, bubbles: true }),
    );
  });
}

function blur() {
  act(() => {
    input().dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  });
}

describe('NumberField', () => {
  it('is a text spinbutton with no native spinner', () => {
    render(
      <NumberField aria-label="Count" defaultValue={5} min={0} max={10} />,
    );
    expect(input().type).toBe('text');
    expect(input().getAttribute('inputmode')).toBe('decimal');
    expect(input().getAttribute('role')).toBe('spinbutton');
    expect(input().getAttribute('aria-valuenow')).toBe('5');
    expect(input().getAttribute('aria-valuemin')).toBe('0');
    expect(input().getAttribute('aria-valuemax')).toBe('10');
    expect(input().value).toBe('5');
  });

  it('steps with the arrow keys and reports the value', () => {
    const onValueChange = vi.fn();
    render(
      <NumberField
        aria-label="Count"
        defaultValue={5}
        onValueChange={onValueChange}
      />,
    );
    key('ArrowUp');
    expect(onValueChange).toHaveBeenLastCalledWith(6);
    key('ArrowDown');
    key('ArrowDown');
    expect(input().value).toBe('4');
    key('PageUp');
    expect(input().value).toBe('14');
  });

  it('goes to min and max with Home and End', () => {
    render(<NumberField aria-label="Count" defaultValue={5} min={1} max={9} />);
    key('End');
    expect(input().value).toBe('9');
    key('Home');
    expect(input().value).toBe('1');
  });

  it('commits typed text on blur, accepting a comma', () => {
    const onValueChange = vi.fn();
    render(
      <NumberField
        aria-label="Rate"
        step={0.1}
        onValueChange={onValueChange}
      />,
    );
    type('1,5');
    blur();
    expect(onValueChange).toHaveBeenLastCalledWith(1.5);
    expect(input().value).toBe('1.5');
  });

  it('clamps on commit', () => {
    render(<NumberField aria-label="Count" defaultValue={5} max={10} />);
    type('50');
    key('Enter');
    expect(input().value).toBe('10');
  });

  it('reverts invalid text', () => {
    render(<NumberField aria-label="Count" defaultValue={5} />);
    type('abc');
    blur();
    expect(input().value).toBe('5');
  });

  it('commits an empty field as null', () => {
    const onValueChange = vi.fn();
    render(
      <NumberField
        aria-label="Count"
        defaultValue={5}
        onValueChange={onValueChange}
      />,
    );
    type('');
    blur();
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(input().hasAttribute('aria-valuenow')).toBe(false);
  });

  it('has step buttons out of the tab order that stop at the limits', () => {
    render(<NumberField aria-label="Count" defaultValue={9} max={10} />);
    const up = button('Increase');
    expect(up.tabIndex).toBe(-1);
    expect(button('Decrease').tabIndex).toBe(-1);
    act(() => {
      up.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      up.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));
    });
    expect(input().value).toBe('10');
    expect(up.disabled).toBe(true);
  });

  it('follows a controlled value', () => {
    render(<NumberField aria-label="Count" value={3} />);
    expect(input().value).toBe('3');
    render(<NumberField aria-label="Count" value={7} />);
    expect(input().value).toBe('7');
  });

  it('disables everything when disabled', () => {
    render(<NumberField aria-label="Count" defaultValue={1} disabled />);
    expect(input().disabled).toBe(true);
    expect(button('Increase').disabled).toBe(true);
    expect(button('Decrease').disabled).toBe(true);
  });
});
