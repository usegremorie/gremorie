import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { Fab } from './fab';

@Component({
  standalone: true,
  imports: [Fab],
  template: `
    <button
      gr-fab
      class="absolute"
      label="New note"
      [busy]="busy()"
      [disabled]="disabled()"
      (click)="clicks = clicks + 1"
    >
      <svg data-testid="icon"></svg>
    </button>
    <a
      gr-fab
      href="#new"
      label="New"
      position="static"
      [disabled]="disabled()"
      (click)="clicks = clicks + 1"
    >
      <svg></svg>
    </a>
  `,
})
class Host {
  readonly busy = signal(false);
  readonly disabled = signal(false);
  clicks = 0;
}

describe('Fab', () => {
  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const [button, link] = Array.from(
      root.querySelectorAll<HTMLElement>('[data-slot="fab"]'),
    );
    return { fixture, host: fixture.componentInstance, button, link };
  }

  it('is a named native button, fixed unless a class or position says so', () => {
    const { host, button, link } = render();
    expect(button.tagName).toBe('BUTTON');
    expect(button.getAttribute('type')).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('New note');
    expect(button.classList.contains('absolute')).toBe(true);
    expect(button.classList.contains('fixed')).toBe(false);
    expect(link.classList.contains('fixed')).toBe(false);
    button.click();
    expect(host.clicks).toBe(1);
  });

  it('while busy shows a spinner, stays focusable and ignores presses', () => {
    const { fixture, host, button } = render();
    host.busy.set(true);
    fixture.detectChanges();
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.hasAttribute('disabled')).toBe(false);
    expect(button.querySelector('.animate-spin')).not.toBeNull();
    button.click();
    expect(host.clicks).toBe(0);
  });

  it('disables the button natively and makes the link inert', () => {
    const { fixture, host, button, link } = render();
    host.disabled.set(true);
    fixture.detectChanges();
    expect(button.hasAttribute('disabled')).toBe(true);
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.getAttribute('tabindex')).toBe('-1');
    link.click();
    expect(host.clicks).toBe(0);
  });
});
