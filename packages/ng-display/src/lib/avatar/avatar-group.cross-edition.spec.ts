import { TestBed } from '@angular/core/testing';
import { Component, signal, type Type } from '@angular/core';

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
 * Cross-edition guard (Angular side). The SAME table lives in
 * packages/rx-display/src/lib/avatar/avatar-group.cross-edition.dom.spec.tsx:
 * each edition is tested against it in its own spec, so a change on one side
 * only fails here or there. Keep the two tables identical.
 */
const PARTS = [
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupAction,
  AvatarGroupCount,
  AvatarGroupItem,
];

function mount<T>(host: Type<T>) {
  TestBed.configureTestingModule({ imports: [host] });
  const fixture = TestBed.createComponent(host);
  fixture.detectChanges();
  return fixture;
}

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

@Component({
  standalone: true,
  imports: PARTS,
  template: `
    <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
    <button
      gr-avatar-group-action
      [count]="count()"
      [overflow]="overflow()"
      [locale]="locale()"
    ></button>
    <gr-avatar-group-count
      [count]="count()"
      [overflow]="overflow()"
      [locale]="locale()"
    />
  `,
})
class TableHost {
  readonly count = signal<number | undefined>(0);
  readonly overflow = signal<AvatarGroupOverflow>('auto');
  readonly locale = signal<string | undefined>(undefined);
}

@Component({
  standalone: true,
  imports: PARTS,
  template: `
    <button type="button" data-testid="trigger" aria-label="Speakers: 20 more">
      <gr-avatar-group>
        <gr-avatar><gr-avatar-fallback>KA</gr-avatar-fallback></gr-avatar>
        <gr-avatar><gr-avatar-fallback>EY</gr-avatar-fallback></gr-avatar>
        <gr-avatar-group-count [count]="20" />
      </gr-avatar-group>
    </button>
  `,
})
class MobileHost {}

@Component({
  standalone: true,
  imports: PARTS,
  template: `
    <gr-avatar-group [animated]="animated()">
      <button gr-avatar-group-item aria-label="Evan">
        <gr-avatar><gr-avatar-fallback>EY</gr-avatar-fallback></gr-avatar>
      </button>
      <gr-avatar><gr-avatar-fallback>KA</gr-avatar-fallback></gr-avatar>
      <button gr-avatar-group-action [count]="5" aria-label="+5 more"></button>
      <gr-avatar-group-count [count]="5" />
    </gr-avatar-group>
    <gr-avatar-group-count data-testid="legacy" class="custom"
      >+3</gr-avatar-group-count
    >
  `,
})
class RiskHost {
  readonly animated = signal(true);
}

describe('AvatarGroup cross-edition outputs (Angular)', () => {
  for (const row of TABLE) {
    describe(`count ${row.name}`, () => {
      function render() {
        const fixture = mount(TableHost);
        fixture.componentInstance.count.set(row.count);
        fixture.componentInstance.overflow.set(row.overflow);
        fixture.componentInstance.locale.set(row.locale);
        fixture.detectChanges();
        return fixture.nativeElement as HTMLElement;
      }

      it('gr-avatar-group-action: text, data-shape and aria-label', () => {
        const action = render().querySelector(
          '[data-slot="avatar-group-action"]',
        ) as HTMLElement;
        expect(action.textContent?.trim()).toBe(row.text);
        expect(action.getAttribute('data-shape')).toBe(row.shape);
        expect(action.getAttribute('aria-label')).toBe(row.label);
        expect(action.querySelector('svg') !== null).toBe(row.icon);
      });

      it('gr-avatar-group-count: text and data-shape (static, no aria-label)', () => {
        const count = render().querySelector(
          '[data-slot="avatar-group-count"]',
        ) as HTMLElement;
        expect(count.textContent?.trim()).toBe(row.text);
        expect(count.getAttribute('data-shape')).toBe(row.shape);
        expect(count.hasAttribute('aria-label')).toBe(false);
        expect(count.querySelector('svg') !== null).toBe(row.icon);
      });
    });
  }
});

describe('AvatarGroup mobile pattern (Angular)', () => {
  it('a button wrapping the group has nothing focusable inside and shows +20', () => {
    const el = mount(MobileHost).nativeElement as HTMLElement;
    const trigger = el.querySelector('[data-testid="trigger"]') as HTMLElement;
    expect(trigger.querySelector('button, a')).toBeNull();
    const tabbable = [...trigger.querySelectorAll('[tabindex]')].filter(
      (n) => Number(n.getAttribute('tabindex')) >= 0,
    );
    expect(tabbable).toHaveLength(0);
    expect(
      el.querySelector('[data-slot="avatar-group-count"]')?.textContent?.trim(),
    ).toBe('+20');
  });
});

describe('AvatarGroup high-risk behaviours (Angular)', () => {
  const part = (el: HTMLElement, slot: string) =>
    el.querySelector(`[data-slot="${slot}"]`) as HTMLElement;

  it('uses only logical (RTL-safe) spacing in every part', () => {
    const el = mount(RiskHost).nativeElement as HTMLElement;
    const physical =
      /(^|:)(-?)(m|p)[lr]-|(^|:)(left|right)-|(^|:)(-?)translate-x-/;
    const targets = [
      part(el, 'avatar-group'),
      part(el, 'avatar-group-item'),
      part(el, 'avatar-group-action'),
      part(el, 'avatar-group-count'),
      part(el, 'avatar-group-action').querySelector('span') as HTMLElement,
    ];
    for (const t of targets) {
      const offenders = classes(t).filter((c) => physical.test(c));
      expect(offenders).toEqual([]);
    }
    expect(classes(part(el, 'avatar-group-item'))).toContain('-me-2');
    expect(classes(part(el, 'avatar-group-count'))).toContain('-me-2');
  });

  it('toggles data-animated true -> false -> true', () => {
    const fixture = mount(RiskHost);
    const el = fixture.nativeElement as HTMLElement;
    const attr = () => part(el, 'avatar-group').getAttribute('data-animated');
    expect(attr()).toBe('true');
    fixture.componentInstance.animated.set(false);
    fixture.detectChanges();
    expect(attr()).toBe('false');
    fixture.componentInstance.animated.set(true);
    fixture.detectChanges();
    expect(attr()).toBe('true');
  });

  it('keys every lift on data-animated and motion-safe, never unconditionally', () => {
    const el = mount(RiskHost).nativeElement as HTMLElement;
    const lift = (n: Element) =>
      classes(n).filter((c) => c.includes('scale-110'));
    const itemLifts = lift(part(el, 'avatar-group-item'));
    const groupLifts = lift(part(el, 'avatar-group'));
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
    const cls = classes(
      part(mount(RiskHost).nativeElement, 'avatar-group-item'),
    );
    expect(cls.some((c) => c.includes('data-[state=open]:z-10'))).toBe(true);
    expect(cls.some((c) => c.includes('data-[state=open]:*:scale-110'))).toBe(
      true,
    );
  });

  it('gr-avatar-group-count without count stays backward compatible', () => {
    const el = mount(RiskHost).nativeElement as HTMLElement;
    const legacy = el.querySelector('[data-testid="legacy"]') as HTMLElement;
    expect(legacy.tagName).toBe('GR-AVATAR-GROUP-COUNT');
    expect(legacy.textContent?.trim()).toBe('+3');
    expect(legacy.hasAttribute('data-shape')).toBe(false);
    expect(legacy.hasAttribute('aria-label')).toBe(false);
    expect(classes(legacy)).toContain('-me-2');
  });
});
