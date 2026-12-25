import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AppBar, AppBarActions, AppBarBack, AppBarTitle } from './app-bar';

@Component({
  standalone: true,
  imports: [AppBar, AppBarActions, AppBarBack, AppBarTitle],
  template: `
    <div data-testid="scroller" style="overflow-y: auto">
      <gr-app-bar large>
        <!-- eslint-disable-next-line @angular-eslint/template/elements-content -->
        <a gr-app-bar-back href="#inbox" label="Back to Inbox"></a>
        <gr-app-bar-title [as]="tag()">Notes</gr-app-bar-title>
        <gr-app-bar-actions>actions</gr-app-bar-actions>
      </gr-app-bar>
    </div>
  `,
})
class Host {
  readonly tag = signal<'h1' | 'h2' | 'h3' | 'div'>('h1');
}

describe('AppBar', () => {
  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    TestBed.tick();
    const root = fixture.nativeElement as HTMLElement;
    const slot = (name: string) =>
      root.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
    return { fixture, root, slot };
  }

  it('renders a header with an h1, or the element asked for', () => {
    const { fixture, root, slot } = render();
    expect(slot('app-bar').tagName).toBe('HEADER');
    expect(root.querySelector('h1')?.textContent?.trim()).toBe('Notes');
    fixture.componentInstance.tag.set('h2');
    fixture.detectChanges();
    expect(root.querySelector('h1')).toBeNull();
    expect(root.querySelector('h2')?.textContent?.trim()).toBe('Notes');
  });

  it('names the back link', () => {
    const { slot } = render();
    expect(slot('app-bar-back').tagName).toBe('A');
    expect(slot('app-bar-back').getAttribute('aria-label')).toBe(
      'Back to Inbox',
    );
  });

  it('shrinks past collapseAt and grows back only under expandAt', () => {
    const { fixture, root, slot } = render();
    const scroller = root.querySelector<HTMLElement>(
      '[data-testid="scroller"]',
    )!;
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
      scroller.scrollTop = y;
      scroller.dispatchEvent(new Event('scroll'));
      fixture.detectChanges();
      const bar = slot('app-bar');
      expect([y, bar.dataset['size'], bar.dataset['scrolled']]).toEqual([
        y,
        size,
        scrolled,
      ]);
    }
  });
});
