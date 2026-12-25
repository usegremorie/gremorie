// @vitest-environment jsdom
import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Fab } from './fab';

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

const render = (ui: React.ReactNode) => act(() => root.render(ui));

const Icon = () => <svg data-testid="icon" />;
const fab = () => host.querySelector<HTMLElement>('[data-slot=fab]')!;

describe('Fab', () => {
  it('is a named button that fires on click', () => {
    const onClick = vi.fn();
    render(<Fab label="New note" icon={Icon} onClick={onClick} />);
    expect(fab().tagName).toBe('BUTTON');
    expect(fab().getAttribute('type')).toBe('button');
    expect(fab().getAttribute('aria-label')).toBe('New note');
    act(() => fab().click());
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('keeps its slot and forwards the props of a trigger', () => {
    render(
      <Fab
        label="Create"
        icon={Icon}
        aria-expanded
        {...{ 'data-slot': 'dropdown-menu-trigger' }}
      />,
    );
    expect(fab().getAttribute('aria-expanded')).toBe('true');
  });

  it('while busy shows a spinner, stays focusable and ignores presses', () => {
    const onClick = vi.fn();
    const onKeyDown = vi.fn();
    const onPointerDown = vi.fn();
    render(
      <Fab
        busy
        label="New note"
        icon={Icon}
        onClick={onClick}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
      />,
    );
    expect(fab().getAttribute('aria-busy')).toBe('true');
    expect(fab().getAttribute('aria-disabled')).toBe('true');
    expect(fab().hasAttribute('disabled')).toBe(false);
    expect(host.querySelector('.animate-spin')).not.toBeNull();
    expect(host.querySelector('[data-testid=icon]')).toBeNull();
    act(() => {
      fab().click();
      fab().dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      for (const key of ['Enter', 'Tab'])
        fab().dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true }),
        );
    });
    expect(onClick).not.toHaveBeenCalled();
    expect(onPointerDown).not.toHaveBeenCalled();
    expect(onKeyDown).toHaveBeenCalledTimes(1);
  });

  it('renders a link with asChild, inert when disabled', () => {
    const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    const ui = (disabled: boolean) => (
      <Fab asChild disabled={disabled} label="New" icon={Icon}>
        <a href="#new" onClick={onClick} />
      </Fab>
    );
    render(ui(false));
    expect(fab().tagName).toBe('A');
    expect(host.querySelector('[data-testid=icon]')).not.toBeNull();
    act(() => fab().click());
    expect(onClick).toHaveBeenCalledTimes(1);
    render(ui(true));
    expect(fab().getAttribute('aria-disabled')).toBe('true');
    expect(fab().getAttribute('tabindex')).toBe('-1');
    act(() => fab().click());
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
