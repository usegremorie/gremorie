import { Button } from '@gremorie/rx-forms';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

import { PrototypePrompt } from '@/components/prototype-prompt';
import { DESIGN_SYSTEM_URL } from '@/lib/prototype-prompt';

const STEPS = [
  {
    title: 'Copy the design system',
    description:
      'Open Gremorie on Claude and copy it to your account. Nothing to install, no Git.',
  },
  {
    title: 'Describe the screen',
    description:
      'Paste the prompt and swap in your own screen. Claude builds it with the components your developers install.',
  },
  {
    title: 'Change anything',
    description:
      'Push it as far as you want. Every change stays in the prototype and never touches the design system.',
  },
  {
    title: 'Hand it over',
    description:
      'Ask which pieces the screen uses. Claude lists them with a link to the docs of each one.',
  },
];

/**
 * For product designers: a prototype built from the real components, started
 * by one prompt. Steps on the left, the prompt itself on the right. The full
 * guide is /get-started/prototyping.
 */
export function PrototypeSection({ lang }: { lang: string }) {
  return (
    <section className="py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
              Prototype with the real components
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              For product designers. Describe any screen, from a settings page
              to a chat, and get a working prototype made of the same pieces
              that go to production.
            </p>
          </div>
          <Button variant="secondary" asChild>
            <Link href={`/${lang}/get-started/prototyping`}>
              Read the designer guide
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-12 lg:grid-cols-2">
          <div>
            <ol className="flex flex-col gap-8">
              {STEPS.map((step, index) => (
                <li className="flex gap-4" key={step.title}>
                  <span
                    aria-hidden="true"
                    className="w-6 shrink-0 text-base font-medium text-muted-foreground tabular-nums"
                  >
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-base font-medium text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <Button asChild className="mt-8 ml-10">
              <a
                href={DESIGN_SYSTEM_URL}
                rel="noreferrer noopener"
                target="_blank"
              >
                Open the design system on Claude
                <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
          </div>
          <PrototypePrompt />
        </div>
      </div>
    </section>
  );
}
