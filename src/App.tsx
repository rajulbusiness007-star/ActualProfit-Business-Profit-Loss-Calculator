/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Moon, RotateCcw, Sun, X } from 'lucide-react';
import { DeductionGuide } from './components/DeductionGuide';
import { InputLedger } from './components/InputLedger';
import { ScenarioCompare } from './components/ScenarioCompare';
import { StatementPanel } from './components/StatementPanel';
import { ActiveSection, TopBar } from './components/TopBar';
import {
  BUSINESS_PRESETS,
  CURRENCIES,
  CurrencyCode,
  EMPTY_INPUTS,
  PnLInputs,
  SavedScenario,
  calculatePnL,
  exportStatementToCSV,
  formatMoney,
  formatPercent,
} from './utils/pnl';

const STORAGE_INPUTS_KEY = 'actualprofit_draft_inputs_v1';
const STORAGE_CURRENCY_KEY = 'actualprofit_currency_v1';
const STORAGE_SCENARIOS_KEY = 'actualprofit_scenarios_v1';
const STORAGE_THEME_KEY = 'actualprofit_theme_v1';

function loadInitialInputs(): PnLInputs {
  try {
    const raw = localStorage.getItem(STORAGE_INPUTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PnLInputs>;
      return {
        ...EMPTY_INPUTS,
        ...parsed,
        customExpenses: Array.isArray(parsed.customExpenses)
          ? parsed.customExpenses
          : [],
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return EMPTY_INPUTS;
}

function loadInitialCurrency(): CurrencyCode {
  try {
    const raw = localStorage.getItem(STORAGE_CURRENCY_KEY) as CurrencyCode | null;
    if (raw && CURRENCIES.some((c) => c.code === raw)) return raw;
  } catch {
    // Ignore storage read errors
  }
  return 'USD';
}

function loadInitialScenarios(): SavedScenario[] {
  try {
    const raw = localStorage.getItem(STORAGE_SCENARIOS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

function loadInitialDark(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_THEME_KEY);
    if (raw === 'dark') return true;
    if (raw === 'light') return false;
  } catch {
    // Ignore storage read errors
  }
  return false;
}

export default function App() {
  const [inputs, setInputs] = useState<PnLInputs>(loadInitialInputs);
  const [currency, setCurrency] = useState<CurrencyCode>(loadInitialCurrency);
  const [scenarios, setScenarios] = useState<SavedScenario[]>(loadInitialScenarios);
  const [isDark, setIsDark] = useState<boolean>(loadInitialDark);
  const [activeSection, setActiveSection] = useState<ActiveSection>('calculator');

  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [scenarioNameInput, setScenarioNameInput] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_INPUTS_KEY, JSON.stringify(inputs));
    } catch {
      // Ignore storage errors
    }
  }, [inputs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CURRENCY_KEY, currency);
    } catch {
      // Ignore storage errors
    }
  }, [currency]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SCENARIOS_KEY, JSON.stringify(scenarios));
    } catch {
      // Ignore storage errors
    }
  }, [scenarios]);

  useEffect(() => {
    if (!feedbackMessage) return;
    const timer = window.setTimeout(() => setFeedbackMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

  const computed = useMemo(() => calculatePnL(inputs), [inputs]);

  const handleFieldChange = (
    field: keyof Omit<PnLInputs, 'customExpenses'>,
    value: string
  ) => {
    setInputs((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddCustomExpense = () => {
    const newItem = {
      id: `exp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: '',
      amount: '',
    };
    setInputs((prev) => ({
      ...prev,
      customExpenses: [...prev.customExpenses, newItem],
    }));
  };

  const handleUpdateCustomExpense = (
    id: string,
    key: 'name' | 'amount',
    value: string
  ) => {
    setInputs((prev) => ({
      ...prev,
      customExpenses: prev.customExpenses.map((item) =>
        item.id === id ? { ...item, [key]: value } : item
      ),
    }));
  };

  const handleRemoveCustomExpense = (id: string) => {
    setInputs((prev) => ({
      ...prev,
      customExpenses: prev.customExpenses.filter((item) => item.id !== id),
    }));
  };

  const handleApplyPreset = (presetInputs: PnLInputs, label: string) => {
    setInputs(presetInputs);
    setFeedbackMessage(`Loaded "${label}" sample figures`);
  };

  const handleResetAll = () => {
    setInputs(EMPTY_INPUTS);
    setFeedbackMessage('All figures cleared to zero');
  };

  const openSaveDialog = () => {
    const defaultTitle = `${inputs.businessName.trim() || 'My Organization'} — ${
      inputs.periodLabel.trim() || 'Snapshot'
    }`;
    setScenarioNameInput(defaultTitle);
    setIsSaveModalOpen(true);
  };

  const handleConfirmSaveScenario = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = scenarioNameInput.trim() || 'Untitled Scenario';
    const snapshot: SavedScenario = {
      id: `sc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      name: trimmed,
      savedAt: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      currency,
      inputs: {
        ...inputs,
        customExpenses: inputs.customExpenses.map((c) => ({ ...c })),
      },
    };
    setScenarios((prev) => [snapshot, ...prev]);
    setIsSaveModalOpen(false);
    setFeedbackMessage(`Saved scenario "${trimmed}"`);
  };

  const handleLoadScenario = (scenario: SavedScenario) => {
    setInputs(scenario.inputs);
    setCurrency(scenario.currency);
    setActiveSection('calculator');
    setFeedbackMessage(`Loaded "${scenario.name}"`);
  };

  const handleDeleteScenario = (id: string) => {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
    setFeedbackMessage('Scenario removed');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <TopBar
        activeSection={activeSection}
        onNavigate={setActiveSection}
        onExportCSV={() => exportStatementToCSV(inputs, computed, currency)}
      />

      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Page Heading + Workspace Toolbar */}
        <div className="no-print mb-6 pb-6 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="max-w-2xl">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
              Business Profit & Loss Calculator
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
              Enter your revenue, inventory, direct costs, operating overheads, interest,
              and tax rate. Everything updates in real time in your browser—no account or
              server required.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-1.5">
              <label htmlFor="currency-select" className="sr-only">
                Currency
              </label>
              <select
                id="currency-select"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-600 cursor-pointer"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setIsDark((prev) => !prev)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset to 0</span>
            </button>
          </div>
        </div>

        {/* Quick Sample Presets Bar + Inline Toast */}
        {activeSection === 'calculator' && (
          <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                Try sample figures:
              </span>
              {BUSINESS_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  title={preset.description}
                  onClick={() => handleApplyPreset(preset.inputs, preset.label)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {feedbackMessage && (
              <p
                role="status"
                className="text-xs font-medium text-sky-700 dark:text-sky-400"
              >
                {feedbackMessage}
              </p>
            )}
          </div>
        )}

        {activeSection !== 'calculator' && feedbackMessage && (
          <div className="no-print mb-4">
            <p
              role="status"
              className="text-xs font-medium text-sky-700 dark:text-sky-400"
            >
              {feedbackMessage}
            </p>
          </div>
        )}

        {/* Top 4-Column Summary KPI Strip */}
        {activeSection === 'calculator' && (
          <section
            aria-label="Key profit summary"
            className="no-print mb-6 grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Gross Profit
              </p>
              <p
                className={`mt-1 font-mono text-lg sm:text-xl font-bold tabular-nums ${
                  computed.grossProfit >= 0
                    ? 'text-slate-900 dark:text-slate-50'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {formatMoney(computed.grossProfit, currency, { signed: true })}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                Margin: {formatPercent(computed.grossMarginPct)}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Operating Profit (EBIT)
              </p>
              <p
                className={`mt-1 font-mono text-lg sm:text-xl font-bold tabular-nums ${
                  computed.ebit >= 0
                    ? 'text-slate-900 dark:text-slate-50'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {formatMoney(computed.ebit, currency, { signed: true })}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                Op. Margin: {formatPercent(computed.operatingMarginPct)}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Total Expenses (All)
              </p>
              <p className="mt-1 font-mono text-lg sm:text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
                {formatMoney(computed.totalExpenses, currency)}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                COGS + OpEx + Interest + Tax
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Actual Net {computed.netProfit < 0 ? 'Loss' : 'Profit'}
              </p>
              <p
                className={`mt-1 font-mono text-lg sm:text-xl font-bold tabular-nums ${
                  computed.netProfit > 0.004
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : computed.netProfit < -0.004
                    ? 'text-rose-700 dark:text-rose-400'
                    : 'text-slate-900 dark:text-slate-50'
                }`}
              >
                {formatMoney(computed.netProfit, currency, { signed: true })}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
                Net Margin: {formatPercent(computed.netMarginPct)}
              </p>
            </div>
          </section>
        )}

        {/* Active Section Views */}
        {activeSection === 'calculator' && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="no-print lg:col-span-7">
                <InputLedger
                  inputs={inputs}
                  computed={computed}
                  currency={currency}
                  onFieldChange={handleFieldChange}
                  onAddCustomExpense={handleAddCustomExpense}
                  onUpdateCustomExpense={handleUpdateCustomExpense}
                  onRemoveCustomExpense={handleRemoveCustomExpense}
                />
              </div>
              <div className="lg:col-span-5">
                <StatementPanel
                  inputs={inputs}
                  computed={computed}
                  currency={currency}
                  onSaveScenario={openSaveDialog}
                  onPrint={() => window.print()}
                />
              </div>
            </div>

            {/* Live Deduction Formula Preview below workbench */}
            <div className="no-print mt-10">
              <DeductionGuide
                computed={computed}
                currency={currency}
                onJumpToCalculator={() =>
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }
              />
            </div>
          </>
        )}

        {activeSection === 'guide' && (
          <DeductionGuide
            computed={computed}
            currency={currency}
            onJumpToCalculator={() => setActiveSection('calculator')}
          />
        )}

        {activeSection === 'scenarios' && (
          <ScenarioCompare
            scenarios={scenarios}
            onLoadScenario={handleLoadScenario}
            onDeleteScenario={handleDeleteScenario}
            onSaveCurrent={openSaveDialog}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>
            ActualProfit · All calculations run privately inside your browser with zero
            server storage.
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveSection('calculator')}
              className="hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              Calculator
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('guide')}
              className="hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              Formula Guide
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('scenarios')}
              className="hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              Saved Scenarios ({scenarios.length})
            </button>
          </div>
        </div>
      </footer>

      {/* Save Scenario Dialog (no window.prompt) */}
      {isSaveModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="save-scenario-title"
        >
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-lg">
            <div className="flex items-center justify-between gap-4 pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2
                id="save-scenario-title"
                className="font-display text-base font-bold text-slate-900 dark:text-slate-50"
              >
                Save Scenario Snapshot
              </h2>
              <button
                type="button"
                onClick={() => setIsSaveModalOpen(false)}
                aria-label="Close dialog"
                className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmSaveScenario} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="scenario-name"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Scenario Label
                </label>
                <input
                  id="scenario-name"
                  type="text"
                  autoFocus
                  value={scenarioNameInput}
                  onChange={(e) => setScenarioNameInput(e.target.value)}
                  placeholder="e.g., Q4 Actuals"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSaveModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                >
                  Save Snapshot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}