import { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { SCENARIO_CASES, getSectionFullTitle } from '../data/dairyData';
import { ScenarioResultRecord } from '../types';

interface ScenariosTabProps {
  results: Record<string, ScenarioResultRecord>;
  onRecordScenario: (caseId: string, selectedIndex: number, isCorrect: boolean) => void;
  onResetScenarios: () => void;
  onCorrectSound: () => void;
  onWrongSound: () => void;
  onTapSound: () => void;
}

export default function ScenariosTab({
  results,
  onRecordScenario,
  onResetScenarios,
  onCorrectSound,
  onWrongSound,
  onTapSound,
}: ScenariosTabProps) {
  const [selectedId, setSelectedId] = useState<string>(SCENARIO_CASES[0].id);
  const activeCase =
    SCENARIO_CASES.find((c) => c.id === selectedId) ?? SCENARIO_CASES[0];
  const savedResult = results[activeCase.id];

  const completedCount = Object.keys(results).length;
  const correctCount = Object.values(results).filter((r) => r.isCorrect).length;

  const handleChoose = (choiceIndex: number) => {
    const choice = activeCase.choices[choiceIndex];
    if (!choice) return;
    if (choice.isCorrect) {
      onCorrectSound();
    } else {
      onWrongSound();
    }
    onRecordScenario(activeCase.id, choiceIndex, choice.isCorrect);
  };

  const activeIdx = SCENARIO_CASES.findIndex((c) => c.id === activeCase.id);
  const nextCase =
    activeIdx < SCENARIO_CASES.length - 1
      ? SCENARIO_CASES[activeIdx + 1]
      : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
            情境分析與故障診斷
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            透過 8 個餐飲廚房與加工實驗室真實情境，訓練第六章乳類科學原理的實務判斷力。
          </p>
        </div>

        <div className="flex items-center gap-3 text-sm">
          <span className="font-mono text-slate-700 tabular-nums">
            已完成 {completedCount}/{SCENARIO_CASES.length} · 正確 {correctCount}
          </span>
          {completedCount > 0 && (
            <button
              type="button"
              onClick={() => {
                onTapSound();
                onResetScenarios();
              }}
              className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>重置</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Scenario case selector list */}
        <aside className="space-y-2 lg:col-span-4">
          <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {SCENARIO_CASES.map((item) => {
              const res = results[item.id];
              const active = item.id === activeCase.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onTapSound();
                    setSelectedId(item.id);
                  }}
                  className={`flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors ${
                    active
                      ? 'bg-[#0369A1]/8'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-xs font-medium ${
                        active ? 'text-[#0369A1]' : 'text-slate-500'
                      }`}
                    >
                      {item.numberLabel} · {item.setting}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">
                      {item.title}
                    </p>
                  </div>
                  <div className="shrink-0 pt-1">
                    {res ? (
                      res.isCorrect ? (
                        <CheckCircle2
                          className="h-4 w-4 text-[#047857]"
                          aria-label="已答對"
                        />
                      ) : (
                        <XCircle
                          className="h-4 w-4 text-[#B91C1C]"
                          aria-label="已答錯"
                        />
                      )
                    ) : (
                      <ChevronRight
                        className="h-4 w-4 text-slate-300"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active scenario workspace */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span className="font-medium text-[#0369A1]">
              {activeCase.numberLabel} · {getSectionFullTitle(activeCase.section)}
            </span>
            <span>場域：{activeCase.setting}</span>
          </div>

          <h2 className="mt-2 font-serif text-2xl font-bold text-slate-900">
            {activeCase.title}
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-700 sm:text-base">
            {activeCase.situation}
          </p>

          {/* Observed Clues */}
          <div className="mt-5 rounded-lg border border-slate-100 bg-[#F8FAFC] p-4">
            <p className="text-xs font-semibold text-slate-700">
              關鍵線索觀察
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-600">
              {activeCase.clues.map((clue, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                  <span>{clue}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Decision Question */}
          <div className="mt-6">
            <h3 className="text-base font-semibold text-slate-900">
              {activeCase.question}
            </h3>
            <div className="mt-3.5 space-y-2.5">
              {activeCase.choices.map((choice, idx) => {
                const chosen = savedResult?.selectedIndex === idx;
                let cls =
                  'border-slate-200 bg-white hover:border-[#0369A1]/50 hover:bg-[#F8FBFE]';
                if (savedResult) {
                  if (choice.isCorrect) {
                    cls = 'border-[#047857] bg-[#047857]/8';
                  } else if (chosen && !choice.isCorrect) {
                    cls = 'border-[#B91C1C] bg-[#B91C1C]/8';
                  } else {
                    cls = 'border-slate-100 bg-slate-50 opacity-70';
                  }
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleChoose(idx)}
                    className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-lg border p-4 text-left transition-colors ${cls}`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 sm:text-base">
                        {choice.label}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-600 sm:text-sm">
                        {choice.detail}
                      </p>
                    </div>
                    {savedResult && choice.isCorrect && (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#047857]"
                        aria-hidden="true"
                      />
                    )}
                    {savedResult && chosen && !choice.isCorrect && (
                      <XCircle
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#B91C1C]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feedback + Scientific Diagnosis + SOP */}
          {savedResult && (
            <div className="mt-6 space-y-5 border-t border-slate-200 pt-6">
              <div
                className={`rounded-lg border p-4 ${
                  savedResult.isCorrect
                    ? 'border-[#047857]/25 bg-[#ECFDF5]/60 text-[#065F46]'
                    : 'border-[#B91C1C]/25 bg-[#FEF2F2]/70 text-[#991B1B]'
                }`}
              >
                <p className="text-sm font-semibold">
                  {savedResult.isCorrect ? '診斷正確' : '再想想看（已顯示正確解析）'}
                </p>
                <p className="mt-1.5 text-sm leading-6 text-slate-700">
                  {activeCase.choices[savedResult.selectedIndex]?.feedback}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-900">
                  科學原理診斷
                </h4>
                <p className="mt-1.5 text-sm leading-7 text-slate-600">
                  {activeCase.diagnosis}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-900">
                  標準改善作業步驟（SOP）
                </h4>
                <ol className="mt-2 space-y-1.5 text-sm leading-6 text-slate-700">
                  {activeCase.sopSteps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-semibold text-[#0369A1] mt-1 tabular-nums">
                        {i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
                <p className="text-xs font-medium text-[#0369A1]">
                  講義重點：{activeCase.keyTakeaway}
                </p>
                {nextCase && (
                  <button
                    type="button"
                    onClick={() => {
                      onTapSound();
                      setSelectedId(nextCase.id);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0369A1] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#075985]"
                  >
                    <span>下一個情境</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
