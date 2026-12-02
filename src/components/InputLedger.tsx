import { Plus, Trash2 } from 'lucide-react';
import {
  CurrencyCode,
  PnLComputed,
  PnLInputs,
  formatMoney,
  getCurrencyConfig,
} from '../utils/pnl';

interface InputLedgerProps {
  inputs: PnLInputs;
  computed: PnLComputed;
  currency: CurrencyCode;
  onFieldChange: (field: keyof Omit<PnLInputs, 'customExpenses'>, value: string) => void;
  onAddCustomExpense: () => void;
  onUpdateCustomExpense: (id: string, key: 'name' | 'amount', value: string) => void;
  onRemoveCustomExpense: (id: string) => void;
}

interface NumberInputRowProps {
  id: string;
  label: string;
  hint?: string;
  value: string;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  onChange: (value: string) => void;
}

function NumberInputRow({
  id,
  label,
  hint,
  value,
  prefix,
  suffix,
  min,
  max,
  onChange,
}: NumberInputRowProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 py-2.5 border-b border-slate-100 dark:border-slate-800/80 last:border-b-0">
      <div className="min-w-0">
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-800 dark:text-slate-200"
        >
          {label}
        </label>
        {hint && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{hint}</p>
        )}
      </div>
      <div className="relative w-full sm:w-48 shrink-0">
        {prefix && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs font-mono text-slate-400 dark:text-slate-500"
          >
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          step="any"
          min={min}
          max={max}
          value={value}
          placeholder="0.00"
          onChange={(e) => onChange(e.target.value)}
          className={`w-full py-2 ${prefix ? 'pl-8' : 'pl-3'} ${
            suffix ? 'pr-8' : 'pr-3'
          } text-right font-mono tabular-nums text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-transparent transition-shadow`}
        />
        {suffix && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-mono text-slate-400 dark:text-slate-500"
          >
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

export function InputLedger({
  inputs,
  computed,
  currency,
  onFieldChange,
  onAddCustomExpense,
  onUpdateCustomExpense,
  onRemoveCustomExpense,
}: InputLedgerProps) {
  const currencySymbol = getCurrencyConfig(currency).symbol;

  return (
    <div className="space-y-6">
      {/* Organization & Reporting Period */}
      <section
        aria-label="Organization details"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="businessName"
              className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Organization / Business Name
            </label>
            <input
              id="businessName"
              type="text"
              value={inputs.businessName}
              placeholder="My Organization"
              onChange={(e) => onFieldChange('businessName', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-transparent"
            />
          </div>
          <div>
            <label
              htmlFor="periodLabel"
              className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5"
            >
              Accounting Period
            </label>
            <input
              id="periodLabel"
              type="text"
              value={inputs.periodLabel}
              placeholder="FY 2026 / Q1"
              onChange={(e) => onFieldChange('periodLabel', e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:border-transparent"
            />
          </div>
        </div>
      </section>

      {/* 1. Revenue & COGS */}
      <section
        aria-labelledby="section-revenue-cogs"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-2 border-b border-slate-200 dark:border-slate-800">
          <h2
            id="section-revenue-cogs"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-50"
          >
            1. Revenue & Cost of Goods Sold (COGS)
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            COGS: {formatMoney(computed.cogs, currency)}
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          <NumberInputRow
            id="revenue"
            label="Sales / Revenue"
            hint="Total gross sales or service income before expenses"
            value={inputs.revenue}
            prefix={currencySymbol}
            onChange={(val) => onFieldChange('revenue', val)}
          />
          <NumberInputRow
            id="openStock"
            label="Opening Stock"
            hint="Inventory value at the start of the period"
            value={inputs.openStock}
            prefix={currencySymbol}
            onChange={(val) => onFieldChange('openStock', val)}
          />
          <NumberInputRow
            id="purchases"
            label="Purchases"
            hint="Stock or raw materials purchased during the period"
            value={inputs.purchases}
            prefix={currencySymbol}
            onChange={(val) => onFieldChange('purchases', val)}
          />
          <NumberInputRow
            id="directExp"
            label="Direct Expenses"
            hint="Freight, direct production wages, manufacturing power"
            value={inputs.directExp}
            prefix={currencySymbol}
            onChange={(val) => onFieldChange('directExp', val)}
          />
          <NumberInputRow
            id="closeStock"
            label="Closing Stock (subtracted from COGS)"
            hint="Unsold inventory remaining at period end"
            value={inputs.closeStock}
            prefix={currencySymbol}
            onChange={(val) => onFieldChange('closeStock', val)}
          />
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-sm">
          <span className="text-slate-600 dark:text-slate-400">
            Gross Profit (Revenue − COGS)
          </span>
          <span
            className={`font-mono font-semibold tabular-nums ${
              computed.grossProfit >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {formatMoney(computed.grossProfit, currency, { signed: true })}
          </span>
        </div>
      </section>

      {/* 2. Operating Expenses */}
      <section
        aria-labelledby="section-opex"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-2 border-b border-slate-200 dark:border-slate-800">
          <h2
            id="section-opex"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-50"
          >
            2. Operating Expenses (Overheads)
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Total OpEx: {formatMoney(computed.opex, currency)}
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          <NumberInputRow
            id="rent"
            label="Rent & Lease"
            value={inputs.rent}
            prefix={currencySymbol}
            onChange={(val) => onFieldChange('rent', val)}
          />
          <NumberInputRow
            id="salaries"
            label="Salaries & Wages"
            hint="Administrative, office, and management payroll"
            value={inputs.salaries}
            prefix={currencySymbol}
            onChange={(val) => onFieldChange('salaries', val)}
          />
          <NumberInputRow
            id="utilities"
            label="Utilities"
            hint="Electricity, water, internet, phone"
            value={inputs.utilities}
            prefix={currencySymbol}
            onChange={(val) => onFieldChange('utilities', val)}
          />
          <NumberInputRow
            id="marketing"
            label="Marketing & Advertising"
            value={inputs.marketing}
            prefix={currencySymbol}
            onChange={(val) => onFieldChange('marketing', val)}
          />
          <NumberInputRow
            id="depreciation"
            label="Depreciation"
            hint="Wear and tear on equipment, vehicles, or property"
            value={inputs.depreciation}
            prefix={currencySymbol}
            onChange={(val) => onFieldChange('depreciation', val)}
          />
          <NumberInputRow
            id="otherOpex"
            label="Other Operating Expenses"
            hint="Software subscriptions, insurance, repairs, travel"
            value={inputs.otherOpex}
            prefix={currencySymbol}
            onChange={(val) => onFieldChange('otherOpex', val)}
          />
        </div>

        {/* Optional Custom Line Items */}
        {inputs.customExpenses.length > 0 && (
          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Additional Custom Operating Expenses
            </p>
            {inputs.customExpenses.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
              >
                <input
                  type="text"
                  value={item.name}
                  placeholder="Expense label (e.g. Legal Fees)"
                  aria-label="Custom expense name"
                  onChange={(e) =>
                    onUpdateCustomExpense(item.id, 'name', e.target.value)
                  }
                  className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-44">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs font-mono text-slate-400"
                    >
                      {currencySymbol}
                    </span>
                    <input
                      type="number"
                      step="any"
                      value={item.amount}
                      placeholder="0.00"
                      aria-label="Custom expense amount"
                      onChange={(e) =>
                        onUpdateCustomExpense(item.id, 'amount', e.target.value)
                      }
                      className="w-full py-2 pl-8 pr-3 text-right font-mono tabular-nums text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveCustomExpense(item.id)}
                    aria-label="Remove custom expense"
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-rose-600 hover:border-rose-300 dark:hover:border-rose-800 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onAddCustomExpense}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:text-sky-800 dark:hover:text-sky-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add custom expense line</span>
          </button>

          <div className="flex items-center gap-3 text-sm">
            <span className="text-slate-600 dark:text-slate-400">
              Operating Profit (EBIT)
            </span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                computed.ebit >= 0
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {formatMoney(computed.ebit, currency, { signed: true })}
            </span>
          </div>
        </div>
      </section>

      {/* 3. Interest & Tax */}
      <section
        aria-labelledby="section-interest-tax"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-2 border-b border-slate-200 dark:border-slate-800">
          <h2
            id="section-interest-tax"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-50"
          >
            3. Interest & Income Tax
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Tax Charged: {formatMoney(computed.tax, currency)}
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          <NumberInputRow
            id="interest"
            label="Interest Expense"
            hint="Loan interest, credit line charges, financing fees"
            value={inputs.interest}
            prefix={currencySymbol}
            onChange={(val) => onFieldChange('interest', val)}
          />
          <NumberInputRow
            id="taxRate"
            label="Tax Rate (%)"
            hint="Applied automatically only if Profit Before Tax is positive"
            value={inputs.taxRate}
            suffix="%"
            min={0}
            max={100}
            onChange={(val) => onFieldChange('taxRate', val)}
          />
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 text-sm">
          <span className="text-slate-600 dark:text-slate-400">
            Profit Before Tax (EBIT − Interest)
          </span>
          <span
            className={`font-mono font-semibold tabular-nums ${
              computed.pbt >= 0
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            {formatMoney(computed.pbt, currency, { signed: true })}
          </span>
        </div>
      </section>
    </div>
  );
}