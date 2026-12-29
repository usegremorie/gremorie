import { Button } from '@gremorie/rx-forms';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

import { PrototypeTools } from './prototype-tools';

import type { PromptLanguage } from '@/lib/prototype/prompt';

const HEAD = {
  en: {
    title: 'Prototype with the real components',
    lead: 'For product designers. Pick the AI you already use, try an example, then ask for any screen. You get a working prototype made of the same pieces that go to production.',
    guide: 'Read the designer guide',
  },
  pt: {
    title: 'Prototipe com os componentes reais',
    lead: 'Para designers de produto. Escolha a IA que você já usa, teste um exemplo e depois peça qualquer tela. Você recebe um protótipo que funciona, feito das mesmas peças que vão para produção.',
    guide: 'Ler o guia do designer',
  },
} as const;

/**
 * For product designers: a prototype built from the real components, in the AI
 * tool they already use. One tab per tool, each with its steps and an example
 * prompt to try. The full guide is /get-started/prototyping.
 */
export function PrototypeSection({ lang }: { lang: string }) {
  const language: PromptLanguage = lang === 'pt' ? 'pt' : 'en';
  const head = HEAD[language];

  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold text-balance text-foreground sm:text-4xl">
              {head.title}
            </h2>
            <p className="mt-3 text-base text-muted-foreground">{head.lead}</p>
          </div>
          <Button variant="secondary" asChild>
            <Link href={`/${lang}/get-started/prototyping`}>
              {head.guide}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <PrototypeTools lang={language} />
      </div>
    </section>
  );
}
