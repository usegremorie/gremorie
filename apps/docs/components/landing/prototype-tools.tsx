'use client';

import { Card, CardContent, FeaturedIcon } from '@gremorie/rx-display';
import { Button, ToggleGroup, ToggleGroupItem } from '@gremorie/rx-forms';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@gremorie/rx-navigation';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { type ReactNode, useEffect, useId, useState } from 'react';

import { ToolIcon } from './tool-icon';

import { PROTOTYPE_SCREENS, type PromptLanguage } from '@/lib/prototype/prompt';
import {
  CLAUDE_DESIGN_SYSTEM_URL,
  examplePrompt,
  PROTOTYPE_TOOLS,
  type PrototypeTool,
  READY_PROTOTYPE_URL,
} from '@/lib/prototype/tools';

type Step = { title: string; description: string; link?: string };

const LABELS = {
  en: {
    tools: 'AI tool',
    examples: 'Pick an example to try',
    prompt: 'Example prompt',
    copy: 'Copy prompt',
    copied: 'Copied',
    open: (tool: string) => `Open in ${tool}`,
    copyAndOpen: (tool: string) => `Copy and open ${tool}`,
    designSystem: 'Open the design system',
    ready: {
      title: 'See one ready',
      description:
        'A support inbox made from the first example. Select, edit and send a reply.',
      open: 'Open the prototype',
    },
  },
  pt: {
    tools: 'Ferramenta de IA',
    examples: 'Escolha um exemplo para testar',
    prompt: 'Prompt de exemplo',
    copy: 'Copiar prompt',
    copied: 'Copiado',
    open: (tool: string) => `Abrir no ${tool}`,
    copyAndOpen: (tool: string) => `Copiar e abrir o ${tool}`,
    designSystem: 'Abrir o design system',
    ready: {
      title: 'Veja um pronto',
      description:
        'Uma caixa de entrada de suporte feita com o primeiro exemplo. Selecione, edite e envie uma resposta.',
      open: 'Abrir o protótipo',
    },
  },
} as const;

/** What changes from one tool to the next: how to start, and the plan it needs. */
const START: Record<
  PromptLanguage,
  Record<PrototypeTool['id'], { steps: Step[]; plan: string }>
> = {
  en: {
    claude: {
      steps: [
        {
          title: 'Copy the design system, once',
          description:
            'Open the Gremorie Design System on Claude and copy it to your account.',
          link: CLAUDE_DESIGN_SYSTEM_URL,
        },
        {
          title: 'Try the example',
          description:
            'Open Claude with the prompt written and send it. The prototype opens next to the conversation.',
        },
      ],
      plan: 'Needs a paid Claude plan. The free one does not include design systems.',
    },
    'claude-code': {
      steps: [
        {
          title: 'Try the example',
          description:
            'Open Claude Code with the prompt written, choose No repository and send it. It saves the prototype as a page that opens in your browser.',
        },
      ],
      plan: 'Needs a paid Claude plan. The free one does not include Claude Code.',
    },
    chatgpt: {
      steps: [
        {
          title: 'Try the example',
          description:
            'Open ChatGPT with the prompt written and send it. It answers with the prototype as a page: preview it there, or save it and open it in your browser.',
        },
      ],
      plan: 'Works on the free plan, with a limit of messages.',
    },
    gemini: {
      steps: [
        {
          title: 'Try the example',
          description:
            'Copy the prompt and open Gemini. Paste it, choose Canvas and send it. The prototype opens next to the conversation.',
        },
      ],
      plan: 'Works on the free plan, with a Google account.',
    },
    'figma-make': {
      steps: [
        {
          title: 'Try the example',
          description:
            'Open Figma Make with the prompt written and send it. It installs the Gremorie components and builds the screen with them.',
        },
      ],
      plan: 'Works on the free Starter plan, with a monthly limit of AI credits.',
    },
    lovable: {
      steps: [
        {
          title: 'Try the example',
          description:
            'Open Lovable with the prompt written and send it. It installs the Gremorie components and builds the screen with them.',
        },
      ],
      plan: 'Works on the free plan, with 5 build credits a day.',
    },
  },
  pt: {
    claude: {
      steps: [
        {
          title: 'Copie o design system, uma vez',
          description:
            'Abra o Gremorie Design System no Claude e copie para a sua conta.',
          link: CLAUDE_DESIGN_SYSTEM_URL,
        },
        {
          title: 'Teste o exemplo',
          description:
            'Abra o Claude com o prompt escrito e envie. O protótipo abre ao lado da conversa.',
        },
      ],
      plan: 'Precisa de um plano pago do Claude. O gratuito não inclui design systems.',
    },
    'claude-code': {
      steps: [
        {
          title: 'Teste o exemplo',
          description:
            'Abra o Claude Code com o prompt escrito, escolha No repository e envie. Ele salva o protótipo em uma página que abre no navegador.',
        },
      ],
      plan: 'Precisa de um plano pago do Claude. O gratuito não inclui o Claude Code.',
    },
    chatgpt: {
      steps: [
        {
          title: 'Teste o exemplo',
          description:
            'Abra o ChatGPT com o prompt escrito e envie. Ele responde com o protótipo em uma página: veja ali mesmo, ou salve e abra no navegador.',
        },
      ],
      plan: 'Funciona no plano gratuito, com um limite de mensagens.',
    },
    gemini: {
      steps: [
        {
          title: 'Teste o exemplo',
          description:
            'Copie o prompt e abra o Gemini. Cole, escolha Canvas e envie. O protótipo abre ao lado da conversa.',
        },
      ],
      plan: 'Funciona no plano gratuito, com uma conta Google.',
    },
    'figma-make': {
      steps: [
        {
          title: 'Teste o exemplo',
          description:
            'Abra o Figma Make com o prompt escrito e envie. Ele instala os componentes do Gremorie e monta a tela com eles.',
        },
      ],
      plan: 'Funciona no plano gratuito, o Starter, com um limite mensal de créditos de IA.',
    },
    lovable: {
      steps: [
        {
          title: 'Teste o exemplo',
          description:
            'Abra o Lovable com o prompt escrito e envie. Ele instala os componentes do Gremorie e monta a tela com eles.',
        },
      ],
      plan: 'Funciona no plano gratuito, com 5 créditos de criação por dia.',
    },
  },
};

