export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP' | 'CAD' | 'AUD' | 'JPY';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
}

export const CURRENCIES: CurrencyConfig[] = [
  { code: 'USD', symbol: '$', label: 'USD ($)', locale: 'en-US' },
  { code: 'INR', symbol: '₹', label: 'INR (₹)', locale: 'en-IN' },
  { code: 'EUR', symbol: '€', label: 'EUR (€)', locale: 'en-IE' },
  { code: 'GBP', symbol: '£', label: 'GBP (£)', locale: 'en-GB' },
  { code: 'CAD', symbol: 'CA$', label: 'CAD (CA$)', locale: 'en-CA' },
  { code: 'AUD', symbol: 'A$', label: 'AUD (A$)', locale: 'en-AU' },
  { code: 'JPY', symbol: '¥', label: 'JPY (¥)', locale: 'ja-JP' },
];

export interface CustomExpenseItem {
  id: string;
  name: string;
  amount: string;
}

export interface PnLInputs {
  businessName: string;
  periodLabel: string;
  // 1. Revenue & COGS
  revenue: string;
  openStock: string;
  purchases: string;
  directExp: string;
  closeStock: string;
  // 2. Operating Expenses
  rent: string;
  salaries: string;
  utilities: string;
  marketing: string;
  depreciation: string;
  otherOpex: string;
  customExpenses: CustomExpenseItem[];
  // 3. Interest & Tax
  interest: string;
  taxRate: string;
}

export interface PnLComputed {
  revenue: number;
  openStock: number;
  purchases: number;
  directExp: number;
  closeStock: number;
  cogs: number;
  grossProfit: number;
  rent: number;
  salaries: number;
  utilities: number;
  marketing: number;
  depreciation: number;
  otherOpex: number;
  customOpexTotal: number;
  opex: number;
  ebit: number;
  interest: number;
  pbt: number;
  taxRate: number;
  tax: number;
  netProfit: number;
  grossMarginPct: number;
  operatingMarginPct: number;
  netMarginPct: number;
  totalExpenses: number;
  breakEvenRevenue: number | null;
  status: 'profit' | 'loss' | 'breakeven';
}

export interface SavedScenario {
  id: string;
  name: string;
  savedAt: string;
  currency: CurrencyCode;
  inputs: PnLInputs;
}

export interface BusinessPreset {
  id: string;
  label: string;
  description: string;
  inputs: PnLInputs;
}

export const EMPTY_INPUTS: PnLInputs = {
  businessName: 'My Organization',
  periodLabel: 'FY 2026',
  revenue: '',
  openStock: '',
  purchases: '',
  directExp: '',
  closeStock: '',
  rent: '',
  salaries: '',
  utilities: '',
  marketing: '',
  depreciation: '',
  otherOpex: '',
  customExpenses: [],
  interest: '',
  taxRate: '',
};

export const BUSINESS_PRESETS: BusinessPreset[] = [
  {
    id: 'retail',
    label: 'Retail Store',
    description: 'Inventory-heavy shop with opening/closing stock',
    inputs: {
      businessName: 'Harbor Goods Retail',
      periodLabel: 'Q4 2026',
      revenue: '185000',
      openStock: '32000',
      purchases: '94000',
      directExp: '6500',
      closeStock: '28500',
      rent: '14000',
      salaries: '26000',
      utilities: '3200',
      marketing: '5800',
      depreciation: '2400',
      otherOpex: '3100',
      customExpenses: [],
      interest: '1800',
      taxRate: '21',
    },
  },
  {
    id: 'services',
    label: 'Service Agency',
    description: 'High gross margin with payroll & marketing focus',
    inputs: {
      businessName: 'Northline Advisory',
      periodLabel: 'Annual 2026',
      revenue: '420000',
      openStock: '0',
      purchases: '0',
      directExp: '38000',
      closeStock: '0',
      rent: '36000',
      salaries: '192000',
      utilities: '6400',
      marketing: '28500',
      depreciation: '7200',
      otherOpex: '14500',
      customExpenses: [],
      interest: '3200',
      taxRate: '24',
    },
  },
  {
    id: 'loss_example',
    label: 'Operating Loss Sample',
    description: 'Shows how high overheads turn gross profit into net loss',
    inputs: {
      businessName: 'Metro Roastery',
      periodLabel: 'Q1 2026',
      revenue: '68000',
      openStock: '12000',
      purchases: '31000',
      directExp: '4200',
      closeStock: '9500',
      rent: '15000',
      salaries: '18500',
      utilities: '2800',
      marketing: '4100',
      depreciation: '1600',
      otherOpex: '2200',
      customExpenses: [],
      interest: '1400',
      taxRate: '20',
    },
  },
];

