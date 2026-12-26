// @vitest-environment jsdom
import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  Empty,
  EmptyActions,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from './empty';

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

const render = (ui: React.ReactNode) => act(() => root.render(ui));
const slot = (name: string) =>
  host.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;

describe('Empty', () => {
  it('titles with an h2, or the element asked for', () => {
    render(<EmptyTitle>No projects yet</EmptyTitle>);
    expect(slot('empty-title').tagName).toBe('H2');
    for (const as of ['h1', 'h3', 'h4', 'h5', 'h6', 'div'] as const) {
      render(<EmptyTitle as={as}>No projects yet</EmptyTitle>);
      expect(slot('empty-title').tagName).toBe(as.toUpperCase());
      expect(slot('empty-title').textContent).toBe('No projects yet');
      expect(slot('empty-title').hasAttribute('as')).toBe(false);
    }
  });

  it('puts the icon on a tile only when asked', () => {
    render(<EmptyMedia />);
    expect(slot('empty-media').dataset['variant']).toBe('default');
    expect(slot('empty-media').className).not.toContain('bg-muted');
    render(<EmptyMedia variant="icon" />);
    expect(slot('empty-media').dataset['variant']).toBe('icon');
    expect(slot('empty-media').className).toContain('bg-muted');
  });

  it('merges className and keeps the actions after the text', () => {
    render(
      <Empty className="border p-4">
        <EmptyHeader>
          <EmptyTitle>No projects yet</EmptyTitle>
          <EmptyDescription>Create your first one.</EmptyDescription>
        </EmptyHeader>
        <EmptyActions>
          <button>Create project</button>
          <button>Import</button>
        </EmptyActions>
      </Empty>,
    );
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
