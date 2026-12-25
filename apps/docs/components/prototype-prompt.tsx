'use client';

import { cn } from '@gremorie/rx-core';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@gremorie/rx-display';
import { Button, ToggleGroup, ToggleGroupItem } from '@gremorie/rx-forms';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

import {
  PROTOTYPE_SCREENS,
  prototypePrompt,
  type PromptLanguage,
} from '@/lib/prototype/prompt';

const LABELS = {
  en: {
    title: 'Say this to your AI',
    screens: 'Example screen',
    copy: 'Copy',
    copied: 'Copied',
  },
  pt: {
    title: 'Diga isto para a sua IA',
    screens: 'Tela de exemplo',
    copy: 'Copiar',
    copied: 'Copiado',
  },
} as const;

/**
 * The one sentence that starts a prototype, for a chosen example screen, with
 * a button that copies it. Shared by the home and the "Prototype with AI" page.
 */
export function PrototypePrompt({
  lang = 'en',
  className,
}: {
  lang?: PromptLanguage;
  className?: string;
}) {
  const screens = PROTOTYPE_SCREENS[lang];
  const [selected, setSelected] = useState<string>(screens[0].id);
  const [copied, setCopied] = useState(false);
  const labels = LABELS[lang];
  const { screen } = screens.find(({ id }) => id === selected) ?? screens[0];
  const prompt = prototypePrompt(lang, screen);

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
          <Button onClick={copy}>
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
      <CardContent className="flex flex-col gap-6">
        <p className="text-base leading-relaxed text-foreground wrap-anywhere">
          {prompt}
        </p>
        <ToggleGroup
          aria-label={labels.screens}
          className="flex-wrap"
          onValueChange={(id) => {
            if (!id) return;
            setSelected(id);
            setCopied(false);
          }}
          size="sm"
          spacing={2}
          type="single"
          value={selected}
          variant="outline"
        >
          {screens.map(({ id, label }) => (
            <ToggleGroupItem key={id} value={id}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </CardContent>
    </Card>
  );
}
