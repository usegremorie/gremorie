import { createI18nMiddleware } from 'fumadocs-core/i18n/middleware';
import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest,
} from 'next/server';

import { i18n } from '@/lib/i18n';

/** A path that already names its locale, e.g. /en or /pt/components. */
const LOCALE_PREFIX = new RegExp(`^/(${i18n.languages.join('|')})(/|$)`);

/**
 * Combined proxy: Fumadocs i18n routing + AI-onboarding telemetry.
 *
 * (Renamed from the deprecated `middleware` file convention to `proxy` in
 * Next.js 16; behaviour is unchanged.)
 *
 * - i18n: every doc/home request is routed through Fumadocs' locale middleware
 *   (default English stays at `/`, Portuguese under `/pt`, missing translations
 *   fall back to English). Language-agnostic routes (/api, /r, /serwist, /browser,
 *   /prototype, /llms.txt,
 *   /robots.txt, /sitemap.xml, /manifest.webmanifest) skip i18n and pass
 *   straight through.
 * - Telemetry: one structured JSON log line per high-signal request (the
 *   machine-readable index, registry fetches, MCP/search, onboarding docs),
 *   tagged with whether the caller looks like an AI agent. Read in Vercel
 *   Observability / `vercel logs`. Layer 2 of the onboarding monitoring loop
 *   (Kalvnor vault: missions/kal/gremorie/onboarding-evals).
 */

const AI_UA =
  /(claude|anthropic|gptbot|chatgpt|oai-searchbot|openai|perplexity|cohere|google-extended|bytespider|ccbot|claudebot|amazonbot|youbot|diffbot)/i;

const i18nMiddleware = createI18nMiddleware(i18n);

/** Routes that are not localized — telemetry only, never i18n-rewritten. */
function isAgnostic(pathname: string): boolean {
  return (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/r/') ||
    // The service worker (app/serwist/[path]/route.ts). Prefixing it with
    // /en would move it out from under its Service-Worker-Allowed scope.
    pathname.startsWith('/serwist/') ||
    // Read by AI assistants (lib/prototype) and loaded by the prototypes.
    pathname === '/prototype.md' ||
    pathname.startsWith('/prototype/') ||
    pathname.startsWith('/browser/') ||
    pathname === '/llms.txt' ||
    pathname === '/llms-full.txt' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml' ||
    pathname === '/manifest.webmanifest'
  );
}

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  const { pathname, search } = req.nextUrl;
  const ua = req.headers.get('user-agent') ?? '';

  // Telemetry on the high-signal paths.
  if (
    pathname === '/llms.txt' ||
    pathname === '/llms-full.txt' ||
    pathname.startsWith('/prototype') ||
    pathname.startsWith('/r/') ||
    pathname.startsWith('/api/') ||
    pathname.includes('/get-started')
  ) {
    const kind =
      pathname === '/llms.txt' || pathname === '/llms-full.txt'
        ? 'llms'
        : pathname.startsWith('/prototype')
          ? 'prototype'
          : pathname.startsWith('/r/')
            ? 'registry'
            : pathname.startsWith('/api/')
              ? 'api'
              : 'docs';
    console.log(
      JSON.stringify({
        evt: 'gremorie.telemetry',
        kind,
        path: pathname + (search ?? ''),
        ai: AI_UA.test(ua),
        ref: req.headers.get('referer'),
        country: req.headers.get('x-vercel-ip-country'),
        ua: ua.slice(0, 180),
        ts: new Date().toISOString(),
      }),
    );
  }

  if (isAgnostic(pathname)) return NextResponse.next();

  // No language negotiation. Fumadocs' middleware would read Accept-Language
  // and send a browser set to pt-BR straight to /pt; the site answers in
  // English (see lib/i18n.ts), so anything arriving without a locale prefix
  // goes to /en regardless of what the browser asks for. Delete this block to
  // restore negotiation.
  if (!LOCALE_PREFIX.test(pathname)) {
    const url = req.nextUrl.clone();
    url.pathname = `/${i18n.defaultLanguage}${pathname === '/' ? '' : pathname}`;
    // 308, not the default 307: the prefixed URL is where the page lives for
    // good. A temporary redirect told Google that `/` was the real home and
    // `/en` its duplicate ("Duplicate without user-selected canonical").
    return NextResponse.redirect(url, 308);
  }

  // Localizable pages (docs + landing) → Fumadocs locale routing.
  return i18nMiddleware(req, event);
}

export const config = {
  // Run on everything except Next internals and static asset files.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpe?g|gif|svg|ico|webp|avif|woff2?|ttf|otf)$).*)',
  ],
};
