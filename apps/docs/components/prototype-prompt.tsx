'use client';

import { cn } from '@gremorie/rx-core';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@gremorie/rx-display';
import { Button } from '@gremorie/rx-forms';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

import { PROTOTYPE_PROMPT, type PromptLanguage } from '@/lib/prototype-prompt';

const LABELS = {
  en: { title: 'Prompt for Claude', copy: 'Copy prompt', copied: 'Copied' },
  pt: {
    title: 'Prompt para o Claude',
    copy: 'Copiar prompt',
    copied: 'Copiado',
  },
} as const;

/**
 * The starting prompt, whole and wrapped, with one button that copies it.
 * Shared by the home and the "Prototype with AI" page.
 */
export function PrototypePrompt({
  lang = 'en',
  className,
}: {
  lang?: PromptLanguage;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const labels = LABELS[lang];
  const prompt = PROTOTYPE_PROMPT[lang];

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
    <Card className={cn('not-prose', className)} data-slot="prototype-prompt">
      <CardHeader className="items-center">
        <CardTitle>{labels.title}</CardTitle>
        <CardAction>
          <Button onClick={copy} variant="secondary">
            {copied ? (
              <Check aria-hidden="true" />
            ) : (
              <Copy aria-hidden="true" />
            )}
            <span aria-live="polite">
              {copied ? labels.copied : labels.copy}
            </span>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="whitespace-pre-line text-sm leading-relaxed text-foreground wrap-anywhere">
          {prompt}
        </p>
      </CardContent>
    </Card>
  );
}
