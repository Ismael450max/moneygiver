
type TTabsTitle = {
    [key: string]: string | number;
};

type TDashboardTabIndex = {
    [key: string]: number;
};

export const tabs_title: TTabsTitle = Object.freeze({
    WORKSPACE: 'Workspace',
    CHART: 'Chart',
    SIGNAL_AI: 'Signal AI',
    ANALYSIS_TOOL: 'Analysis Tool',
    FREE_BOTS: 'Free Bots',
    BULK_TRADER: 'Bulk Trader',
    DTRADER: 'DTrader',
    TRADING_VIEW: 'TradingView',
    HEDGING_REPORTS: 'Hedging & Reports',
    DEPOSIT: 'Deposit',
});

export const DBOT_TABS: TDashboardTabIndex = Object.freeze({
    DASHBOARD: 0,
    BOT_BUILDER: 1,
    CHART: 2,
    TUTORIAL: 3,
    SIGNAL_AI: 4,
    ANALYSIS_TOOL: 5,
    FREE_BOTS: 6,
    BULK_TRADER: 7,
    DTRADER: 8,
    TRADING_VIEW: 9,
    HEDGING_REPORTS: 10,
    DEPOSIT: 11,
});

export const MAX_STRATEGIES = 10;

export const TAB_IDS = [
    'id-dbot-dashboard',
    'id-bot-builder',
    'id-charts',
    'id-tutorials',
    'id-signal-ai',
    'id-analysis-tool',
    'id-free-bots',
    'id-bulk-trader',
    'id-dtrader',
    'id-trading-view',
    'id-hedging-reports',
    'id-deposit',
];

export const DEBOUNCE_INTERVAL_TIME = 500;
