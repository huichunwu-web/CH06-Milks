import { FileDown } from 'lucide-react';
import { TabId } from '../types';

interface TopBarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const NAV_ITEMS: { id: TabId; label: string }[] = [
  { id: 'overview', label: '課程總覽' },
  { id: 'flashcards', label: '學習字卡' },
  { id: 'quiz', label: '模擬測驗' },
  { id: 'scenarios', label: '情境分析' },
];

export default function TopBar({ activeTab, onTabChange }: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
        {/* Zone 1: Single text wordmark */}
        <button
          type="button"
          onClick={() => onTabChange('overview')}
          className="cursor-pointer whitespace-nowrap shrink-0 font-serif text-lg font-bold tracking-tight text-slate-900 transition-colors hover:text-[#0369A1]"
        >
          乳類學研
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="主要功能導覽"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative cursor-pointer whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[#0369A1]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
                <span
                  className={`absolute right-0 -bottom-[15px] left-0 h-[2px] transition-opacity ${
                    isActive ? 'bg-[#0369A1] opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onTabChange('pdf')}
            className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === 'pdf'
                ? 'bg-[#0369A1] text-white'
                : 'bg-slate-900 text-white hover:bg-[#0369A1]'
            }`}
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>PDF 輸出</span>
          </button>
        </div>
      </div>

      {/* Compact mobile tab strip */}
      <nav
        aria-label="行動版功能導覽"
        className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-3 py-1.5 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`min-h-[38px] flex-1 cursor-pointer whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-center text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[#0369A1]/10 text-[#0369A1]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
