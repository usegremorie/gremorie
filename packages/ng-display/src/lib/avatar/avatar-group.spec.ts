import { TestBed } from '@angular/core/testing';
import { Component, signal, type Type } from '@angular/core';

import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupAction,
  AvatarGroupCount,
  AvatarGroupItem,
} from './avatar';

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

@Component({
  standalone: true,
  imports: PARTS,
  template: `
    <gr-avatar-group aria-label="Speakers" [animated]="animated()">
      <gr-avatar data-testid="bare"
        ><gr-avatar-fallback>KA</gr-avatar-fallback></gr-avatar
      >
      <button gr-avatar-group-item aria-label="Evan You">
        <gr-avatar><gr-avatar-fallback>EY</gr-avatar-fallback></gr-avatar>
      </button>
      <a gr-avatar-group-item href="/people/tanner" aria-label="Tanner Linsley">
        <gr-avatar><gr-avatar-fallback>TL</gr-avatar-fallback></gr-avatar>
      </a>
      <div class="contents">
        <button gr-avatar-group-item data-testid="wrapped" aria-label="Wrapped">
          <gr-avatar><gr-avatar-fallback>WR</gr-avatar-fallback></gr-avatar>
        </button>
      </div>
    </gr-avatar-group>
  `,
})
class GroupHost {
  readonly animated = signal(true);
}

@Component({
  standalone: true,
  imports: PARTS,
  template: `
    <!-- The component renders its own content and name; this host leaves
         aria-label out on purpose to test the default name. -->
    <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
    <button
      gr-avatar-group-action
      [count]="count()"
      [overflow]="overflow()"
      [locale]="'en'"
      (click)="clicks.set(clicks() + 1)"
    ></button>
  `,
})
class ActionHost {
  readonly count = signal<number | undefined>(5);
  readonly overflow = signal<'auto' | 'cap' | 'icon'>('auto');
  readonly clicks = signal(0);
}

@Component({
  standalone: true,
  imports: PARTS,
  template: `
    <button gr-avatar-group-action [count]="8">
      <svg data-testid="arrow"></svg>
    </button>
    <button
      gr-avatar-group-action
      data-testid="translated"
      [count]="5"
      aria-label="+5 pessoas"
    ></button>
    <button
      gr-avatar-group-action
      data-testid="attr-bound"
      [count]="5"
      [attr.aria-label]="'+5 pessoas'"
    ></button>
  `,
})
class CustomActionHost {}

@Component({
  standalone: true,
  imports: PARTS,
  template: `
    <gr-avatar-group-count data-testid="counted" [count]="328" />
    <gr-avatar-group-count data-testid="legacy">+3</gr-avatar-group-count>
  `,
})
class CountHost {}

describe('gr-avatar-group', () => {
  it('has role=group and data-animated="true" by default', () => {
    const el = mount(GroupHost).nativeElement as HTMLElement;
    const group = el.querySelector('[data-slot="avatar-group"]') as HTMLElement;
    expect(group.getAttribute('role')).toBe('group');
    expect(group.getAttribute('data-animated')).toBe('true');
  });

  it('turns the lift off with [animated]="false"', () => {
    const fixture = mount(GroupHost);
    fixture.componentInstance.animated.set(false);
    fixture.detectChanges();
    const group = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-slot="avatar-group"]',
    ) as HTMLElement;
    expect(group.getAttribute('data-animated')).toBe('false');
  });

  it('overlaps with a logical end margin, adding no leading offset', () => {
    const el = mount(GroupHost).nativeElement as HTMLElement;
    const cls = classes(el.querySelector('[data-slot="avatar-group"]')!);
    expect(cls).toContain('pe-2');
    expect(cls.some((c) => c.startsWith('ps-'))).toBe(false);
    expect(cls.some((c) => c.includes('space-x'))).toBe(false);
  });
});

