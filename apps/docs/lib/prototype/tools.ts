import { compressToEncodedURIComponent } from 'lz-string';

import { PROTOTYPE_GUIDE_URL, type PromptLanguage } from './prompt';

/** The design system on Claude: a designer copies it to their account once. */
export const CLAUDE_DESIGN_SYSTEM_URL =
  'https://claude.ai/artifact/XNJA7dSep9ix6rmeinuy7k';

/** A finished prototype, made from the first example. */
export const READY_PROTOTYPE_URL =
  'https://claude.ai/artifact/VCD5iHcn1KeidTFeCv4Por';

/**
 * What makes the AI use the design system, at the end of every example. Tools
 * that build a project are told to install the package, because most of them
 * cannot open links: with "follow <url>" alone they stop without building.
 */
const INSTRUCTIONS = {
  en: {
    guide: `Build it with the Gremorie design system and follow ${PROTOTYPE_GUIDE_URL}`,
    install: `Install @gremorie/react from npm and build it with its components. Guide, if you can open links: ${PROTOTYPE_GUIDE_URL}`,
  },
  pt: {
    guide: `Use o design system do Gremorie e siga ${PROTOTYPE_GUIDE_URL}`,
    install: `Instale o @gremorie/react do npm e use os componentes dele. Guia, se você puder abrir links: ${PROTOTYPE_GUIDE_URL}`,
  },
} as const;

/**
 * The AI tools of the home section. `prefills` says whether the link opens the
 * tool with the prompt already written. Where it does not, the button copies
 * the prompt first, so the person only has to paste it.
 */
export const PROTOTYPE_TOOLS = [
  {
    id: 'claude',
    name: 'Claude',
    instructions: 'guide',
    prefills: true,
    href: (prompt: string) =>
      `https://claude.ai/new?q=${encodeURIComponent(prompt)}`,
  },
  {
    id: 'claude-code',
    name: 'Claude Code',
    instructions: 'guide',
    prefills: true,
    href: (prompt: string) =>
      `https://claude.ai/code?prompt=${encodeURIComponent(prompt)}`,
  },
  {
    id: 'chatgpt',
    name: 'ChatGPT',
    instructions: 'guide',
    prefills: true,
    // With search on, ChatGPT opens the link to the guide.
    href: (prompt: string) =>
      `https://chatgpt.com/?hints=search&prompt=${encodeURIComponent(prompt)}`,
  },
  {
    id: 'gemini',
    name: 'Gemini',
    instructions: 'guide',
    // Gemini ignores a prompt in the address.
    prefills: false,
    href: () => 'https://gemini.google.com/app',
  },
  {
    id: 'figma-make',
    name: 'Figma Make',
    instructions: 'install',
    prefills: true,
    // Figma Make reads the prompt compressed, not percent-encoded.
    href: (prompt: string) =>
      `https://www.figma.com/make/new#prompt=${compressToEncodedURIComponent(prompt)}`,
  },
  {
    id: 'lovable',
    name: 'Lovable',
    instructions: 'install',
    prefills: true,
    href: (prompt: string) =>
      `https://lovable.dev/#prompt=${encodeURIComponent(prompt)}`,
  },
] as const;

export type PrototypeTool = (typeof PROTOTYPE_TOOLS)[number];

/** The complete prompt for one example screen, ready to send in one tool. */
export function examplePrompt(
  lang: PromptLanguage,
  tool: PrototypeTool,
  screen: string,
): string {
  const sentence = `${screen.charAt(0).toUpperCase()}${screen.slice(1)}.`;
  const ask =
    lang === 'pt'
      ? `Crie um protótipo desta tela: ${sentence}`
      : `Create a prototype of this screen: ${sentence}`;
  return `${ask}\n\n${INSTRUCTIONS[lang][tool.instructions]}`;
}
