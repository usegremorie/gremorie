import { DEPLOYMENT_URL } from '@/lib/site';

/**
 * The version of `@gremorie/react` on npm that carries `dist/browser`, or null
 * while no published version has it. Set it right after the release: chats
 * such as Claude only load scripts from public CDNs, so until then the file
 * served by this site works in a browser but not inside those chats.
 */
const PUBLISHED_VERSION = null as string | null;

const BASE = PUBLISHED_VERSION
  ? `https://cdn.jsdelivr.net/npm/@gremorie/react@${PUBLISHED_VERSION}/dist/browser`
  : `${DEPLOYMENT_URL}/browser`;

/** Every React component in one module. Built by packages/react/browser. */
export const BROWSER_SCRIPT = `${BASE}/gremorie.js`;
export const BROWSER_STYLES = `${BASE}/gremorie.css`;
