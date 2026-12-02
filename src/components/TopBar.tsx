import { Download } from 'lucide-react';

export type ActiveSection = 'calculator' | 'guide' | 'scenarios';

interface TopBarProps {
  activeSection: ActiveSection;
  onNavigate: (section: ActiveSection) => void;
  onExportCSV: () => void;
}

export function TopBar({ activeSection, onNavigate, onExportCSV }: TopBarProps) {
  return (
    <header className="no-print border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm sticky top-0 z-30">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('calculator')}
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 rounded"
        >
          ActualProfit
        </button>

        {/* Zone 2: Clean single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onNavigate('calculator')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeSection === 'calculator'
                ? 'border-sky-600 text-slate-900 dark:text-slate-50'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Calculator & Statement
          </button>
          <button
            type="button"
            onClick={() => onNavigate('guide')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeSection === 'guide'
                ? 'border-sky-600 text-slate-900 dark:text-slate-50'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Deduction Guide
          </button>
          <button
            type="button"
            onClick={() => onNavigate('scenarios')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeSection === 'scenarios'
                ? 'border-sky-600 text-slate-900 dark:text-slate-50'
                : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Saved Scenarios
          </button>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onExportCSV}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Compact mobile view switcher */}
      <div className="md:hidden border-t border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium">
        <button
          type="button"
          onClick={() => onNavigate('calculator')}
          className={`whitespace-nowrap shrink-0 py-1 ${
            activeSection === 'calculator'
              ? 'text-sky-600 dark:text-sky-400 font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Calculator & Statement
        </button>
        <button
          type="button"
          onClick={() => onNavigate('guide')}
          className={`whitespace-nowrap shrink-0 py-1 ${
            activeSection === 'guide'
              ? 'text-sky-600 dark:text-sky-400 font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Deduction Guide
        </button>
        <button
          type="button"
          onClick={() => onNavigate('scenarios')}
          className={`whitespace-nowrap shrink-0 py-1 ${
            activeSection === 'scenarios'
              ? 'text-sky-600 dark:text-sky-400 font-semibold'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Saved Scenarios
        </button>
      </div>
    </header>
  );
}