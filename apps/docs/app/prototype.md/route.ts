import { prototypeCategories } from '@/lib/prototype/components';
import { prototypeGuide } from '@/lib/prototype/guide';
import { DEPLOYMENT_URL } from '@/lib/site';

/** /prototype.md: how an AI assistant builds a prototype with Gremorie. */
export const dynamic = 'force-static';

export function GET() {
  return new Response(prototypeGuide(prototypeCategories(), DEPLOYMENT_URL), {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
