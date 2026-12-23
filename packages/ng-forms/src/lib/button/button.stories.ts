import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';

import { Button } from './index';

/**
 * Button — primary click target. Angular parity port of React `Button` from
 * `@gremorie/rx-forms`.
 *
 * The component source lives in `@gremorie/ng-core` (ng-forms depends on
 * ng-core's `cn`/`buttonVariants`, so hosting it here would be circular) and is
 * re-exported from `@gremorie/ng-forms` to mirror the React package surface.
 * Exposes six visual variants and four size presets via a cva factory shared
 * verbatim with the React edition's class strings.
 */
const meta: Meta<Button> = {
  title: 'Inputs/Buttons/Button',
  component: Button,
  tags: ['autodocs'],
  decorators: [moduleMetadata({ imports: [Button] })],
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: [
        'default',
        'destructive',
        'outline',
        'secondary',
        'ghost',
        'link',
      ],
    },
    size: {
      control: 'select',
      options: ['default', 'sm', 'lg', 'icon'],
    },
    disabled: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<Button>;

/**
 * Workbench preset: renders the IDENTICAL use case as the React `Workbench`
 * story in `rx-forms`. Keep both datasets in sync.
 */
// Lucide "download" glyph, inline (ng-forms has no icon dependency).
const DOWNLOAD_ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></svg>`;

export const Workbench: StoryObj<Button & { label: string; icon: boolean }> = {
  parameters: { layout: 'padded' },
  // Demo controls from the contract (`label`, `icon`): the content, not props.
  // Size "icon" renders the icon alone, named by the label.
  args: {
    label: 'Button',
    icon: false,
    variant: 'default',
    size: 'default',
    disabled: false,
  },
  render: (args) => ({
    props: args,
    template: `
      @if (size === 'icon') {
        <ai-button [variant]="variant" size="icon" [disabled]="disabled" [ariaLabel]="label">
          ${DOWNLOAD_ICON}
        </ai-button>
      } @else {
        <ai-button [variant]="variant" [size]="size" [disabled]="disabled">
          @if (icon) {
            ${DOWNLOAD_ICON}
          }
          {{ label }}
        </ai-button>
      }
    `,
  }),
};

/** Every visual variant. */
export const Variants: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div class="flex flex-wrap items-center gap-3">
        <ai-button variant="default">default</ai-button>
        <ai-button variant="destructive">destructive</ai-button>
        <ai-button variant="outline">outline</ai-button>
        <ai-button variant="secondary">secondary</ai-button>
        <ai-button variant="ghost">ghost</ai-button>
        <ai-button variant="link">link</ai-button>
      </div>
    `,
  }),
};

/** The size presets (`sm`, `default`, `lg`). */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div class="flex items-center gap-3">
        <ai-button size="sm">Small</ai-button>
        <ai-button size="default">Default</ai-button>
        <ai-button size="lg">Large</ai-button>
      </div>
    `,
  }),
};

/** Disabled state across a few variants. */
export const Disabled: Story = {
  parameters: { controls: { disable: true } },
  render: () => ({
    template: `
      <div class="flex items-center gap-3">
        <ai-button [disabled]="true">Default</ai-button>
        <ai-button variant="outline" [disabled]="true">Outline</ai-button>
        <ai-button variant="destructive" [disabled]="true">Destructive</ai-button>
      </div>
    `,
  }),
};
