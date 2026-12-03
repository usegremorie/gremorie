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
  type AvatarGroupOverflow,
} from './avatar';

/*
 * Cross-edition guard (React side). The SAME table lives in
 * packages/ng-display/src/lib/avatar/avatar-group.cross-edition.spec.ts: each
 * edition is tested against it in its own spec, so a change on one side only
 * fails here or there. Keep the two tables identical.
 */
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

interface Row {
  name: string;
  count: number;
  overflow: AvatarGroupOverflow;
  locale?: string;
  text: string;
  shape: 'circle' | 'pill';
  label: string;
  icon: boolean;
}

// prettier-ignore
const TABLE: Row[] = [
  { name: '0', count: 0, overflow: 'auto', text: '', shape: 'circle', label: 'Show all people', icon: true },
  { name: '5', count: 5, overflow: 'auto', text: '+5', shape: 'circle', label: '+5 more people', icon: false },
  { name: '99', count: 99, overflow: 'auto', text: '+99', shape: 'circle', label: '+99 more people', icon: false },
  { name: '100', count: 100, overflow: 'auto', text: '+100', shape: 'pill', label: '+100 more people', icon: false },
  { name: '328', count: 328, overflow: 'auto', text: '+328', shape: 'pill', label: '+328 more people', icon: false },
  { name: '12345 (en)', count: 12345, overflow: 'auto', locale: 'en', text: '+12K', shape: 'pill', label: '+12K more people', icon: false },
  { name: '150 cap', count: 150, overflow: 'cap', text: '99+', shape: 'pill', label: '99+ more people', icon: false },
  { name: '328 icon', count: 328, overflow: 'icon', text: '', shape: 'circle', label: '328 more people', icon: true },
];

describe('AvatarGroup cross-edition outputs (React)', () => {
  describe.each(TABLE)('count $name', (row) => {
    it('AvatarGroupAction: text, data-shape and aria-label', () => {
      render(
        <AvatarGroupAction
          count={row.count}
          overflow={row.overflow}
          locale={row.locale}
        />,
      );
      const action = q('[data-slot="avatar-group-action"]');
      expect(action.textContent).toBe(row.text);
      expect(action.getAttribute('data-shape')).toBe(row.shape);
      expect(action.getAttribute('aria-label')).toBe(row.label);
      expect(action.querySelector('svg') !== null).toBe(row.icon);
    });

    it('AvatarGroupCount: text and data-shape (static, no aria-label)', () => {
      render(
        <AvatarGroupCount
          count={row.count}
          overflow={row.overflow}
          locale={row.locale}
        />,
      );
      const count = q('[data-slot="avatar-group-count"]');
      expect(count.textContent).toBe(row.text);
      expect(count.getAttribute('data-shape')).toBe(row.shape);
      expect(count.hasAttribute('aria-label')).toBe(false);
      expect(count.querySelector('svg') !== null).toBe(row.icon);
    });
  });
});

describe('AvatarGroup mobile pattern (React)', () => {
  it('a button wrapping the group has nothing focusable inside and shows +20', () => {
    render(
      <button
        type="button"
        data-testid="trigger"
        aria-label="Speakers: 20 more"
      >
        <AvatarGroup>
          <Avatar>
            <AvatarFallback>KA</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>EY</AvatarFallback>
          </Avatar>
          <AvatarGroupCount count={20} />
        </AvatarGroup>
      </button>,
    );
    const trigger = q('[data-testid="trigger"]');
    expect(trigger.querySelector('button, a')).toBeNull();
    const tabbable = [...trigger.querySelectorAll('[tabindex]')].filter(
      (el) => Number(el.getAttribute('tabindex')) >= 0,
    );
    expect(tabbable).toHaveLength(0);
    expect(q('[data-slot="avatar-group-count"]').textContent).toBe('+20');
  });
});

