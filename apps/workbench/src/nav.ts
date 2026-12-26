import {
  Blocks,
  Bot,
  Calendar,
  ChartColumnBig,
  type LucideIcon,
  Layers,
  LayoutGrid,
  ListChecks,
  MessageCircle,
  Navigation,
  PanelsTopLeft,
  Sparkles,
  SquareMousePointer,
  SquarePen,
  Type,
  Wrench,
} from 'lucide-react';

/**
 * The component catalog, mirroring the docs information architecture
 * (apps/docs/content/components/meta.json) - the hierarchy we already defined.
 * Categories collapse/expand in the sidebar; a category with a single item
 * renders as a direct link (a leaf, e.g. Form). Only components that have a
 * workbench contract are interactive; the rest are shown as the roadmap.
 */
export interface NavCategory {
  /** Stable key. */
  key: string;
  /** Display label. */
  label: string;
  /** Sidebar icon. */
  icon: LucideIcon;
  /** Component names (must match contract names to be interactive). */
  items: string[];
}

export interface NavSection {
  title: string;
  categories: NavCategory[];
}

export const NAV: NavSection[] = [
  {
    // Blocks are a distinct surface in the docs IA (/blocks, separate from
    // /components). They are composed starting points, NOT primitives, so they
    // get their own section - never folded into a primitive category.
    title: 'Blocks',
    categories: [
      {
        key: 'blocks',
        label: 'Blocks',
        icon: Blocks,
        items: [
          'assistant',
          'dashboard',
          'sign-in',
          'settings-form',
          'empty-state',
        ],
      },
    ],
  },
  {
    title: 'AI',
    categories: [
      {
        key: 'chatbot',
        label: 'Chatbot',
        icon: Bot,
        items: [
          'chain-of-thought',
          'checkpoint',
          'confirmation',
          'context',
          'conversation',
          'inline-citation',
          'message',
          'model-selector',
          'plan',
          'prompt-input',
          'queue',
          'reasoning',
          'shimmer',
          'sources',
          'suggestion',
          'task',
          'tool',
        ],
      },
      {
        key: 'artifact',
        label: 'Artifact',
        icon: Sparkles,
        items: ['artifact', 'chart-artifact', 'code-block', 'web-preview'],
      },
      {
        key: 'utilities',
        label: 'Utilities',
        icon: Wrench,
        items: ['image', 'open-in-chat'],
      },
    ],
  },
  {
    title: 'Inputs',
    categories: [
      { key: 'form', label: 'Form', icon: SquarePen, items: ['form'] },
      {
        key: 'buttons',
        label: 'Buttons',
        icon: SquareMousePointer,
        items: ['button', 'button-group', 'fab', 'toggle', 'toggle-group'],
      },
      {
        key: 'text',
        label: 'Text',
        icon: Type,
        items: [
          'input',
          'input-group',
          'input-otp',
          'number-field',
          'textarea',
          'label',
        ],
      },
      {
        key: 'selection',
        label: 'Selection',
        icon: ListChecks,
        items: ['checkbox', 'radio-group', 'select', 'slider', 'switch'],
      },
      {
        key: 'date',
        label: 'Date',
        icon: Calendar,
        items: ['calendar', 'date-picker'],
      },
    ],
  },
  {
    title: 'Layout & display',
    categories: [
      {
        key: 'display',
        label: 'Display',
        icon: LayoutGrid,
        items: [
          'accordion',
          'avatar',
          'avatar-group',
          'badge',
          'card',
          'carousel',
          'collapsible',
          'item',
          'separator',
          'table',
        ],
      },
      {
        key: 'data',
        label: 'Data',
        icon: ChartColumnBig,
        items: [
          'area-chart',
          'bar-chart',
          'line-chart',
          'pie-chart',
          'radar-chart',
          'radial-chart',
          'scatter-chart',
          'chart-tooltip',
        ],
      },
      {
        key: 'containers',
        label: 'Containers',
        icon: PanelsTopLeft,
        items: ['aspect-ratio', 'resizable', 'scroll-area', 'stack'],
      },
    ],
  },
  {
    title: 'Interaction',
    categories: [
      {
        key: 'overlays',
        label: 'Overlays',
        icon: Layers,
        items: [
          'alert-dialog',
          'command',
          'context-menu',
          'dialog',
          'drawer',
          'dropdown-menu',
          'hover-card',
          'popover',
          'sheet',
          'sonner',
          'tooltip',
        ],
      },
      {
        key: 'navigation',
        label: 'Navigation',
        icon: Navigation,
        items: [
          'app-bar',
          'breadcrumb',
          'menubar',
          'navigation-menu',
          'pagination',
          'sidebar',
          'tab-bar',
          'tabs',
        ],
      },
      {
        key: 'feedback',
        label: 'Feedback',
        icon: MessageCircle,
        items: ['alert', 'empty', 'progress', 'skeleton'],
      },
    ],
  },
];

/** The category key that contains a given component (for auto-expanding). */
export function categoryOf(name: string): string | undefined {
  for (const section of NAV) {
    for (const cat of section.categories) {
      if (cat.items.includes(name)) return cat.key;
    }
  }
  return undefined;
}

/**
 * The showcase views, pinned at the top of the sidebar: the showcase cards
 * in each edition, plus a reference view to compare against.
 */
export type ShowcaseView = 'rx' | 'ng' | 'ref';

export const SHOWCASE: { view: ShowcaseView; label: string }[] = [
  { view: 'rx', label: 'React' },
  { view: 'ng', label: 'Angular' },
  { view: 'ref', label: 'Reference' },
];
