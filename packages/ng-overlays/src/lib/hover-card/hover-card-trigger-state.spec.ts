import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';

import {
  BrnHoverCardContent,
  HoverCard,
  HoverCardContent,
  HoverCardTriggerFor,
} from '../../index';

/*
 * AvatarGroupItem keeps a member raised with `data-[state=open]` while its
 * hover card is open (avatar.tsx memberClass). That only works if the trigger
 * directive reports `data-state` on the consumer's own button, like the Radix
 * trigger does in the React edition.
 */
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

describe('HoverCardTriggerFor data-state', () => {
  async function setup() {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    await fixture.whenStable();
    const trigger = (fixture.nativeElement as HTMLElement).querySelector(
      '[data-testid="own-trigger"]',
    ) as HTMLButtonElement;
    return { fixture, trigger };
  }

  it('is not "open" while the card is closed', async () => {
    const { trigger } = await setup();
    expect(trigger.getAttribute('data-state')).not.toBe('open');
  });

  // BrnHoverCardTrigger sets no `data-state`; the directive mirrors Radix so
  // the avatar group member stays raised while its card is open.
  it('reports data-state=open while the card is open', async () => {
    const { fixture, trigger } = await setup();
    trigger.focus();
    await settle();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(
      document.querySelector('[data-slot="hover-card-content"]'),
    ).not.toBeNull();
    expect(trigger.getAttribute('data-state')).toBe('open');
  });
});
