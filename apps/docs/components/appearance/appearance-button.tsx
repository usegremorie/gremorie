'use client';

import { Button } from '@gremorie/rx-forms';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@gremorie/rx-overlays';
import { SwatchBookIcon } from 'lucide-react';

import {
  APPEARANCE_OPENER,
  setAppearanceOpen,
  useAppearanceOpen,
} from './appearance-open';
import { copyFor } from './copy';

/**
 * An icon button that opens the appearance panel from anywhere on the page:
 * the same icon and panel as the top-bar control. The panel itself lives in
 * the top bar (AppearanceControls); this only flips its shared open state.
 */
export function AppearanceButton({
  lang,
  variant = 'secondary',
}: {
  lang: string;
  variant?: 'secondary' | 'ghost' | 'outline';
}) {
  const t = copyFor(lang);
  const open = useAppearanceOpen();
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            aria-expanded={open}
            aria-haspopup="dialog"
            aria-label={t.appearance}
            onClick={() => setAppearanceOpen((o) => !o)}
            size="icon"
            variant={variant}
            {...{ [APPEARANCE_OPENER]: '' }}
          >
            <SwatchBookIcon aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>{t.appearance}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
