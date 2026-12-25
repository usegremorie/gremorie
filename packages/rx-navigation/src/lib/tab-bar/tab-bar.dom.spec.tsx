// @vitest-environment jsdom
import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { TabBar, TabBarItem } from './tab-bar';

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

const Icon = () => <svg />;

describe('TabBar action', () => {
  it('sits outside the nav and after it, and takes the placement class', () => {
    render(
      <TabBar
        className="absolute"
        defaultValue="home"
        action={<button type="button">New</button>}
      >
        <TabBarItem value="home" label="Home" icon={Icon} />
      </TabBar>,
    );
    const nav = host.querySelector('nav')!;
    const action = host.querySelector('[data-slot=tab-bar-action]')!;
    expect(nav.contains(action)).toBe(false);
    expect(nav.nextElementSibling).toBe(action);
    expect(nav.className).not.toContain('absolute');
    expect(nav.parentElement?.className).toContain('absolute');
  });

  it('keeps the nav as the root without an action', () => {
    render(
      <TabBar className="absolute">
        <TabBarItem value="home" label="Home" icon={Icon} />
      </TabBar>,
    );
    expect(host.firstElementChild?.tagName).toBe('NAV');
    expect(host.firstElementChild?.className).toContain('absolute');
  });
});
