import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';

import {
  BrnPopoverContent,
  Popover,
  PopoverContent,
  PopoverTriggerDirective,
} from '../../index';

/** A part that names itself through a host data-slot, like gr-avatar-group-action. */
@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[test-own-slot]',
  standalone: true,
  template: `<ng-content />`,
  host: { 'data-slot': 'own' },
})
class OwnSlot {}

@Component({
  standalone: true,
  imports: [
    Popover,
    PopoverContent,
    PopoverTriggerDirective,
    BrnPopoverContent,
    OwnSlot,
  ],
  template: `
    <gr-popover>
      <button data-testid="own-trigger" test-own-slot grPopoverTrigger>
        +128
      </button>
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

  it('keeps the data-slot of the element it is applied to', async () => {
    const fixture = await render();
    const trigger = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="own-trigger"]',
    ) as HTMLButtonElement;
    expect(trigger.getAttribute('data-slot')).toBe('own');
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
