import { DEPLOYMENT_URL } from '@/lib/site';

/**
 * What a designer says to start a prototype, in any AI tool, on the "Prototype
 * with AI" page. The example screens are shared with the home section, which
 * writes a prompt for each tool (see tools.ts).
 *
 * It is one sentence on purpose. Everything the assistant needs to know lives
 * at PROTOTYPE_GUIDE_URL, which the sentence names: by name alone, assistants
 * find old package listings instead of this site.
 */
export const PROTOTYPE_GUIDE_URL = `${DEPLOYMENT_URL}/prototype.md`;

export const PROTOTYPE_SCREENS = {
  en: [
    {
      id: 'inbox',
      label: 'Support inbox',
      screen: 'a support inbox where an assistant drafts each reply',
    },
    {
      id: 'dashboard',
      label: 'Sales dashboard',
      screen: 'a sales dashboard with revenue by month and the top accounts',
    },
    {
      id: 'settings',
      label: 'Settings',
      screen: 'a notification settings page, grouped by channel',
    },
    { id: 'own', label: 'Your screen', screen: '[describe your screen]' },
  ],
  pt: [
    {
      id: 'inbox',
      label: 'Caixa de entrada',
      screen:
        'uma caixa de entrada de suporte em que um assistente rascunha cada resposta',
    },
    {
      id: 'dashboard',
      label: 'Painel de vendas',
      screen:
        'um painel de vendas com a receita por mês e as principais contas',
    },
    {
      id: 'settings',
      label: 'Configurações',
      screen: 'uma página de configurações de notificação, agrupadas por canal',
    },
    { id: 'own', label: 'Sua tela', screen: '[descreva a sua tela]' },
  ],
} as const;

export type PromptLanguage = keyof typeof PROTOTYPE_SCREENS;

export function prototypePrompt(lang: PromptLanguage, screen: string): string {
  return lang === 'pt'
    ? `Com o design system do Gremorie, crie um protótipo de ${screen}. Siga ${PROTOTYPE_GUIDE_URL}`
    : `Using the Gremorie design system, create a prototype of ${screen}. Follow ${PROTOTYPE_GUIDE_URL}`;
}