describe('AvatarGroup high-risk behaviours (React)', () => {
  it('uses only logical (RTL-safe) spacing in every part', () => {
    render(
      <AvatarGroup>
        <AvatarGroupItem aria-label="Evan">
          <Avatar>
            <AvatarFallback>EY</AvatarFallback>
          </Avatar>
        </AvatarGroupItem>
        <AvatarGroupAction count={5} />
        <AvatarGroupCount count={5} />
      </AvatarGroup>,
    );
    const physical =
      /(^|:)(-?)(m|p)[lr]-|(^|:)(left|right)-|(^|:)(-?)translate-x-/;
    for (const sel of [
      '[data-slot="avatar-group"]',
      '[data-slot="avatar-group-item"]',
      '[data-slot="avatar-group-action"]',
      '[data-slot="avatar-group-count"]',
      '[data-slot="avatar-group-action"] > span',
    ]) {
      const offenders = classes(q(sel)).filter((c) => physical.test(c));
      expect({ sel, offenders }).toEqual({ sel, offenders: [] });
    }
    expect(classes(q('[data-slot="avatar-group-item"]'))).toContain('-me-2');
    expect(classes(q('[data-slot="avatar-group-count"]'))).toContain('-me-2');
  });

  it('toggles data-animated true -> false -> true across renders', () => {
    const ui = (animated: boolean) => (
      <AvatarGroup animated={animated} aria-label="Speakers" />
    );
    const animatedAttr = () =>
      q('[data-slot="avatar-group"]').getAttribute('data-animated');
    render(ui(true));
    expect(animatedAttr()).toBe('true');
    render(ui(false));
    expect(animatedAttr()).toBe('false');
    render(ui(true));
    expect(animatedAttr()).toBe('true');
  });

  it('keys every lift on data-animated and motion-safe, never unconditionally', () => {
    render(
      <AvatarGroup>
        <AvatarGroupItem aria-label="Evan">
          <Avatar>
            <AvatarFallback>EY</AvatarFallback>
          </Avatar>
        </AvatarGroupItem>
        <Avatar data-testid="bare">
          <AvatarFallback>KA</AvatarFallback>
        </Avatar>
      </AvatarGroup>,
    );
    const lift = (el: Element) =>
      classes(el).filter((c) => c.includes('scale-110'));
    const itemLifts = lift(q('[data-slot="avatar-group-item"]'));
    const groupLifts = lift(q('[data-slot="avatar-group"]'));
    expect(itemLifts.length).toBeGreaterThan(0);
    expect(groupLifts.length).toBeGreaterThan(0);
    for (const c of itemLifts) {
      expect(c).toContain('motion-safe:');
      expect(c).toContain('group-data-[animated=true]/avatar-group');
    }
    for (const c of groupLifts) {
      expect(c).toContain('motion-safe:');
      expect(c).toContain('data-[animated=true]');
    }
  });

  it('raises the member while its overlay is open (data-state=open)', () => {
    render(
      <AvatarGroupItem aria-label="Evan" data-state="open">
        <Avatar>
          <AvatarFallback>EY</AvatarFallback>
        </Avatar>
      </AvatarGroupItem>,
    );
    const item = q('[data-slot="avatar-group-item"]');
    const cls = classes(item);
    expect(cls.some((c) => c.includes('data-[state=open]:z-10'))).toBe(true);
    expect(cls.some((c) => c.includes('data-[state=open]:*:scale-110'))).toBe(
      true,
    );
    expect(item.getAttribute('data-state')).toBe('open');
  });

  it('AvatarGroupCount without count stays backward compatible', () => {
    render(<AvatarGroupCount className="custom">+3</AvatarGroupCount>);
    const count = q('[data-slot="avatar-group-count"]');
    expect(count.tagName).toBe('DIV');
    expect(count.textContent).toBe('+3');
    expect(count.hasAttribute('data-shape')).toBe(false);
    expect(count.hasAttribute('aria-label')).toBe(false);
    expect(classes(count)).toContain('custom');
    expect(classes(count)).toContain('-me-2');
  });
});
