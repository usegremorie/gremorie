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
import { CoverArt } from './cards/cover-art';
import { DistributeTrack } from './cards/distribute-track';
import { DividendIncome } from './cards/dividend-income';
import { DollarCostAveraging } from './cards/dollar-cost-averaging';
import { ExploreCatalog } from './cards/explore-catalog';
import { FrontDoor } from './cards/front-door';
import { HelpCenter } from './cards/help-center';
import { KitchenIsland } from './cards/kitchen-island';
import { LivingRoom } from './cards/living-room';
import { LoadingCard } from './cards/loading-card';
import { MonthlySpending } from './cards/monthly-spending';
import { NewMilestone } from './cards/new-milestone';
import { Notifications } from './cards/notifications';
import { OverviewMenu } from './cards/overview-menu';
import { PaymentDue } from './cards/payment-due';
import { PaymentSettings } from './cards/payment-settings';
import { PayoutThreshold } from './cards/payout-threshold';
import { TeamTasks } from './cards/team-tasks';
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
        TeamTasks,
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

// Same order and classes as the React Masonry
// (apps/showcase/rx/masonry.tsx + columns.tsx); keep the two in sync.
const ITEM = 'mb-6 block break-inside-avoid md:mb-10';

export const All: StoryObj = {
  render: () => ({
    props: { ITEM },
    template: `
      <div class="min-h-screen bg-background p-10">
        <div
          data-slot="showcase-masonry"
          class="[--showcase-column:375px] [column-width:var(--showcase-column)] gap-6 md:gap-10"
        >
          <div data-slot="showcase-item" [class]="ITEM"><showcase-contribution-history /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-distribute-track /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-scan-to-connect /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-dividend-income /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-dollar-cost-averaging /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-syncing-accounts /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-payout-threshold /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-team-tasks /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-claimable-balance /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-preferences /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-monthly-spending /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-kitchen-island /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-savings-targets /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-buy-investment /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-recent-transactions /></div>
          <div data-slot="showcase-item" [class]="ITEM"><div class="grid grid-cols-2 items-start gap-4"><showcase-overview-menu /><showcase-account-menu /></div></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-help-center /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-payment-settings /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-front-door /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-stock-holdings /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-account-access /></div>
          <div data-slot="showcase-item" [class]="ITEM"><div class="grid grid-cols-2 items-start gap-4"><showcase-card-balance /><showcase-payment-due /></div></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-yearly-activity /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-transfer-funds /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-cover-art /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-loading-card /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-receiving-method /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-power-usage /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-connect-bank /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-upcoming-payments /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-living-room /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-stock-performance /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-explore-catalog /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-new-milestone /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-social-links /></div>
          <div data-slot="showcase-item" [class]="ITEM"><showcase-notifications /></div>
          <div data-slot="showcase-item" [class]="ITEM"><ai-assistant initialView="empty" /></div>
        </div>
      </div>
    `,
  }),
};
