import { decompressFromEncodedURIComponent } from 'lz-string';
import { describe, expect, it } from 'vitest';

import { PROTOTYPE_GUIDE_URL, PROTOTYPE_SCREENS } from './prompt';
import { examplePrompt, PROTOTYPE_TOOLS } from './tools';

const languages = ['en', 'pt'] as const;

/** Reads the prompt back from a link, the way each tool does. */
function promptIn(id: string, href: string): string | null {
  const url = new URL(href);
  if (id === 'figma-make') {
    return decompressFromEncodedURIComponent(url.hash.replace('#prompt=', ''));
  }
  return (
    url.searchParams.get('q') ??
    url.searchParams.get('prompt') ??
    decodeURIComponent(url.hash.replace('#prompt=', ''))
  );
}

describe('prototype tools', () => {
  it.each(PROTOTYPE_TOOLS.filter(({ prefills }) => prefills))(
    '$name opens with the prompt that is on screen',
    (tool) => {
      for (const lang of languages) {
        for (const { screen } of PROTOTYPE_SCREENS[lang]) {
          const prompt = examplePrompt(lang, tool, screen);
          expect(promptIn(tool.id, tool.href(prompt))).toBe(prompt);
        }
      }
    },
  );

  it('ends every prompt with the guide', () => {
    for (const tool of PROTOTYPE_TOOLS) {
      for (const lang of languages) {
        const prompt = examplePrompt(lang, tool, 'a page');
        expect(prompt.slice(-PROTOTYPE_GUIDE_URL.length)).toBe(
          PROTOTYPE_GUIDE_URL,
        );
      }
    }
  });

  it('tells the tools that build a project to install the package', () => {
    const tool = (id: string) =>
      PROTOTYPE_TOOLS.find((candidate) => candidate.id === id) ??
      PROTOTYPE_TOOLS[0];
    expect(examplePrompt('en', tool('claude'), 'a settings page')).toBe(
      `Create a prototype of this screen: A settings page.\n\nBuild it with the Gremorie design system and follow ${PROTOTYPE_GUIDE_URL}`,
    );
    expect(examplePrompt('en', tool('figma-make'), 'a settings page')).toBe(
      `Create a prototype of this screen: A settings page.\n\nInstall @gremorie/react from npm and build it with its components. Guide, if you can open links: ${PROTOTYPE_GUIDE_URL}`,
    );
  });
});
