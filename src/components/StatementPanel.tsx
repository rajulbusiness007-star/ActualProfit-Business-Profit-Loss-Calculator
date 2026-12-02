import { ArrowDownRight, ArrowUpRight, BookmarkPlus, Minus, Printer } from 'lucide-react';
import {
  CurrencyCode,
  PnLComputed,
  PnLInputs,
  formatMoney,
  formatPercent,
} from '../utils/pnl';

interface StatementPanelProps {
  inputs: PnLInputs;
  computed: PnLComputed;
  currency: CurrencyCode;
  onSaveScenario: () => void;
  onPrint: () => void;
}

export function StatementPanel({
  inputs,
  computed,
  currency,
  onSaveScenario,
  onPrint,
}: StatementPanelProps) {
  const rev = Math.max(computed.revenue, 0);
  const totalOutflow =
    Math.max(computed.cogs, 0) +
    Math.max(computed.opex, 0) +
    Math.max(computed.interest, 0) +
    Math.max(computed.tax, 0);

  const denominator = Math.max(rev, totalOutflow, 1);
  const cogsPct = (Math.max(computed.cogs, 0) / denominator) * 100;
  const opexPct = (Math.max(computed.opex, 0) / denominator) * 100;
  const intTaxPct =
    ((Math.max(computed.interest, 0) + Math.max(computed.tax, 0)) / denominator) * 100;
  const profitPct =
    computed.netProfit > 0 ? (computed.netProfit / denominator) * 100 : 0;

  return (
    <aside
      aria-label="Live Profit and Loss Statement"
      className="print-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 lg:sticky lg:top-24"
    >
      {/* Header metadata — zero pills, clean dot separators */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
            Profit & Loss Statement
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            <span>{inputs.businessName.trim() || 'My Organization'}</span>
            <span aria-hidden="true"> · </span>
            <span>{inputs.periodLabel.trim() || 'Current Period'}</span>
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Currency: {currency}
          </span>
        </div>
      </div>

      {/* Actual Profit / Loss Verdict */}
      <div
        className={`mt-5 p-4 rounded-lg border ${
          computed.status === 'profit'
            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60'
            : computed.status === 'loss'
            ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/60'
            : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {computed.status === 'profit' ? (
              <ArrowUpRight
                className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0"
                aria-hidden="true"
              />
            ) : computed.status === 'loss' ? (
              <ArrowDownRight
                className="w-4 h-4 text-rose-700 dark:text-rose-400 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <Minus
                className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0"
                aria-hidden="true"
              />
            )}
            <span
              className={`text-xs font-bold tracking-wider uppercase ${
                computed.status === 'profit'
                  ? 'text-emerald-800 dark:text-emerald-300'
                  : computed.status === 'loss'
                  ? 'text-rose-800 dark:text-rose-300'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {computed.status === 'profit'
                ? 'Actual Net Profit'
                : computed.status === 'loss'
                ? 'Actual Net Loss'
                : 'Break-Even Result'}
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
            Net Margin: {formatPercent(computed.netMarginPct)}
          </span>
        </div>

        <p
          className={`mt-2 font-mono text-2xl sm:text-3xl font-bold tabular-nums tracking-tight ${
            computed.status === 'profit'
              ? 'text-emerald-700 dark:text-emerald-400'
              : computed.status === 'loss'
              ? 'text-rose-700 dark:text-rose-400'
              : 'text-slate-800 dark:text-slate-200'
          }`}
        >
          {computed.status === 'loss'
            ? `-${formatMoney(Math.abs(computed.netProfit), currency)}`
            : formatMoney(computed.netProfit, currency)}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          {computed.status === 'profit'
            ? 'Final take-home earnings after deducting COGS, overheads, interest, and taxes.'
            : computed.status === 'loss'
            ? 'Total expenses exceed total revenue by this amount.'
            : 'Enter revenue and expenses on the left to compute actual profit or loss.'}
        </p>
      </div>

      {/* Proportional Revenue Allocation Bar */}
      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
          <span>Revenue vs. Deduction Breakdown</span>
          <span className="font-mono tabular-nums">
            Rev: {formatMoney(computed.revenue, currency)}
          </span>
        </div>
        <div
          className="h-3 w-full rounded-full overflow-hidden bg-slate-100 dark:bg-slate-800 flex"
          role="img"
          aria-label="Proportional breakdown of COGS, Operating Expenses, Interest and Tax, and Net Profit"
        >
          {cogsPct > 0 && (
            <div
              style={{ width: `${cogsPct}%` }}
              className="bg-amber-500 dark:bg-amber-500/90 transition-all duration-200"
              title={`COGS: ${formatMoney(computed.cogs, currency)}`}
            />
          )}
          {opexPct > 0 && (
            <div
              style={{ width: `${opexPct}%` }}
              className="bg-sky-600 dark:bg-sky-500 transition-all duration-200"
              title={`Operating Expenses: ${formatMoney(computed.opex, currency)}`}
            />
          )}
          {intTaxPct > 0 && (
            <div
              style={{ width: `${intTaxPct}%` }}
              className="bg-slate-500 dark:bg-slate-400 transition-all duration-200"
              title={`Interest & Tax: ${formatMoney(computed.interest + computed.tax, currency)}`}
            />
          )}
          {profitPct > 0 && (
            <div
              style={{ width: `${profitPct}%` }}
              className="bg-emerald-600 dark:bg-emerald-500 transition-all duration-200"
              title={`Actual Profit: ${formatMoney(computed.netProfit, currency)}`}
            />
          )}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-amber-500" aria-hidden="true" />
            COGS
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-sky-600" aria-hidden="true" />
            OpEx
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-slate-500" aria-hidden="true" />
            Interest & Tax
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-xs bg-emerald-600" aria-hidden="true" />
            Actual Profit
          </span>
        </div>
      </div>

      {/* Structured Income Statement Table */}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <tbody>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="py-2 text-slate-700 dark:text-slate-300">Sales / Revenue</td>
              <td className="py-2 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {formatMoney(computed.revenue, currency)}
              </td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="py-2 text-slate-600 dark:text-slate-400">
                Less: Cost of Goods Sold (COGS)
              </td>
              <td className="py-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                ({formatMoney(computed.cogs, currency)})
              </td>
            </tr>
            <tr className="border-b-2 border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/50">
              <td className="py-2.5 px-1.5 font-semibold text-slate-900 dark:text-slate-50">
                Gross Profit
              </td>
              <td
                className={`py-2.5 px-1.5 text-right font-mono font-semibold tabular-nums ${
                  computed.grossProfit >= 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {formatMoney(computed.grossProfit, currency, { signed: true })}
              </td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="py-2 text-slate-600 dark:text-slate-400">
                Less: Operating Expenses
              </td>
              <td className="py-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                ({formatMoney(computed.opex, currency)})
              </td>
            </tr>
            <tr className="border-b-2 border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/50">
              <td className="py-2.5 px-1.5 font-semibold text-slate-900 dark:text-slate-50">
                Operating Profit (EBIT)
              </td>
              <td
                className={`py-2.5 px-1.5 text-right font-mono font-semibold tabular-nums ${
                  computed.ebit >= 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {formatMoney(computed.ebit, currency, { signed: true })}
              </td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="py-2 text-slate-600 dark:text-slate-400">
                Less: Interest Expense
              </td>
              <td className="py-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                ({formatMoney(computed.interest, currency)})
              </td>
            </tr>
            <tr className="border-b-2 border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/50">
              <td className="py-2.5 px-1.5 font-semibold text-slate-900 dark:text-slate-50">
                Profit Before Tax (PBT)
              </td>
              <td
                className={`py-2.5 px-1.5 text-right font-mono font-semibold tabular-nums ${
                  computed.pbt >= 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {formatMoney(computed.pbt, currency, { signed: true })}
              </td>
            </tr>
            <tr className="border-b border-slate-100 dark:border-slate-800">
              <td className="py-2 text-slate-600 dark:text-slate-400">
                Less: Tax ({computed.taxRate.toFixed(1)}%)
              </td>
              <td className="py-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                ({formatMoney(computed.tax, currency)})
              </td>
            </tr>
            <tr className="border-t-2 border-sky-600 dark:border-sky-500">
              <td className="py-3 font-display font-bold text-slate-900 dark:text-slate-50">
                Actual Net Profit / (Loss)
              </td>
              <td
                className={`py-3 text-right font-mono font-bold text-base tabular-nums ${
                  computed.netProfit >= 0
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {formatMoney(computed.netProfit, currency, { signed: true })}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Financial Ratios & Break-Even */}
      <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
          Key Ratios & Break-Even
        </h3>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Gross Margin %</dt>
            <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
              {formatPercent(computed.grossMarginPct)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">Net Margin %</dt>
            <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
              {formatPercent(computed.netMarginPct)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Total Expenses (All)
            </dt>
            <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
              {formatMoney(computed.totalExpenses, currency)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Break-even Revenue
            </dt>
            <dd className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
              {computed.breakEvenRevenue === null
                ? '—'
                : formatMoney(computed.breakEvenRevenue, currency)}
            </dd>
          </div>
        </dl>
      </div>

      {/* Statement Actions */}
      <div className="no-print mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onSaveScenario}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <BookmarkPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Save Scenario</span>
        </button>
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Print</span>
        </button>
      </div>
    </aside>
  );
}