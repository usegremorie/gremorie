// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const WINDOW_HEIGHT = 860;
const box = (top: number, height: number) => new DOMRect(40, top, 192, height);

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  vi.stubGlobal('innerHeight', WINDOW_HEIGHT);
  // jsdom has no CSS.escape; Radix ids need no escaping inside quotes.
  vi.stubGlobal('CSS', { escape: (id: string) => id });
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe = () => undefined;
      unobserve = () => undefined;
      disconnect = () => undefined;
    },
  );
  Element.prototype.scrollIntoView = () => undefined;
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/**
 * Opens a two-option select with the boxes Radix would leave (jsdom has no
 * layout) and returns the shift applied to the listbox.
 */
async function openWith(boxes: {
  list: DOMRect;
  valueTop: number;
  itemTop: number;
}): Promise<string> {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      return this.getAttribute('data-slot') === 'select-content'
        ? boxes.list
        : new DOMRect();
    },
  );
  Range.prototype.getBoundingClientRect = function (this: Range) {
    const inList = this.startContainer.parentElement?.closest(
      '[data-slot=select-content]',
    );
    return box(inList ? boxes.itemTop : boxes.valueTop, 16);
  };
  act(() => {
    root.render(
      <Select defaultOpen defaultValue="weekly">
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="weekly">Weekly</SelectItem>
          <SelectItem value="monthly">Monthly</SelectItem>
        </SelectContent>
      </Select>,
    );
  });
  // The shift is applied on the next frame.
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)));
  return document.querySelector<HTMLElement>('[data-slot=select-content]')!
    .style.translate;
}

describe('SelectContent item-aligned placement', () => {
  it('still settles a fraction of a pixel on the trigger text', async () => {
    expect(
      await openWith({ list: box(295, 74), valueTop: 308.25, itemTop: 308 }),
    ).toBe('0px 0.25px');
  });

  it('does not push the list past the bottom of the window', async () => {
    const shift = await openWith({
      list: box(776, 74),
      valueTop: 836,
      itemTop: 789,
    });
    expect(shift).toBe('');
  });

  it('does not pull the list past the top of the window', async () => {
    const shift = await openWith({
      list: box(10, 74),
      valueTop: 8,
      itemTop: 55,
    });
    expect(shift).toBe('');
  });
});
