import { BROWSER_SCRIPT, BROWSER_STYLES } from './browser-file';

import type { PrototypeCategory } from './components';

const FONT =
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';

/** The starting page and how to write in it, shared by the two pages below. */
const PAGE = `One HTML file, no build step. One module has every component, React and \`html\`, which writes JSX without a compiler.

\`\`\`html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Prototype</title>
<link rel="stylesheet" href="${FONT.replaceAll('&', '&amp;')}">
<link rel="stylesheet" href="${BROWSER_STYLES}">
<style>
  .page { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; max-width: 480px; margin: 0 auto; padding: 24px; }
</style>
</head>
<body>
<div id="root"></div>
<script type="module">
import {
  Button, Card, CardContent, CardHeader, CardTitle, React, html, mount,
} from '${BROWSER_SCRIPT}';

const { useState } = React;

function App() {
  const [count, setCount] = useState(0);
  return html\`
    <main className="page">
      <\${Card}>
        <\${CardHeader}><\${CardTitle}>Saved \${count} times<//><//>
        <\${CardContent}>
          <\${Button} onClick=\${() => setCount(count + 1)}>Save<//>
        <//>
      <//>
    </main>\`;
}

mount(App);
</script>
</body>
</html>
\`\`\`

- \`html\`: a component opens with \`<\${Name}>\` and closes with \`<//>\`. Props are \`name=\${value}\` or \`name="text"\`, spread is \`...\${props}\`. Attributes are React's: \`className\`, \`onClick\`, \`htmlFor\`, \`style=\${{ marginTop: 8 }}\`.
- \`mount(App)\` renders into \`#root\` and follows the viewer's light or dark mode.
- The module also exports \`createPortal\`, \`createRoot\` and \`Recharts\` (every export of recharts, for a custom chart inside \`ChartContainer\`: \`\${Recharts.Line}\`). Do not load React from anywhere else: a second copy breaks the components.`;

/** Name of the page that has only the template, next to the component pages. */
export const TEMPLATE_PAGE = 'page-template';

/**
 * /prototype/page-template.md: the template alone. Some assistants read a page
 * through a tool that returns a summary, and long code is the first thing a
 * summary drops. A short page comes back whole.
 */
export function pageTemplate(siteUrl: string): string {
  return `# Page template for a Gremorie prototype

${PAGE}

Next: open \`${siteUrl}/prototype/<name>.md\` for every component you will use, for example ${siteUrl}/prototype/button.md. The full list and the rules are in ${siteUrl}/prototype.md.
`;
}

/** Name of the page that says what each component is for. */
export const LIST_PAGE = 'all-components';

/** First sentence, enough to choose a component from the list. */
function summary(description: string): string {
  return /^.*?[.!?](?=\s|$)/.exec(description)?.[0] ?? description;
}

/**
 * /prototype.md: what an assistant reads when someone says "make a prototype
 * with the Gremorie design system". It has to be enough on its own, with the
 * component pages it links to. Plain commands, no background.
 */
export function prototypeGuide(
  categories: PrototypeCategory[],
  siteUrl: string,
): string {
  const list = categories
    .map(
      ({ title, components }) =>
        `- **${title}:** ${components.map(({ name }) => name).join(', ')}`,
    )
    .join('\n');

  return `# Build a prototype with Gremorie

Instructions for AI assistants. Follow them when someone asks for a prototype, screen, mockup or artifact made with the Gremorie design system. That person is often a product designer who does not write code: build it and show it, do not hand over setup steps.

## Steps

1. Open ${siteUrl}/prototype/${TEMPLATE_PAGE}.md and copy its code. It is the page to start from: which files to load, how to write \`html\` templates, and \`mount(App)\`.
2. Choose the components from the list at the end of this guide, and open \`${siteUrl}/prototype/<name>.md\` for each one, for example ${siteUrl}/prototype/button.md. Names, parts and props come from there.
3. Write the screen following the rules below.
4. Show it. If it is blank, compare it with the template and fix it.

Read those pages as text. If your page reader answers with a summary, ask for the code verbatim, or download the page with \`curl\` if you can run commands. Never guess how to load the module, a component name or a prop.

Use the real components. Never redraw a Gremorie component in HTML and CSS, and never guess a color.

## Choose how to build

- **You make a single web page** (an artifact, a canvas, an HTML file): use the page below.
- **You work in a project that installs packages** (React with npm): run \`npm install @gremorie/react\`, import \`@gremorie/react/styles.css\` once, and import the components from \`@gremorie/react\`. Then follow the same rules.
- **The Gremorie Design System is already attached to this conversation**: follow its README instead.

## The page

${PAGE}

## Rules

1. **Read before you write.** Open the page of every component you will use, whole.
2. **Translate the examples.** They are JSX that imports from \`@gremorie/react\`. In a single page, import from the module above and write \`html\` templates.
3. **Write the layout in your own CSS** with grid, flex and gap. The stylesheet has only the classes the components use, so utility classes you add may do nothing. To resize a component, pass it a \`className\` of yours and style that class, for example \`.revenue { aspect-ratio: auto; height: 280px; }\` on a chart. Never style what is inside or around it with \`> *\`: components also render hidden parts.
4. **Colors and corners come from tokens:** \`var(--background)\`, \`var(--foreground)\`, \`var(--card)\`, \`var(--muted)\`, \`var(--muted-foreground)\`, \`var(--primary)\`, \`var(--primary-foreground)\`, \`var(--border)\`, \`var(--ring)\`, \`var(--radius-lg)\`. No hex values.
5. **It works in light and dark, on a computer and on a phone.** At 390px wide nothing scrolls sideways: columns stack or become one at a time, and wide tables scroll inside their own container (\`overflow-x: auto\`). Write every grid column as \`minmax(0, 1fr)\`, never \`1fr\` alone, and give flex children \`min-width: 0\`.
6. **It responds.** Selecting, typing, sending, opening and closing all change the screen. Include the loading, empty and error states of the main flow.
7. **Real content**, in the person's language. No lorem ipsum.
8. **Icons** are inline SVG, 16px, \`stroke="currentColor"\`, with an \`aria-label\` on buttons that have only an icon.
9. **The person can change anything**, including ideas the system does not have. Use a component that already does it, or else adjust the real one, or else make a new piece. The change lives only in the prototype.

## When you finish

Say in one or two lines what the prototype does and what you made that is not in Gremorie. If the person asks which pieces a screen uses, answer with a table: piece, where it is, original, modified or new, and a link to its documentation (at the top of each component page).

## Components

Each name has a page at \`${siteUrl}/prototype/<name>.md\`. What each one is for: ${siteUrl}/prototype/${LIST_PAGE}.md

${list}
`;
}

/** /prototype/all-components.md: every component, with what it is for. */
export function componentList(
  categories: PrototypeCategory[],
  siteUrl: string,
): string {
  const list = categories
    .map(({ title, components }) =>
      [
        `## ${title}`,
        '',
        ...components.map(
          ({ name, title: component, description }) =>
            `- [${component}](${siteUrl}/prototype/${name}.md): ${summary(description)}`,
        ),
      ].join('\n'),
    )
    .join('\n\n');
  return `# Gremorie components\n\n${list}\n`;
}
