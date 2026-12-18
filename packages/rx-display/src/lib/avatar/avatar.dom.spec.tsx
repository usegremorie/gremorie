// @vitest-environment jsdom
import { avatarHueFromSeed } from '@gremorie/headless/avatar-color';
import * as React from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { Avatar, AvatarFallback, AvatarGroup } from './avatar';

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

function render(ui: React.ReactNode) {
  act(() => root.render(ui));
  return host;
}

const fallbacks = () =>
  [...host.querySelectorAll('[data-slot=avatar-fallback]')] as HTMLElement[];

describe('AvatarFallback color', () => {
  it('auto: colors the initials from the seed, soft fill + solid text', () => {
    render(
      <Avatar>
        <AvatarFallback seed="Maya Chen">MC</AvatarFallback>
      </Avatar>,
    );
    const [el] = fallbacks();
    const hue = avatarHueFromSeed('Maya Chen');
    expect(el.dataset.color).toBe(hue);
    expect(el.className).toContain(`bg-decorative-${hue}`);
    expect(el.className).toContain(`text-decorative-${hue}-foreground`);
    expect(el.className).not.toContain('bg-muted');
  });

  it('auto with no seed hashes the text it shows', () => {
    render(
      <Avatar>
        <AvatarFallback>Ana Lima</AvatarFallback>
      </Avatar>,
    );
    expect(fallbacks()[0].dataset.color).toBe(avatarHueFromSeed('Ana Lima'));
  });

  it('text split across expressions seeds like one string (parity with Angular)', () => {
    const first = 'Ana';
    const last = 'Lima';
    render(
      <Avatar>
        <AvatarFallback>
          {first[0]}
          {last[0]}
        </AvatarFallback>
      </Avatar>,
    );
    expect(fallbacks()[0].dataset.color).toBe(avatarHueFromSeed('AL'));
  });

  it('the same person gets the same color in a group and alone', () => {
    render(
      <>
        <AvatarGroup>
          <Avatar>
            <AvatarFallback seed="Zoe Park">ZP</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback seed="Omar Saleh">OS</AvatarFallback>
          </Avatar>
        </AvatarGroup>
        <Avatar>
          <AvatarFallback seed="Omar Saleh">OS</AvatarFallback>
        </Avatar>
      </>,
    );
    const [, inGroup, alone] = fallbacks();
    expect(inGroup.dataset.color).toBe(alone.dataset.color);
  });

  it('a fixed hue ignores the seed', () => {
    render(
      <Avatar>
        <AvatarFallback color="teal" seed="Maya Chen">
          MC
        </AvatarFallback>
      </Avatar>,
    );
    const [el] = fallbacks();
    expect(el.dataset.color).toBe('teal');
    expect(el.className).toContain('bg-decorative-teal');
  });

  it('neutral keeps the gray fallback', () => {
    render(
      <Avatar>
        <AvatarFallback color="neutral" seed="Maya Chen">
          MC
        </AvatarFallback>
      </Avatar>,
    );
    const [el] = fallbacks();
    expect(el.dataset.color).toBe('neutral');
    expect(el.className).toContain('bg-muted');
    expect(el.className).toContain('text-muted-foreground');
  });

  it('an icon fallback with no seed stays neutral', () => {
    render(
      <Avatar>
        <AvatarFallback>
          <svg aria-hidden="true" />
        </AvatarFallback>
      </Avatar>,
    );
    expect(fallbacks()[0].dataset.color).toBe('neutral');
  });

  it('an icon next to the letters with no seed stays neutral', () => {
    render(
      <Avatar>
        <AvatarFallback>
          <svg aria-hidden="true" />
          AB
        </AvatarFallback>
      </Avatar>,
    );
    expect(fallbacks()[0].dataset.color).toBe('neutral');
  });

  it('className still wins over the color classes', () => {
    render(
      <Avatar>
        <AvatarFallback seed="Maya Chen" className="bg-primary">
          MC
        </AvatarFallback>
      </Avatar>,
    );
    const [el] = fallbacks();
    expect(el.className).toContain('bg-primary');
    expect(el.className).not.toMatch(/\bbg-decorative-/);
  });
});
