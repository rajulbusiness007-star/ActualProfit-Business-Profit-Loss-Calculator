import { CurrencyCode, PnLComputed, formatMoney, formatPercent } from '../utils/pnl';

interface DeductionGuideProps {
  computed: PnLComputed;
  currency: CurrencyCode;
  onJumpToCalculator: () => void;
}

export function DeductionGuide({
  computed,
  currency,
  onJumpToCalculator,
}: DeductionGuideProps) {
  const steps = [
    {
      stepNumber: '01',
      title: 'Calculate Cost of Goods Sold (COGS)',
      formula: 'Opening Stock + Purchases + Direct Expenses − Closing Stock',
      liveMath: `${formatMoney(computed.openStock, currency)} + ${formatMoney(
        computed.purchases,
        currency
      )} + ${formatMoney(computed.directExp, currency)} − ${formatMoney(
        computed.closeStock,
        currency
      )}`,
      resultLabel: 'COGS',
      resultValue: formatMoney(computed.cogs, currency),
      explanation:
        'COGS captures only the direct costs tied to producing or purchasing the goods you actually sold during the period. Unsold closing stock is subtracted because it remains an asset.',
    },
    {
      stepNumber: '02',
      title: 'Find Gross Profit',
      formula: 'Sales Revenue − COGS',
      liveMath: `${formatMoney(computed.revenue, currency)} − ${formatMoney(
        computed.cogs,
        currency
      )}`,
      resultLabel: 'Gross Profit',
      resultValue: formatMoney(computed.grossProfit, currency, { signed: true }),
      explanation:
        'Gross Profit shows how much money remains from sales after paying for direct product costs. It is NOT your actual profit yet—it must still cover your daily organization overheads.',
    },
    {
      stepNumber: '03',
      title: 'Deduct All Operating Expenses (Overheads)',
      formula: 'Gross Profit − (Rent + Salaries + Utilities + Marketing + Depreciation + Other)',
      liveMath: `${formatMoney(computed.grossProfit, currency, {
        signed: true,
      })} − ${formatMoney(computed.opex, currency)}`,
      resultLabel: 'Operating Profit (EBIT)',
      resultValue: formatMoney(computed.ebit, currency, { signed: true }),
      explanation:
        'Operating Expenses are the fixed and administrative costs required to keep the organization running regardless of sales volume. Deducting them reveals your core Operating Profit (EBIT).',
    },
    {
      stepNumber: '04',
      title: 'Deduct Financing & Interest Charges',
      formula: 'Operating Profit (EBIT) − Interest Expense',
      liveMath: `${formatMoney(computed.ebit, currency, { signed: true })} − ${formatMoney(
        computed.interest,
        currency
      )}`,
      resultLabel: 'Profit Before Tax (PBT)',
      resultValue: formatMoney(computed.pbt, currency, { signed: true }),
      explanation:
        'Before calculating taxes, deduct any loan interest or credit charges. This yields your Profit Before Tax (PBT).',
    },
    {
      stepNumber: '05',
      title: 'Deduct Tax to Reveal Actual Profit or Loss',
      formula: 'Profit Before Tax − Income Tax',
      liveMath: `${formatMoney(computed.pbt, currency, { signed: true })} − ${formatMoney(
        computed.tax,
        currency
      )}`,
      resultLabel:
        computed.netProfit >= 0 ? 'Actual Net Profit' : 'Actual Net Loss',
      resultValue: formatMoney(computed.netProfit, currency, { signed: true }),
      explanation:
        'Income tax is charged only if Profit Before Tax is positive. What remains after subtracting COGS, Operating Expenses, Interest, and Tax is the true, actual profit or actual loss of the organization.',
    },
  ];

  return (
    <section
      aria-labelledby="guide-heading"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-2xl">
          <h2
            id="guide-heading"
            className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 text-balance"
          >
            How Actual Profit & Actual Loss Are Calculated
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
            Revenue alone never tells you if a business is making money. Follow these five
            accounting deductions—populated below with your live numbers—to uncover your
            organization&apos;s actual bottom-line profit or loss.
          </p>
        </div>
        <button
          type="button"
          onClick={onJumpToCalculator}
          className="px-4 py-2 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Back to Calculator
        </button>
      </div>

      <div className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
        {steps.map((s) => (
          <div
            key={s.stepNumber}
            className="py-5 first:pt-2 last:pb-2 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
          >
            <div className="lg:col-span-6">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400">
                  {s.stepNumber}.
                </span>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-50">
                  {s.title}
                </h3>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed pl-7">
                {s.explanation}
              </p>
            </div>

            <div className="lg:col-span-6 pl-7 lg:pl-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {s.formula}
                </p>
                <p className="font-mono text-xs text-slate-700 dark:text-slate-300 mt-1 break-all tabular-nums">
                  {s.liveMath}
                </p>
              </div>
              <div className="sm:text-right shrink-0">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                  {s.resultLabel}
                </span>
                <span className="font-mono text-base font-bold tabular-nums text-slate-900 dark:text-slate-50">
                  {s.resultValue}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Break-Even Explainer */}
      <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-50">
            Finding Your Break-Even Revenue
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
            Break-even revenue is the exact sales level where Actual Profit equals zero.
            It is calculated as{' '}
            <span className="font-mono text-xs text-slate-800 dark:text-slate-200">
              (Operating Expenses + Interest) ÷ Gross Margin Ratio
            </span>
            . Any revenue above this threshold generates real profit; anything below
            results in an actual loss.
          </p>
        </div>
        <div className="bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Current Gross Margin: {formatPercent(computed.grossMarginPct)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Fixed Costs (OpEx + Interest):{' '}
              <span className="font-mono tabular-nums">
                {formatMoney(computed.opex + computed.interest, currency)}
              </span>
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              Break-Even Sales
            </span>
            <span className="font-mono text-lg font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {computed.breakEvenRevenue === null
                ? '—'
                : formatMoney(computed.breakEvenRevenue, currency)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}