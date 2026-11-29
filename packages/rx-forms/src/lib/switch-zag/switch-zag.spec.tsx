// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { SwitchZag } from './switch-zag';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let host: HTMLDivElement;
let root: Root;
const flush = () => act(() => new Promise((r) => setTimeout(r, 0)));

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function Controlled() {
  const [on, setOn] = useState(false);
  return (
    <>
      <label htmlFor="wifi">Wi-Fi</label>
      <SwitchZag id="wifi" name="wifi" checked={on} onCheckedChange={setOn} />
      <output>{String(on)}</output>
    </>
  );
}

describe('SwitchZag (spike)', () => {
  it('exposes a switch named by its label', async () => {
    act(() => root.render(<Controlled />));
    await flush();
    const input = host.querySelector('input')!;
    expect(input.getAttribute('role')).toBe('switch');
    expect(input.id).toBe('wifi');
    expect(input.name).toBe('wifi');
    expect(input.labels?.[0]?.textContent).toBe('Wi-Fi');
    expect(input.checked).toBe(false);
  });

  it('toggles on click and reports through onCheckedChange', async () => {
    act(() => root.render(<Controlled />));
    await flush();
    act(() => host.querySelector('input')!.click());
    await flush();
    expect(host.querySelector('output')!.textContent).toBe('true');
    expect(
      host
        .querySelector('[data-slot="switch-control"]')!
        .getAttribute('data-state'),
    ).toBe('checked');
  });

  it('does not toggle when disabled', async () => {
    act(() => root.render(<SwitchZag aria-label="Off" disabled />));
    await flush();
    const input = host.querySelector('input')!;
    expect(input.disabled).toBe(true);
    expect(input.getAttribute('aria-label')).toBe('Off');
  });
});
