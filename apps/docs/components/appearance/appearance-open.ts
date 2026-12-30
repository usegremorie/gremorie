'use client';

import { useSyncExternalStore } from 'react';

/**
 * Whether the appearance panel is open, shared by everything that opens it:
 * the top-bar button (inside the panel's own component) and any other entry
 * point on the page, such as the icon button in the home hero.
 */
let open = false;
const listeners = new Set<() => void>();

export function setAppearanceOpen(
  next: boolean | ((prev: boolean) => boolean),
) {
  const value = typeof next === 'function' ? next(open) : next;
  if (value === open) return;
  open = value;
  for (const l of listeners) l();
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function useAppearanceOpen(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => open,
    () => false,
  );
}

/**
 * Elements that open the panel carry this attribute, so a click on them is not
 * read as a click outside the panel (which would close it again).
 */
export const APPEARANCE_OPENER = 'data-appearance-opener';
