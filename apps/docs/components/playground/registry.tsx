'use client';

import { Button } from '@gremorie/rx-forms';
import {
  BanIcon,
  DownloadIcon,
  PaletteIcon,
  RulerIcon,
  ShapesIcon,
  TypeIcon,
  type LucideIcon,
} from 'lucide-react';

import type {
  UsageExtras,
  UsageFramework,
  UsageValues,
} from '@gremorie/contracts';
import type { ReactNode } from 'react';

/**
 * What a component brings to the docs playground beyond its contract. The
 * contract (`@gremorie/contracts`) already describes the props, their options
 * and defaults, and the demo content controls; this adds only what cannot be
 * data: how to render the live React element, and the per-edition markup of
 * the content (children, icon imports) for the generated snippet.
 */
export interface PlaygroundSpec {
  render: (values: UsageValues) => ReactNode;
  extras: (values: UsageValues, fw: UsageFramework) => UsageExtras;
  /** Row icon per control name; controls without one get a generic icon. */
  icons?: Record<string, LucideIcon>;
}

/** Text that is safe inside JSX children and an HTML attribute. */
const text = (v: string | number | boolean | undefined) =>
  String(v ?? '').replace(/[<>{}"`]/g, '');

const button: PlaygroundSpec = {
  render: (v) => {
    const props = {
      variant: v.variant as 'default',
      size: v.size as 'default',
      disabled: Boolean(v.disabled),
    };
    // Size "icon" is icon-only: the label becomes the accessible name.
    return v.size === 'icon' ? (
      <Button aria-label={text(v.label)} {...props}>
        <DownloadIcon />
      </Button>
    ) : (
      <Button {...props}>
        {v.icon ? <DownloadIcon /> : null}
        {text(v.label)}
      </Button>
    );
  },
  extras: (v, fw) => {
    const label = text(v.label);
    const iconOnly = v.size === 'icon';
    const withIcon = iconOnly || Boolean(v.icon);
    const icon =
      fw === 'rx' ? '<DownloadIcon />' : '<ng-icon name="lucideDownload" />';
    const children = iconOnly ? [icon] : withIcon ? [icon, label] : [label];
    const attrs = iconOnly
      ? [fw === 'rx' ? `aria-label="${label}"` : `ariaLabel="${label}"`]
      : [];
    if (!withIcon) return { children, attrs };
    return fw === 'rx'
      ? {
          children,
          attrs,
          imports: ["import { DownloadIcon } from 'lucide-react';"],
        }
      : {
          children,
          attrs,
          imports: [
            "import { NgIcon, provideIcons } from '@ng-icons/core';",
            "import { lucideDownload } from '@ng-icons/lucide';",
          ],
          ngImports: ['NgIcon'],
          ngProviders: '[provideIcons({ lucideDownload })]',
        };
  },
  icons: {
    variant: PaletteIcon,
    size: RulerIcon,
    disabled: BanIcon,
    label: TypeIcon,
    icon: ShapesIcon,
  },
};

/** Components with a playground, by contract name. */
export const PLAYGROUNDS: Record<string, PlaygroundSpec> = { button };
