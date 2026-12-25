// @vitest-environment jsdom
import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { AppBar, AppBarActions, AppBarBack, AppBarTitle } from './app-bar';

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

const bar = () => host.querySelector<HTMLElement>('[data-slot=app-bar]')!;

function scrollTo(el: HTMLElement, y: number) {
  act(() => {
    el.scrollTop = y;
    el.dispatchEvent(new Event('scroll'));
  });
}

describe('AppBar', () => {
  it('renders a header with an h1, or the element asked for', () => {
    render(
      <AppBar>
        <AppBarTitle>Notes</AppBarTitle>
      </AppBar>,
    );
    expect(bar().tagName).toBe('HEADER');
    expect(host.querySelector('h1')?.textContent).toBe('Notes');
    render(
      <AppBar>
        <AppBarTitle as="div">Notes</AppBarTitle>
      </AppBar>,
    );
    expect(host.querySelector('h1')).toBeNull();
  });

  it('shrinks past collapseAt and grows back only under expandAt', () => {
    render(
      <div data-testid="scroller" style={{ overflowY: 'auto' }}>
        <AppBar large>
          <AppBarTitle>Notes</AppBarTitle>
          <AppBarActions />
        </AppBar>
      </div>,
    );
    const scroller = host.querySelector<HTMLElement>('[data-testid=scroller]')!;
    const steps: [number, string, string][] = [
      [0, 'large', 'false'],
      [24, 'large', 'true'],
      [25, 'default', 'true'],
      [12, 'default', 'true'],
      [8, 'large', 'true'],
      [20, 'large', 'true'],
      [0, 'large', 'false'],
    ];
    for (const [y, size, scrolled] of steps) {
      scrollTo(scroller, y);
      expect([y, bar().dataset['size'], bar().dataset['scrolled']]).toEqual([
        y,
        size,
        scrolled,
      ]);
    }
  });

  it('gives the back button a name, as a button or as a link', () => {
    render(<AppBarBack />);
    const back = () =>
      host.querySelector<HTMLElement>('[data-slot=app-bar-back]')!;
    expect(back().tagName).toBe('BUTTON');
    expect(back().getAttribute('aria-label')).toBe('Back');
    render(
      <AppBarBack asChild label="Back to Inbox">
        <a href="#inbox" />
      </AppBarBack>,
    );
    expect(back().tagName).toBe('A');
    expect(back().getAttribute('aria-label')).toBe('Back to Inbox');
    expect(back().querySelector('svg')).not.toBeNull();
  });
});