describe('gr-avatar-group-item', () => {
  it('is a native type=button; a bare avatar in the group is not focusable', () => {
    const el = mount(GroupHost).nativeElement as HTMLElement;
    const item = el.querySelector(
      'button[gr-avatar-group-item]',
    ) as HTMLElement;
    expect(item.getAttribute('data-slot')).toBe('avatar-group-item');
    expect(item.getAttribute('type')).toBe('button');
    expect(
      el.querySelector('[data-testid="bare"]')!.hasAttribute('tabindex'),
    ).toBe(false);
  });

  it('works on a native link', () => {
    const el = mount(GroupHost).nativeElement as HTMLElement;
    const link = el.querySelector('a[gr-avatar-group-item]') as HTMLElement;
    expect(link.getAttribute('data-slot')).toBe('avatar-group-item');
    expect(link.getAttribute('href')).toBe('/people/tanner');
    expect(link.hasAttribute('type')).toBe(false);
  });

  it('keeps its own overlap inside a display:contents wrapper', () => {
    const el = mount(GroupHost).nativeElement as HTMLElement;
    expect(classes(el.querySelector('[data-testid="wrapped"]')!)).toContain(
      '-me-2',
    );
  });

  it('rings and lifts the avatar inside, not the item', () => {
    const el = mount(GroupHost).nativeElement as HTMLElement;
    const cls = classes(el.querySelector('button[gr-avatar-group-item]')!);
    expect(cls).toContain('*:ring-2');
    expect(cls).toContain('*:ring-background');
    const lifts = cls.filter((c) => c.includes('scale-110'));
    expect(lifts.length).toBeGreaterThan(0);
    expect(lifts.every((c) => c.includes(':*:'))).toBe(true);
  });
});

describe('gr-avatar-group-action', () => {
  function action(fixture: { nativeElement: unknown }) {
    return (fixture.nativeElement as HTMLElement).querySelector(
      '[data-slot="avatar-group-action"]',
    ) as HTMLButtonElement;
  }

  it('is a native type=button showing +5 in a circle, named "+5 more people"', () => {
    const btn = action(mount(ActionHost));
    expect(btn.tagName).toBe('BUTTON');
    expect(btn.getAttribute('type')).toBe('button');
    expect(btn.textContent?.trim()).toBe('+5');
    expect(btn.getAttribute('data-shape')).toBe('circle');
    expect(btn.getAttribute('aria-label')).toBe('+5 more people');
  });

  it('grows into a pill for +328 and writes 12345 as +12K', () => {
    const fixture = mount(ActionHost);
    fixture.componentInstance.count.set(328);
    fixture.detectChanges();
    expect(action(fixture).textContent?.trim()).toBe('+328');
    expect(action(fixture).getAttribute('data-shape')).toBe('pill');
    fixture.componentInstance.count.set(12345);
    fixture.detectChanges();
    expect(action(fixture).textContent?.trim()).toBe('+12K');
  });

  it('shows 99+ as a pill in cap mode', () => {
    const fixture = mount(ActionHost);
    fixture.componentInstance.count.set(150);
    fixture.componentInstance.overflow.set('cap');
    fixture.detectChanges();
    expect(action(fixture).textContent?.trim()).toBe('99+');
    expect(action(fixture).getAttribute('data-shape')).toBe('pill');
  });

  it('shows the ellipsis icon in icon mode and names the hidden count', () => {
    const fixture = mount(ActionHost);
    fixture.componentInstance.count.set(328);
    fixture.componentInstance.overflow.set('icon');
    fixture.detectChanges();
    expect(action(fixture).querySelector('svg')).not.toBeNull();
    expect(action(fixture).textContent?.trim()).toBe('');
    expect(action(fixture).getAttribute('aria-label')).toBe('328 more people');
  });

  it('lets projected content replace the default and keeps the default name', () => {
    const el = mount(CustomActionHost).nativeElement as HTMLElement;
    const btn = el.querySelector('[data-slot="avatar-group-action"]')!;
    expect(btn.querySelector('[data-testid="arrow"]')).not.toBeNull();
    expect(btn.textContent?.trim()).toBe('');
    expect(btn.getAttribute('aria-label')).toBe('+8 more people');
    expect(btn.getAttribute('data-shape')).toBe('circle');
  });

  it('takes a translated aria-label', () => {
    const el = mount(CustomActionHost).nativeElement as HTMLElement;
    expect(
      el
        .querySelector('[data-testid="translated"]')!
        .getAttribute('aria-label'),
    ).toBe('+5 pessoas');
  });

  // Documented limitation: the host binding wins over a template
  // [attr.aria-label]; translations go through the aria-label input.
  it('an [attr.aria-label] binding is replaced by the default (use the input)', () => {
    const el = mount(CustomActionHost).nativeElement as HTMLElement;
    expect(
      el
        .querySelector('[data-testid="attr-bound"]')!
        .getAttribute('aria-label'),
    ).toBe('+5 more people');
  });

  it('is a real button: keyboard activation comes from the platform', () => {
    const fixture = mount(ActionHost);
    action(fixture).click();
    expect(fixture.componentInstance.clicks()).toBe(1);
    expect(action(fixture).hasAttribute('role')).toBe(false);
    expect(action(fixture).hasAttribute('tabindex')).toBe(false);
  });

  it('lifts its inner chip, never the button itself', () => {
    const lifts = classes(action(mount(ActionHost))).filter((c) =>
      c.includes('scale-110'),
    );
    expect(lifts.length).toBeGreaterThan(0);
    expect(lifts.every((c) => c.includes(':*:'))).toBe(true);
  });
});

