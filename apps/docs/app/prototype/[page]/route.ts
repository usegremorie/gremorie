import { componentText } from '@/lib/prototype/component-text';
import {
  prototypeCategories,
  type PrototypeComponent,
} from '@/lib/prototype/components';
import {
  componentList,
  LIST_PAGE,
  pageTemplate,
  TEMPLATE_PAGE,
} from '@/lib/prototype/guide';
import { DEPLOYMENT_URL } from '@/lib/site';

/**
 * /prototype/<component>.md: one component, ready for an assistant to use.
 * /prototype/page-template.md: the page a prototype starts from.
 * /prototype/all-components.md: what each component is for.
 */
export const dynamic = 'force-static';
export const dynamicParams = false;

function markdown(text: string): Response {
  return new Response(text, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}

function components(): PrototypeComponent[] {
  return prototypeCategories().flatMap((category) => category.components);
}

export function generateStaticParams() {
  const names = components().map(({ name }) => name);
  return [TEMPLATE_PAGE, LIST_PAGE, ...names].map((name) => ({
    page: `${name}.md`,
  }));
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ page: string }> },
) {
  const { page } = await params;
  if (page === `${TEMPLATE_PAGE}.md`)
    return markdown(pageTemplate(DEPLOYMENT_URL));
  if (page === `${LIST_PAGE}.md`) {
    return markdown(componentList(prototypeCategories(), DEPLOYMENT_URL));
  }

  const component = components().find(({ name }) => `${name}.md` === page);
  if (!component) return new Response('Not found', { status: 404 });

  const text = [
    `# ${component.title}`,
    '',
    component.description,
    '',
    `Documentation: ${DEPLOYMENT_URL}/en${component.url}`,
    '',
    `In a single HTML page, import these names from the module in ${DEPLOYMENT_URL}/prototype/${TEMPLATE_PAGE}.md and write the JSX below as \`html\` templates.`,
    '',
    componentText(component.mdx, DEPLOYMENT_URL),
    '',
  ].join('\n');
  return markdown(text);
}
