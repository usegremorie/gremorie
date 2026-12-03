// @vitest-environment jsdom
import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupAction,
  AvatarGroupCount,
  AvatarGroupItem,
} from './avatar';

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
  return host;
}

const q = (sel: string) => host.querySelector(sel) as HTMLElement;
const classes = (el: Element) => el.className.split(/\s+/);

describe('AvatarGroup', () => {
  it('has role=group and data-animated="true" by default', () => {
    render(<AvatarGroup aria-label="Speakers" />);
    const group = q('[data-slot="avatar-group"]');
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('data-animated')).toBe('true');
  });

  it('turns the lift off with animated={false}', () => {
    render(<AvatarGroup animated={false} />);
    expect(q('[data-slot="avatar-group"]').getAttribute('data-animated')).toBe(
      'false',
    );
  });

  it('overlaps with a logical end margin, adding no leading offset', () => {
    render(<AvatarGroup />);
    const cls = classes(q('[data-slot="avatar-group"]'));
    expect(cls).toContain('pe-2');
    expect(cls.some((c) => c.startsWith('ps-'))).toBe(false);
    expect(cls.some((c) => c.includes('space-x'))).toBe(false);
  });
});

describe('AvatarGroupAction', () => {
  it('is a type=button showing +5 in a circle, named "+5 more people"', () => {
    render(<AvatarGroupAction count={5} />);
    const action = q('[data-slot="avatar-group-action"]');
    expect(action.tagName).toBe('BUTTON');
    expect(action.getAttribute('type')).toBe('button');
    expect(action.textContent).toBe('+5');
    expect(action.getAttribute('data-shape')).toBe('circle');
    expect(action.getAttribute('aria-label')).toBe('+5 more people');
  });

  it('grows into a pill for +328', () => {
    render(<AvatarGroupAction count={328} />);
    const action = q('[data-slot="avatar-group-action"]');
    expect(action.textContent).toBe('+328');
    expect(action.getAttribute('data-shape')).toBe('pill');
  });

  it('writes 12345 as +12K', () => {
    render(<AvatarGroupAction count={12345} locale="en" />);
    expect(q('[data-slot="avatar-group-action"]').textContent).toBe('+12K');
  });

  it('shows 99+ as a pill in cap mode', () => {
    render(<AvatarGroupAction count={150} overflow="cap" />);
    const action = q('[data-slot="avatar-group-action"]');
    expect(action.textContent).toBe('99+');
    expect(action.getAttribute('data-shape')).toBe('pill');
  });

  it('shows the ellipsis icon in icon mode and names the hidden count', () => {
    render(<AvatarGroupAction count={328} overflow="icon" />);
    const action = q('[data-slot="avatar-group-action"]');
    expect(action.querySelector('svg')).not.toBeNull();
    expect(action.textContent).toBe('');
    expect(action.getAttribute('aria-label')).toBe('328 more people');
  });

  it('lets children replace the content and keeps the default name', () => {
    render(
      <AvatarGroupAction count={8}>
        <svg data-testid="arrow" />
      </AvatarGroupAction>,
    );
    const action = q('[data-slot="avatar-group-action"]');
    expect(action.querySelector('[data-testid="arrow"]')).not.toBeNull();
    expect(action.textContent).toBe('');
    expect(action.getAttribute('aria-label')).toBe('+8 more people');
    expect(action.getAttribute('data-shape')).toBe('circle');
  });

  it('takes a translated aria-label', () => {
    render(<AvatarGroupAction count={5} aria-label="+5 pessoas" />);
    expect(
      q('[data-slot="avatar-group-action"]').getAttribute('aria-label'),
    ).toBe('+5 pessoas');
  });

  it('lifts its inner chip, never the button itself', () => {
    render(<AvatarGroupAction count={5} />);
    const lifts = classes(q('[data-slot="avatar-group-action"]')).filter((c) =>
      c.includes('scale-110'),
    );
    expect(lifts.length).toBeGreaterThan(0);
    expect(lifts.every((c) => c.includes(':*:'))).toBe(true);
  });
});

describe('AvatarGroupItem', () => {
  it('is a focusable button; a bare avatar in the group is not', () => {
    render(
      <AvatarGroup>
        <Avatar data-testid="bare">
          <AvatarFallback>KA</AvatarFallback>
        </Avatar>
        <AvatarGroupItem aria-label="Evan You">
          <Avatar>
            <AvatarFallback>EY</AvatarFallback>
          </Avatar>
        </AvatarGroupItem>
      </AvatarGroup>,
    );
    const item = q('[data-slot="avatar-group-item"]');
    expect(item.tagName).toBe('BUTTON');
    expect(item.getAttribute('type')).toBe('button');
    expect(q('[data-testid="bare"]').hasAttribute('tabindex')).toBe(false);
  });

  it('renders a link with href', () => {
    render(
      <AvatarGroupItem href="/people/evan" aria-label="Evan You">
        <Avatar>
          <AvatarFallback>EY</AvatarFallback>
        </Avatar>
      </AvatarGroupItem>,
    );
    const item = q('[data-slot="avatar-group-item"]');
    expect(item.tagName).toBe('A');
    expect(item.getAttribute('href')).toBe('/people/evan');
    expect(item.hasAttribute('type')).toBe(false);
  });

  it('merges onto its child with asChild', () => {
    render(
      <AvatarGroupItem asChild>
        <a href="/p" aria-label="Evan You">
          <Avatar>
            <AvatarFallback>EY</AvatarFallback>
          </Avatar>
        </a>
      </AvatarGroupItem>,
    );
    const item = q('[data-slot="avatar-group-item"]');
    expect(item.tagName).toBe('A');
    expect(item.getAttribute('href')).toBe('/p');
  });

  it('rings and lifts the avatar inside, not the item', () => {
    render(
      <AvatarGroupItem aria-label="Evan You">
        <Avatar>
          <AvatarFallback>EY</AvatarFallback>
        </Avatar>
      </AvatarGroupItem>,
    );
    const cls = classes(q('[data-slot="avatar-group-item"]'));
    expect(cls).toContain('*:ring-2');
    expect(cls).toContain('*:ring-background');
    const lifts = cls.filter((c) => c.includes('scale-110'));
    expect(lifts.length).toBeGreaterThan(0);
    expect(lifts.every((c) => c.includes(':*:'))).toBe(true);
  });
});

describe('AvatarGroupCount', () => {
  it('renders the overflow rule without being a button', () => {
    render(<AvatarGroupCount count={328} />);
    const count = q('[data-slot="avatar-group-count"]');
    expect(count.tagName).not.toBe('BUTTON');
    expect(count.textContent).toBe('+328');
    expect(count.getAttribute('data-shape')).toBe('pill');
  });

  it('keeps rendering its children when no count is given', () => {
    render(<AvatarGroupCount>+3</AvatarGroupCount>);
    expect(q('[data-slot="avatar-group-count"]').textContent).toBe('+3');
  });
});