/** The same in every tool, once the example is running. */
const NEXT: Record<PromptLanguage, Step[]> = {
  en: [
    {
      title: 'Ask for your screen',
      description:
        'Describe it in the same conversation, in plain words, and change anything you want. Nothing there touches the design system.',
    },
    {
      title: 'Hand it over',
      description:
        'Ask which pieces the screen uses. The AI lists them with a link to the docs of each one.',
    },
  ],
  pt: [
    {
      title: 'Peça a sua tela',
      description:
        'Descreva na mesma conversa, em palavras simples, e mude o que quiser. Nada ali mexe no design system.',
    },
    {
      title: 'Entregue',
      description:
        'Pergunte quais peças a tela usa. A IA lista todas, com o link da documentação de cada uma.',
    },
  ],
};

/**
 * One tab per AI tool: numbered steps on the left, an example prompt on the
 * right. The chosen example is kept when the tool changes.
 */
export function PrototypeTools({ lang }: { lang: PromptLanguage }) {
  const labels = LABELS[lang];
  // The home asks for one of three examples; "your screen" is a blank to fill
  // in, which only makes sense on the guide page.
  const examples = PROTOTYPE_SCREENS[lang].filter(({ id }) => id !== 'own');
  const [example, setExample] = useState<string>('inbox');
  const screen = examples.find(({ id }) => id === example)?.screen ?? '';

  return (
    <Tabs className="gap-0" defaultValue="claude">
      {/* The divider is an inset shadow so the underline of the active tab can
          sit on it: a border would be outside the scrolling area. */}
      <div className="overflow-x-auto shadow-[inset_0_-1px_var(--border)] [scrollbar-width:none]">
        <TabsList
          aria-label={labels.tools}
          className="w-max justify-start gap-3.5 p-0 group-data-[orientation=horizontal]/tabs:h-11 sm:gap-6"
          variant="line"
        >
          {PROTOTYPE_TOOLS.map((tool) => (
            <TabsTrigger
              className="h-full flex-none px-0 focus-visible:ring-inset group-data-[orientation=horizontal]/tabs:after:-bottom-px"
              key={tool.id}
              value={tool.id}
            >
              <ToolIcon tool={tool.id} />
              {tool.name}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {PROTOTYPE_TOOLS.map((tool) => (
        <TabsContent
          className="grid grid-cols-[minmax(0,1fr)] items-start gap-10 pt-10 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-8"
          key={tool.id}
          value={tool.id}
        >
          <div className="flex flex-col gap-8">
            <ol className="flex flex-col gap-8">
              {[...START[lang][tool.id].steps, ...NEXT[lang]].map(
                (step, index) => (
                  <li className="flex gap-4" key={step.title}>
                    <FeaturedIcon
                      aria-hidden="true"
                      className="text-sm font-medium tabular-nums"
                      color="primary"
                      shape="circle"
                      size="sm"
                      theme="light"
                    >
                      {index + 1}
                    </FeaturedIcon>
                    {/* 4px centers the 24px title on the 32px circle. */}
                    <div className="min-w-0 pt-1">
                      <h3 className="text-base font-medium text-foreground">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                      {step.link ? (
                        <OutLink className="mt-3" href={step.link}>
                          {labels.designSystem}
                        </OutLink>
                      ) : null}
                    </div>
                  </li>
                ),
              )}
            </ol>
            <p className="text-sm text-muted-foreground">
              {START[lang][tool.id].plan}
            </p>
          </div>

          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <ExamplePrompt
              example={example}
              examples={examples}
              lang={lang}
              onExampleChange={setExample}
              prompt={examplePrompt(lang, tool, screen)}
              tool={tool}
            />
          </div>

          {tool.id === 'claude' ? (
            <div className="flex flex-col items-start gap-3 border-t pt-8 lg:col-start-1">
              <div>
                <h3 className="text-base font-medium text-foreground">
                  {labels.ready.title}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {labels.ready.description}
                </p>
              </div>
              <OutLink href={READY_PROTOTYPE_URL}>{labels.ready.open}</OutLink>
            </div>
          ) : null}
        </TabsContent>
      ))}
    </Tabs>
  );
}

/** The example to try: read-only, and exactly what gets copied or opened. */
function ExamplePrompt({
  lang,
  tool,
  examples,
  example,
  onExampleChange,
  prompt,
}: {
  lang: PromptLanguage;
  tool: PrototypeTool;
  examples: readonly { id: string; label: string }[];
  example: string;
  onExampleChange: (id: string) => void;
  prompt: string;
}) {
  const labels = LABELS[lang];
  const examplesLabel = useId();
  const [copied, setCopied] = useState(false);
  // The last piece of the guide's address moves to the next line whole.
  const breakAt = prompt.lastIndexOf('/') + 1;

  // "Copied" is about the prompt that was copied, not the one now on screen.
  useEffect(() => setCopied(false), [prompt]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable (permissions / insecure context): no-op.
    }
  }

  return (
    <Card data-slot="prototype-example">
      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h3
            className="text-sm leading-snug font-medium text-foreground"
            id={examplesLabel}
          >
            {labels.examples}
          </h3>
          <ToggleGroup
            aria-labelledby={examplesLabel}
            className="flex-wrap"
            onValueChange={(id) => {
              if (id) onExampleChange(id);
            }}
            size="sm"
            spacing={2}
            type="single"
            value={example}
            variant="outline"
          >
            {examples.map(({ id, label }) => (
              <ToggleGroupItem key={id} value={id}>
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="text-sm leading-snug font-medium text-foreground">
            {labels.prompt}
          </h3>
          <p className="rounded-lg border p-3 text-sm leading-relaxed whitespace-pre-wrap text-foreground wrap-anywhere sm:p-4">
            {prompt.slice(0, breakAt)}
            <wbr />
            {prompt.slice(breakAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <a
              href={tool.href(prompt)}
              onClick={tool.prefills ? undefined : copy}
              rel="noopener noreferrer"
              target="_blank"
            >
              <ToolIcon tool={tool.id} />
              {tool.prefills
                ? labels.open(tool.name)
                : labels.copyAndOpen(tool.name)}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
          <Button onClick={copy} variant="outline">
            {copied ? (
              <Check aria-hidden="true" />
            ) : (
              <Copy aria-hidden="true" />
            )}
            <span aria-live="polite">
              {copied ? labels.copied : labels.copy}
            </span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function OutLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Button asChild className={className} size="sm" variant="outline">
      <a href={href} rel="noopener noreferrer" target="_blank">
        {children}
        <ArrowUpRight aria-hidden="true" />
      </a>
    </Button>
  );
}
