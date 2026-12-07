import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { Assistant } from '@gremorie/ng-ai';

import { AccountAccess } from './cards/account-access';
import { ContributionHistory } from './cards/contribution-history';
import { MonthlySpending } from './cards/monthly-spending';
import { PayoutThreshold } from './cards/payout-threshold';
import { ReceivingMethod } from './cards/receiving-method';
import { TeamTasks } from './cards/team-tasks';

/**
 * The Angular showcase: a set of product cards built with Gremorie
 * components, in a fixed column order, mirroring the React showcase
 * (same id, `showcase--all`). Fixed 375px columns, 40px apart.
 */
const meta: Meta = {
  title: 'Showcase',
  parameters: { layout: 'fullscreen' },
  decorators: [
    moduleMetadata({
      imports: [
        ContributionHistory,
        MonthlySpending,
        PayoutThreshold,
        Assistant,
        AccountAccess,
        ReceivingMethod,
        TeamTasks,
      ],
    }),
  ],
};

export default meta;

export const All: StoryObj = {
  render: () => ({
    template: `
      <div class="flex min-h-screen items-start gap-10 bg-background p-10">
        <div class="flex w-[375px] shrink-0 flex-col gap-10">
          <showcase-contribution-history />
          <showcase-monthly-spending />
        </div>
        <div class="flex w-[375px] shrink-0 flex-col gap-10">
          <showcase-payout-threshold />
          <showcase-team-tasks />
        </div>
        <div class="flex w-[375px] shrink-0 flex-col gap-10">
          <ai-assistant initialView="empty" />
        </div>
        <div class="flex w-[375px] shrink-0 flex-col gap-10">
          <showcase-account-access />
        </div>
        <div class="flex w-[375px] shrink-0 flex-col gap-10">
          <showcase-receiving-method />
        </div>
      </div>
    `,
  }),
};
