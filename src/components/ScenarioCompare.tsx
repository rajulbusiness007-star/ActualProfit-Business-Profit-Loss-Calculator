import { Trash2, Upload } from 'lucide-react';
import {
  SavedScenario,
  calculatePnL,
  formatMoney,
  formatPercent,
} from '../utils/pnl';

interface ScenarioCompareProps {
  scenarios: SavedScenario[];
  onLoadScenario: (scenario: SavedScenario) => void;
  onDeleteScenario: (id: string) => void;
  onSaveCurrent: () => void;
}

export function ScenarioCompare({
  scenarios,
  onLoadScenario,
  onDeleteScenario,
  onSaveCurrent,
}: ScenarioCompareProps) {
  return (
    <section
      aria-labelledby="scenarios-heading"
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2
            id="scenarios-heading"
            className="font-display text-xl font-bold text-slate-900 dark:text-slate-50"
          >
            Saved Scenarios Comparison
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Stored locally in your browser—compare different periods, budgets, or business
            models side by side.
          </p>
        </div>
        <button
          type="button"
          onClick={onSaveCurrent}
          className="px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Save Current Snapshot
        </button>
      </div>

      {scenarios.length === 0 ? (
        <div className="py-12 text-center max-w-md mx-auto">
          <p className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            No saved scenarios yet
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
            Enter your business numbers in the calculator and click &ldquo;Save
            Scenario&rdquo; to compare periods like Q1 vs. Q2 or best-case vs. lean
            forecasts.
          </p>
          <button
            type="button"
            onClick={onSaveCurrent}
            className="mt-4 px-4 py-2 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Save Current Numbers Now
          </button>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4">Scenario / Period</th>
                <th className="py-2.5 px-3 text-right">Revenue</th>
                <th className="py-2.5 px-3 text-right">Total Expenses</th>
                <th className="py-2.5 px-3 text-right">Gross Profit</th>
                <th className="py-2.5 px-3 text-right">Actual Net Profit / Loss</th>
                <th className="py-2.5 px-3 text-right">Net Margin</th>
                <th className="py-2.5 pl-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {scenarios.map((sc) => {
                const res = calculatePnL(sc.inputs);
                return (
                  <tr
                    key={sc.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 pr-4">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {sc.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {sc.inputs.periodLabel || 'Period'} · {sc.savedAt}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {formatMoney(res.revenue, sc.currency)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {formatMoney(res.totalExpenses, sc.currency)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {formatMoney(res.grossProfit, sc.currency, { signed: true })}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono font-semibold tabular-nums ${
                        res.netProfit >= 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {formatMoney(res.netProfit, sc.currency, { signed: true })}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {formatPercent(res.netMarginPct)}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onLoadScenario(sc)}
                          title="Load into calculator"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Load</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteScenario(sc.id)}
                          aria-label={`Delete ${sc.name}`}
                          className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-800 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}