import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';

import {
  BrnPopoverContent,
  Popover,
  PopoverContent,
  PopoverTriggerDirective,
} from '../../index';

@Component({
  standalone: true,
  imports: [
    Popover,
    PopoverContent,
    PopoverTriggerDirective,
    BrnPopoverContent,
  ],
  template: `
    <gr-popover>
      <button data-testid="own-trigger" grPopoverTrigger>+128</button>
      <ng-template brnPopoverContent>
        <gr-popover-content>Everyone</gr-popover-content>
      </ng-template>
    </gr-popover>
  `,
})
class Host {}

const settle = () => new Promise((r) => setTimeout(r, 50));

describe('PopoverTriggerDirective', () => {
  async function render() {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('makes the consumer button the trigger, with no inner button', async () => {
    const fixture = await render();
    const trigger = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="own-trigger"]',
    ) as HTMLButtonElement;
    expect(trigger.querySelector('button')).toBeNull();
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('type')).toBe('button');
  });

  it('opens on click and reports data-state="open"', async () => {
    const fixture = await render();
    const trigger = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="own-trigger"]',
    ) as HTMLButtonElement;
    trigger.click();
    await settle();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('data-state')).toBe('open');
    expect(
      document.querySelector('[data-slot="popover-content"]')?.textContent,
    ).toContain('Everyone');
  });
});
