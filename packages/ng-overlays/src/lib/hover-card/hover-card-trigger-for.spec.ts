import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';

import {
  BrnHoverCardContent,
  HoverCard,
  HoverCardContent,
  HoverCardTriggerFor,
} from '../../index';

@Component({
  standalone: true,
  imports: [
    HoverCard,
    HoverCardContent,
    HoverCardTriggerFor,
    BrnHoverCardContent,
  ],
  template: `
    <gr-hover-card>
      <button
        type="button"
        data-testid="own-trigger"
        [grHoverCardTriggerFor]="card"
        [showDelay]="0"
        [hideDelay]="0"
      >
        Evan You
      </button>
      <ng-template #card brnHoverCardContent>
        <gr-hover-card-content>Vue.js & Vite creator</gr-hover-card-content>
      </ng-template>
    </gr-hover-card>
  `,
})
class Host {}

const settle = () => new Promise((r) => setTimeout(r, 50));

describe('HoverCardTriggerFor', () => {
  async function render() {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    return fixture;
  }

  it('turns any element into the hover card trigger without a wrapper', async () => {
    const fixture = await render();
    const host = fixture.nativeElement as HTMLElement;
    const trigger = host.querySelector('[data-testid="own-trigger"]');
    expect(trigger?.parentElement?.getAttribute('data-slot')).toBe(
      'hover-card',
    );
  });

  it('opens the card when the trigger takes keyboard focus', async () => {
    const fixture = await render();
    const trigger = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="own-trigger"]',
    ) as HTMLButtonElement;
    expect(
      document.querySelector('[data-slot="hover-card-content"]'),
    ).toBeNull();
    trigger.focus();
    await settle();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(
      document.querySelector('[data-slot="hover-card-content"]')?.textContent,
    ).toContain('Vite creator');
  });
});
