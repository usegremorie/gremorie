/**
 * Entry of the browser file: every React component of Gremorie, React itself
 * and a JSX-like template tag, in one ES module that a plain HTML page can
 * import with no build step. This is how an AI assistant builds a prototype
 * in a chat, where nothing can be installed.
 *
 * It is a build of the published packages, not another edition: components are
 * never written here. Artifacts are included (unlike in `@gremorie/react`)
 * because a page cannot add a second package that shares the same React.
 */
import htm from 'htm';
import * as React from 'react';
import { createPortal } from 'react-dom';
import { createRoot } from 'react-dom/client';

import { htmlProps } from './html-props.js';

export * from '../dist/index.js';
export * from '@gremorie/rx-artifacts';

/** Parts for a custom chart inside `ChartContainer`: `Recharts.Line`. */
export * as Recharts from 'recharts';

/** JSX without a compiler: html`<${Button} onClick=${save}>Save<//>` */
export const html = htm.bind((type, props, ...children) =>
  React.createElement(type, htmlProps(props), ...children),
);

export { createPortal, createRoot, React };

/**
 * Follows the viewer's light or dark mode. Hosts that show a page inside
 * their own interface say the mode with `data-theme="light|dark"` on <html>;
 * without it, the system preference decides. Gremorie reads the `dark` class.
 */
function followColorScheme() {
  const root = document.documentElement;
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const apply = () => {
    const host = root.dataset.theme;
    const dark = host === 'dark' || (host !== 'light' && system.matches);
    root.classList.toggle('dark', dark);
  };
  apply();
  system.addEventListener('change', apply);
  new MutationObserver(apply).observe(root, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
}

/** Renders `App` into #root (or `element`) and follows light and dark mode. */
export function mount(App, element = document.getElementById('root')) {
  followColorScheme();
  createRoot(element).render(React.createElement(App));
}
