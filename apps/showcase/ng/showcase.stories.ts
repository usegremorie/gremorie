import type { Meta, StoryObj } from '@storybook/angular';
import { moduleMetadata } from '@storybook/angular';
import { Assistant } from '@gremorie/ng-ai';

import { AccountAccess } from './cards/account-access';
import { AccountMenu } from './cards/account-menu';
import { BuyInvestment } from './cards/buy-investment';
import { CardBalance } from './cards/card-balance';
import { ClaimableBalance } from './cards/claimable-balance';
import { ConnectBank } from './cards/connect-bank';
import { ContributionHistory } from './cards/contribution-history';
import { MonthlySpending } from './cards/monthly-spending';
import { PayoutThreshold } from './cards/payout-threshold';
import { PowerUsage } from './cards/power-usage';
import { Preferences } from './cards/preferences';
import { ReceivingMethod } from './cards/receiving-method';
import { RecentTransactions } from './cards/recent-transactions';
import { SavingsTargets } from './cards/savings-targets';
import { ScanToConnect } from './cards/scan-to-connect';
import { SocialLinks } from './cards/social-links';
import { StockHoldings } from './cards/stock-holdings';
import { StockPerformance } from './cards/stock-performance';
import { SyncingAccounts } from './cards/syncing-accounts';
import { TransferFunds } from './cards/transfer-funds';
import { UpcomingPayments } from './cards/upcoming-payments';
import { YearlyActivity } from './cards/yearly-activity';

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
        AccountMenu,
        BuyInvestment,
        CardBalance,
        ClaimableBalance,
        ConnectBank,
        ContributionHistory,
        CoverArt,
        DistributeTrack,
        DividendIncome,
        DollarCostAveraging,
        ExploreCatalog,
        FrontDoor,
        HelpCenter,
        KitchenIsland,
        LivingRoom,
        LoadingCard,
        MonthlySpending,
        NewMilestone,
        Notifications,
        OverviewMenu,
        PaymentDue,
        PaymentSettings,
        PayoutThreshold,
        PowerUsage,
        Preferences,
        ReceivingMethod,
        RecentTransactions,
        SavingsTargets,
        ScanToConnect,
        SocialLinks,
        StockHoldings,
        StockPerformance,
        SyncingAccounts,
        TransferFunds,
        UpcomingPayments,
        YearlyActivity,
        Assistant,
      ],
    }),
  ],
};

export default meta;

// Same columns, rows and classes as the React Masonry
// (apps/showcase/rx/masonry.tsx + columns.tsx); keep the two in sync.
const COLUMN =
  'flex w-full flex-col gap-6 md:w-(--showcase-column) md:shrink-0 md:gap-10';
const DOUBLE = `${COLUMN} md:w-[calc(var(--showcase-column)*2+var(--spacing)*10)]`;

export const All: StoryObj = {
  render: () => ({
    props: { COLUMN, DOUBLE },
    template: `
      <div class="flex min-h-screen items-start gap-10 bg-background p-10">
        <div class="flex w-[375px] shrink-0 flex-col gap-10">
          <showcase-contribution-history />
          <showcase-monthly-spending />
        </div>
        <div class="flex w-[375px] shrink-0 flex-col gap-10">
          <showcase-payout-threshold />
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
