/**
 * The prompt a designer starts a prototype with. One source for the home
 * section and the "Prototype with AI" page, so the two never drift.
 *
 * The rules a prototype follows (page setup, real components, how to explore
 * beyond the system, how to list the pieces) live in the design system's own
 * README, not here: the prompt only sends Claude there and describes a screen.
 */

/** The published Gremorie design system on Claude. */
export const DESIGN_SYSTEM_URL =
  'https://claude.ai/artifact/XNJA7dSep9ix6rmeinuy7k';

export const PROTOTYPE_PROMPT = {
  en: `Build an interactive prototype as an artifact, using the Gremorie Design System.
Use my copy of it if I have one. Otherwise use ${DESIGN_SYSTEM_URL}
Read its README first and follow it. Use the real components, not lookalikes.

The screen: a support inbox. Conversations on the left, the open one in the middle, and an assistant that drafts a reply I can edit before sending.

Include the loading, empty and error states. Make it work in light and dark, on desktop and on a phone.

When you finish, list the pieces you used, with a link to the documentation of each one.`,
  pt: `Crie um protótipo interativo como artefato, usando o Gremorie Design System.
Use a minha cópia dele, se eu tiver uma. Senão, use ${DESIGN_SYSTEM_URL}
Leia o README dele primeiro e siga o que está lá. Use os componentes reais, não imitações.

A tela: uma caixa de entrada de suporte. As conversas à esquerda, a conversa aberta no meio e um assistente que rascunha uma resposta que eu posso editar antes de enviar.

Inclua os estados de carregando, vazio e erro. Faça funcionar no claro e no escuro, no computador e no celular.

No fim, liste as peças que você usou, com o link da documentação de cada uma.`,
} as const;

export type PromptLanguage = keyof typeof PROTOTYPE_PROMPT;
