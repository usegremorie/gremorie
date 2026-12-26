import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  type EmptyMediaVariant,
  type EmptyTitleElement,
} from './empty';

@Component({
  standalone: true,
  imports: [
    Empty,
    EmptyActions,
    EmptyDescription,
    EmptyHeader,
    EmptyMedia,
    EmptyTitle,
  ],
  template: `
    <gr-empty class="border p-4">
      <gr-empty-header>
        <gr-empty-media [variant]="variant()">icon</gr-empty-media>
        <gr-empty-title [as]="tag()">No projects yet</gr-empty-title>
        <gr-empty-description>Create your first one.</gr-empty-description>
      </gr-empty-header>
      <gr-empty-actions>
        <button>Create project</button>
        <button>Import</button>
      </gr-empty-actions>
    </gr-empty>
  `,
})
class Host {
  readonly tag = signal<EmptyTitleElement>('h2');
  readonly variant = signal<EmptyMediaVariant>('default');
}

describe('Empty', () => {
  function render() {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const slot = (name: string) =>
      root.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
    return { fixture, root, slot };
  }

  it('titles with an h2, or the element asked for', () => {
    const { fixture, root, slot } = render();
    expect(slot('empty-title').tagName).toBe('H2');
    for (const tag of ['h1', 'h3', 'h4', 'h5', 'h6', 'div'] as const) {
      fixture.componentInstance.tag.set(tag);
      fixture.detectChanges();
      expect(root.querySelectorAll('[data-slot="empty-title"]')).toHaveLength(
        1,
      );
      expect(slot('empty-title').tagName).toBe(tag.toUpperCase());
      expect(slot('empty-title').textContent?.trim()).toBe('No projects yet');
    }
  });

  it('puts the icon on a tile only when asked', () => {
    const { fixture, slot } = render();
    expect(slot('empty-media').dataset['variant']).toBe('default');
    expect(slot('empty-media').className).not.toContain('bg-muted');
    fixture.componentInstance.variant.set('icon');
    fixture.detectChanges();
    expect(slot('empty-media').dataset['variant']).toBe('icon');
    expect(slot('empty-media').className).toContain('bg-muted');
  });

  it('merges class and keeps the actions after the text', () => {
    const { slot } = render();
    const classes = slot('empty').className.split(' ');
    expect(classes).toContain('border');
    expect(classes).toContain('p-4');
    expect(classes).not.toContain('p-6');
    expect(
      slot('empty-title').compareDocumentPosition(slot('empty-actions')) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(slot('empty-actions').querySelectorAll('button')).toHaveLength(2);
  });
});
