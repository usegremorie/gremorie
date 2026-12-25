import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { withSerwist } from '@serwist/turbopack';
import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

// The monorepo root, two levels up from apps/docs. Pinning Turbopack's root
// silences the "multiple lockfiles / inferred workspace root" warning, which
// fires when the app is built from a nested git worktree that carries its own
// untracked package-lock.json alongside the repo-root one.
const workspaceRoot = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
);

/**
 * 301 redirects from the legacy `/foundations/*` paths to the new
 * IA destinations (Phase 1 of proposta v4). Mirrored in `vercel.json`
 * so they apply both via Vercel's edge layer and Next's middleware,
 * which keeps local `next start` parity with production.
 */
/**
 * Portuguese is written but not served (see lib/i18n.ts). Anything already
 * pointing at `/pt` lands on the English page instead of a 404.
 *
 * Temporary on purpose: a 308 would be cached by browsers and would outlive
 * the decision. When `'pt'` goes back into `i18n.languages`, delete this.
 */
const localeRedirects = [
  {
    source: '/pt',
    destination: '/en',
    permanent: false,
  },
  {
    source: '/pt/:path*',
    destination: '/en/:path*',
    permanent: false,
  },
];

const foundationsRedirects = [
  {
    source: '/foundations/about',
    destination: '/platform/internal/about',
    permanent: true,
  },
  {
    source: '/foundations/contributing',
    destination: '/get-started/contributing',
    permanent: true,
  },
  {
    source: '/foundations/principles',
    destination: '/get-started/philosophy',
    permanent: true,
  },
  {
    source: '/foundations/architecture',
    destination: '/platform/architecture',
    permanent: true,
  },
  {
    source: '/foundations/component-catalog',
    destination: '/components/overview',
    permanent: true,
  },
  {
    source: '/foundations/documentation-standard',
    destination: '/platform/internal/documentation-standard',
    permanent: true,
  },
  {
    source: '/foundations/storybook-structure',
    destination: '/platform/internal/storybook-structure',
    permanent: true,
  },
  {
    source: '/foundations/accessibility',
    destination: '/platform/internal/accessibility',
    permanent: true,
  },
  {
    source: '/foundations/layout-stability',
    destination: '/platform/internal/layout-stability',
    permanent: true,
  },
  { source: '/foundations/corpus', destination: '/corpus', permanent: true },
  {
    source: '/foundations/corpus/:path*',
    destination: '/corpus/:path*',
    permanent: true,
  },
  {
    source: '/foundations',
    destination: '/get-started/philosophy',
    permanent: true,
  },
  {
    source: '/foundations/:path*',
    destination: '/get-started/philosophy',
    permanent: true,
  },
];

/**
 * 301 redirects from the legacy flat AI paths to the new category folders.
 * The AI docs moved from /components/ai/<name> into the Chatbot, Code,
 * Workflow and Utilities categories under the Components root.
 */
const aiCategoryMap = {
  'prompt-input': 'chatbot',
  message: 'chatbot',
  conversation: 'chatbot',
  reasoning: 'chatbot',
  'chain-of-thought': 'chatbot',
  task: 'chatbot',
  tool: 'chatbot',
  sources: 'chatbot',
  'inline-citation': 'chatbot',
  plan: 'chatbot',
  checkpoint: 'chatbot',
  confirmation: 'chatbot',
  context: 'chatbot',
  queue: 'chatbot',
  suggestion: 'chatbot',
  shimmer: 'chatbot',
  'model-selector': 'chatbot',
  artifact: 'code',
  'code-block': 'code',
  'web-preview': 'code',
  canvas: 'workflow',
  node: 'workflow',
  edge: 'workflow',
  connection: 'workflow',
  controls: 'workflow',
  panel: 'workflow',
  toolbar: 'workflow',
  image: 'utilities',
  'open-in-chat': 'utilities',
};

const aiRedirects = Object.entries(aiCategoryMap).map(([name, category]) => ({
  source: `/components/ai/${name}`,
  destination: `/components/${category}/${name}`,
  permanent: true,
}));

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  env: {
    // Read through lib/site.ts. Resolved here because the home and its client
    // components need the same value, and Vercel's variables only exist on
    // the server.
    GREMORIE_SITE_URL:
      process.env.GREMORIE_SITE_URL ??
      (process.env.VERCEL_GIT_COMMIT_REF === 'develop'
        ? 'https://dev.gremorie.com'
        : 'https://www.gremorie.com'),
  },
  turbopack: {
    root: workspaceRoot,
  },
  transpilePackages: [
    '@gremorie/headless',
    '@gremorie/contracts',
    '@gremorie/rx-ai',
    '@gremorie/rx-artifacts',
    '@gremorie/rx-containers',
    '@gremorie/rx-core',
    '@gremorie/rx-data',
    '@gremorie/rx-display',
    '@gremorie/rx-feedback',
    '@gremorie/rx-forms',
    '@gremorie/rx-icons',
    '@gremorie/rx-navigation',
    '@gremorie/rx-overlays',
  ],
  async redirects() {
    return [...foundationsRedirects, ...aiRedirects, ...localeRedirects];
  },
  /**
   * The service worker script must never come from an HTTP cache: browsers
   * compare it byte for byte to find updates, and a cached copy would hide a
   * new deploy (and with it the "new version" notice). The route handler
   * already sends Service-Worker-Allowed; it is repeated here so the header
   * survives however the static route is served.
   */
  async headers() {
    return [
      {
        source: '/serwist/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
    ];
  },
};

// withSerwist keeps esbuild (which bundles the worker at build time) out of
// the server bundle.
export default withSerwist(withMDX(config));
