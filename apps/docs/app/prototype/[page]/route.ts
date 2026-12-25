import { componentText } from '@/lib/prototype/component-text';
import {
  prototypeCategories,
  type PrototypeComponent,
} from '@/lib/prototype/components';
import { DEPLOYMENT_URL } from '@/lib/site';

/** /prototype/<component>.md: one component, ready for an assistant to use. */
export const dynamic = 'force-static';
export const dynamicParams = false;

function components(): PrototypeComponent[] {
  return prototypeCategories().flatMap((category) => category.components);
}

export function generateStaticParams() {
  return components().map(({ name }) => ({ page: `${name}.md` }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ page: string }> },
) {
  const { page } = await params;
  const component = components().find(({ name }) => `${name}.md` === page);
  if (!component) return new Response('Not found', { status: 404 });

  const text = [
    `# ${component.title}`,
    '',
    component.description,
    '',
    `Documentation: ${DEPLOYMENT_URL}/en${component.url}`,
    '',
    componentText(component.mdx, DEPLOYMENT_URL),
    '',
  ].join('\n');
  return new Response(text, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