export function parseNum(val: string | number | undefined): number {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (!val) return 0;
  const cleaned = val.replace(/,/g, '').trim();
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function calculatePnL(inputs: PnLInputs): PnLComputed {
  const revenue = parseNum(inputs.revenue);
  const openStock = parseNum(inputs.openStock);
  const purchases = parseNum(inputs.purchases);
  const directExp = parseNum(inputs.directExp);
  const closeStock = parseNum(inputs.closeStock);

  const cogs = openStock + purchases + directExp - closeStock;
  const grossProfit = revenue - cogs;

  const rent = parseNum(inputs.rent);
  const salaries = parseNum(inputs.salaries);
  const utilities = parseNum(inputs.utilities);
  const marketing = parseNum(inputs.marketing);
  const depreciation = parseNum(inputs.depreciation);
  const otherOpex = parseNum(inputs.otherOpex);
  const customOpexTotal = inputs.customExpenses.reduce(
    (sum, item) => sum + parseNum(item.amount),
    0
  );

  const opex =
    rent + salaries + utilities + marketing + depreciation + otherOpex + customOpexTotal;
  const ebit = grossProfit - opex;

  const interest = parseNum(inputs.interest);
  const pbt = ebit - interest;

  const rawTaxRate = parseNum(inputs.taxRate);
  const taxRate = Math.min(100, Math.max(0, rawTaxRate));
  const tax = pbt > 0 ? (pbt * taxRate) / 100 : 0;
  const netProfit = pbt - tax;

  const grossMarginPct = revenue !== 0 ? (grossProfit / revenue) * 100 : 0;
  const operatingMarginPct = revenue !== 0 ? (ebit / revenue) * 100 : 0;
  const netMarginPct = revenue !== 0 ? (netProfit / revenue) * 100 : 0;
  const totalExpenses = cogs + opex + interest + tax;

  const fixedCosts = opex + interest;
  const cmRatio = revenue > 0 ? grossProfit / revenue : 0;
  const breakEvenRevenue = cmRatio > 0 ? fixedCosts / cmRatio : null;

  let status: 'profit' | 'loss' | 'breakeven' = 'breakeven';
  if (netProfit > 0.004) status = 'profit';
  else if (netProfit < -0.004) status = 'loss';

  return {
    revenue,
    openStock,
    purchases,
    directExp,
    closeStock,
    cogs,
    grossProfit,
    rent,
    salaries,
    utilities,
    marketing,
    depreciation,
    otherOpex,
    customOpexTotal,
    opex,
    ebit,
    interest,
    pbt,
    taxRate,
    tax,
    netProfit,
    grossMarginPct,
    operatingMarginPct,
    netMarginPct,
    totalExpenses,
    breakEvenRevenue,
    status,
  };
}

export function getCurrencyConfig(code: CurrencyCode): CurrencyConfig {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

export function formatMoney(
  value: number,
  currencyCode: CurrencyCode,
  options?: { signed?: boolean; compact?: boolean }
): string {
  const cfg = getCurrencyConfig(currencyCode);
  const digits = currencyCode === 'JPY' ? 0 : 2;
  const abs = Math.abs(value);
  const formattedNumber = abs.toLocaleString(cfg.locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

  if (options?.signed) {
    if (value < -0.004) return `-${cfg.symbol}${formattedNumber}`;
    if (value > 0.004) return `${cfg.symbol}${formattedNumber}`;
    return `${cfg.symbol}${formattedNumber}`;
  }
  return value < -0.004
    ? `-${cfg.symbol}${formattedNumber}`
    : `${cfg.symbol}${formattedNumber}`;
}

export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

export function exportStatementToCSV(
  inputs: PnLInputs,
  computed: PnLComputed,
  currencyCode: CurrencyCode
): void {
  const cfg = getCurrencyConfig(currencyCode);
  const rows: [string, string][] = [
    ['Organization', inputs.businessName || 'My Organization'],
    ['Period', inputs.periodLabel || 'Current Period'],
    ['Currency', cfg.code],
    ['', ''],
    ['1. REVENUE & COST OF GOODS SOLD', 'Amount'],
    ['Sales / Revenue', computed.revenue.toFixed(2)],
    ['Opening Stock', computed.openStock.toFixed(2)],
    ['Purchases', computed.purchases.toFixed(2)],
    ['Direct Expenses (freight, wages, power)', computed.directExp.toFixed(2)],
    ['Closing Stock', computed.closeStock.toFixed(2)],
    ['Total COGS', computed.cogs.toFixed(2)],
    ['Gross Profit', computed.grossProfit.toFixed(2)],
    ['', ''],
    ['2. OPERATING EXPENSES', 'Amount'],
    ['Rent', computed.rent.toFixed(2)],
    ['Salaries & Wages', computed.salaries.toFixed(2)],
    ['Utilities (electricity, water, internet)', computed.utilities.toFixed(2)],
    ['Marketing & Advertising', computed.marketing.toFixed(2)],
    ['Depreciation', computed.depreciation.toFixed(2)],
    ['Other Operating Expenses', computed.otherOpex.toFixed(2)],
    ...inputs.customExpenses
      .filter((c) => c.name.trim() || parseNum(c.amount) !== 0)
      .map((c): [string, string] => [
        c.name.trim() || 'Custom Expense',
        parseNum(c.amount).toFixed(2),
      ]),
    ['Total Operating Expenses', computed.opex.toFixed(2)],
    ['Operating Profit (EBIT)', computed.ebit.toFixed(2)],
    ['', ''],
    ['3. INTEREST & TAX', 'Amount'],
    ['Interest Expense', computed.interest.toFixed(2)],
    ['Profit Before Tax (PBT)', computed.pbt.toFixed(2)],
    [`Tax (${computed.taxRate.toFixed(2)}%)`, computed.tax.toFixed(2)],
    ['ACTUAL NET PROFIT / (LOSS)', computed.netProfit.toFixed(2)],
    ['', ''],
    ['SUMMARY RATIOS', 'Value'],
    ['Gross Margin %', `${computed.grossMarginPct.toFixed(2)}%`],
    ['Operating Margin %', `${computed.operatingMarginPct.toFixed(2)}%`],
    ['Net Margin %', `${computed.netMarginPct.toFixed(2)}%`],
    ['Total Expenses (All Deductions)', computed.totalExpenses.toFixed(2)],
    [
      'Break-even Revenue',
      computed.breakEvenRevenue === null ? 'N/A' : computed.breakEvenRevenue.toFixed(2),
    ],
  ];

  const csvContent = rows
    .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = (inputs.businessName || 'profit-loss')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.setAttribute('download', `${safeName}-pnl-statement.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}