import type { Meta, StoryObj } from '@storybook/react-vite';

// The React Assistant is a docs block, not a package (the Angular one ships
// in ng-ai); this dev-only showcase reaches into the docs app for it.
// eslint-disable-next-line @nx/enforce-module-boundaries
import { Assistant } from '../../docs/components/preview/blocks/assistant';
import { AccountAccess } from './cards/account-access';
import { ContributionHistory } from './cards/contribution-history';
import { PayoutThreshold } from './cards/payout-threshold';
import { ReceivingMethod } from './cards/receiving-method';
import { MonthlySpending } from './cards/monthly-spending';
import { TeamTasks } from './cards/team-tasks';
import { Masonry } from './masonry';

/**
 * The React showcase: a set of product cards built with Gremorie
 * components, in a fixed column order. The workbench embeds this
 * story (id `showcase--all`) next to the Angular one.
 */
const meta = {
  title: 'Showcase',
  parameters: { layout: 'fullscreen' },
} satisfies Meta;

export default meta;

export const All: StoryObj = {
  render: () => (
    <Masonry
      columns={[
        [
          <ContributionHistory key="contribution-history" />,
          <MonthlySpending key="monthly-spending" />,
        ],
        [
          <PayoutThreshold key="payout-threshold" />,
          <TeamTasks key="team-tasks" />,
        ],
        [<Assistant key="assistant" initialView="empty" />],
        [<AccountAccess key="account-access" />],
        [<ReceivingMethod key="receiving-method" />],
      ]}
    />
  ),
};