describe('composition and focus (review fixes)', () => {
  it('overlaps any direct child, not only bare avatars', () => {
    const el = mount(GroupHost).nativeElement as HTMLElement;
    expect(classes(el.querySelector('[data-slot="avatar-group"]')!)).toContain(
      '*:-me-2',
    );
  });

  it('draws the focus ring on the lifted child and raises on focus even without animation', () => {
    const el = mount(GroupHost).nativeElement as HTMLElement;
    const cls = classes(el.querySelector('button[gr-avatar-group-item]')!);
    expect(cls).toContain('focus-visible:*:ring-ring');
    expect(cls).toContain('focus-visible:*:ring-3');
    expect(cls).toContain('focus-visible:z-10');
  });
});

describe('selection (filter use)', () => {
  it('marks a pressed item with the primary ring on its avatar', () => {
    const el = mount(GroupHost).nativeElement as HTMLElement;
    expect(
      classes(el.querySelector('button[gr-avatar-group-item]')!),
    ).toContain('aria-pressed:*:ring-primary');
    const cls = classes(
      document.querySelector('[data-slot="avatar-group-item"]')!,
    );
    // Selected stays in front like the lift: raised always, scaled with motion.
    expect(cls).toContain('aria-pressed:z-10');
    expect(cls).toContain(
      'motion-safe:group-data-[animated=true]/avatar-group:aria-pressed:*:scale-110',
    );
  });
});

describe('gr-avatar-group-count', () => {
  it('renders the overflow rule without being a button', () => {
    const el = mount(CountHost).nativeElement as HTMLElement;
    const count = el.querySelector('[data-testid="counted"]') as HTMLElement;
    expect(count.tagName).not.toBe('BUTTON');
    expect(count.textContent?.trim()).toBe('+328');
    expect(count.getAttribute('data-shape')).toBe('pill');
  });

  it('keeps rendering its content when no count is given', () => {
    const el = mount(CountHost).nativeElement as HTMLElement;
    expect(
      el.querySelector('[data-testid="legacy"]')!.textContent?.trim(),
    ).toBe('+3');
  });
});

describe('secondary action, muted count', () => {
  it('the action chip is a secondary button: fill, text, hover and open', () => {
    const el = (mount(ActionHost).nativeElement as HTMLElement).querySelector(
      '[data-slot="avatar-group-action"]',
    )!;
    const chip = classes(el.firstElementChild!);
    expect(chip).toContain('bg-secondary');
    expect(chip).toContain('text-secondary-foreground');
    expect(chip).not.toContain('bg-muted');
    // On the button, so hover works without the lift ([animated]="false").
    expect(classes(el)).toContain('hover:*:bg-secondary-hover');
    expect(classes(el)).toContain('aria-expanded:*:bg-secondary-hover');
  });

  it('the count opens nothing and keeps the muted chip', () => {
    const el = mount(CountHost).nativeElement as HTMLElement;
    const cls = classes(el.querySelector('[data-testid="counted"]')!);
    expect(cls).toContain('bg-muted');
    expect(cls.some((c) => c.includes('secondary'))).toBe(false);
  });

  it('sm overlaps by 4px instead of 8px', () => {
    const el = mount(GroupHost).nativeElement as HTMLElement;
    expect(classes(el.querySelector('[data-slot="avatar-group"]')!)).toContain(
      'has-data-[size=sm]:*:-me-1',
    );
  });
});

describe('the group does not restyle its avatars', () => {
  it('a fallback in the group carries no group-only rule: initials stay centered at their size', () => {
    const fixture = mount(GroupHost);
    const fallbacks = (fixture.nativeElement as HTMLElement).querySelectorAll(
      '[data-slot="avatar-fallback"]',
    );
    expect(fallbacks.length).toBeGreaterThan(0);
    for (const el of Array.from(fallbacks)) {
      expect(el.className).not.toContain('avatar-group');
    }
  });
});
