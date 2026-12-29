import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  FileDown,
  FlaskConical,
  Thermometer,
  Droplets,
} from 'lucide-react';
import {
  FAT_TIERS,
  FLASHCARDS,
  QUIZ_QUESTIONS,
  SCENARIO_CASES,
  SECTIONS,
  TEMPERATURE_MARKERS,
  getFatTierByValue,
} from '../data/dairyData';
import {
  QuizAttemptRecord,
  ScenarioResultRecord,
  SectionId,
  StudentProfile,
  TabId,
} from '../types';

interface OverviewTabProps {
  student: StudentProfile;
  masteredIds: string[];
  latestQuiz: QuizAttemptRecord | null;
  scenarioResults: Record<string, ScenarioResultRecord>;
  onNavigate: (tab: TabId, sectionFilter?: SectionId | 'all') => void;
  onTap: () => void;
}

export default function OverviewTab({
  student,
  masteredIds,
  latestQuiz,
  scenarioResults,
  onNavigate,
  onTap,
}: OverviewTabProps) {
  const [selectedTemp, setSelectedTemp] = useState<number>(46);
  const [fatValue, setFatValue] = useState<number>(3.8);

  const scenarioDoneCount = Object.keys(scenarioResults).length;
  const scenarioCorrectCount = Object.values(scenarioResults).filter(
    (r) => r.isCorrect
  ).length;
  const masteredPercent = Math.round(
    (masteredIds.length / FLASHCARDS.length) * 100
  );

  const nearestMarker = useMemo(() => {
    return TEMPERATURE_MARKERS.reduce((best, item) =>
      Math.abs(item.temp - selectedTemp) < Math.abs(best.temp - selectedTemp)
        ? item
        : best
    );
  }, [selectedTemp]);

  const activeFatTier = useMemo(() => getFatTierByValue(fatValue), [fatValue]);

  const hasStudentInfo =
    student.studentId.trim().length > 0 && student.name.trim().length > 0;

  return (
    <div className="space-y-10">
      {/* Hero section */}
      <section className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#0369A1]">
              食物學原理 · 第六章教材整理
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              乳類組成、製品分類與烹調製備
            </h1>
            <p className="mt-4 max-w-[60ch] text-sm leading-7 text-slate-600 sm:text-base">
              依據課程講義完整編製五大單元內容，結合可翻面學習字卡、即時音效模擬測驗、廚房情境故障診斷與可列印存檔的 A4 學習評量 PDF 報告。
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onTap();
                onNavigate('quiz');
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#075985]"
            >
              <span>開始模擬測驗</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                onTap();
                onNavigate('flashcards', 'all');
              }}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <span>瀏覽 {FLASHCARDS.length} 張字卡</span>
            </button>
          </div>
        </div>

        {/* Clean composition chart card (SVG inline visualization) */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5">
          <div>
            <p className="text-xs font-medium text-slate-500">
              第一節 · 牛乳平均組成比例示意
            </p>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">
              主要成分結構分佈
            </h2>
          </div>

          <div className="my-5 flex items-center gap-6">
            <svg
              viewBox="0 0 120 120"
              className="h-28 w-28 shrink-0"
              role="img"
              aria-label="牛乳組成比例圖：水分88%、乳糖4.9%、蛋白質3.5%、脂肪3.0到3.8%"
            >
              {/* Background ring */}
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="16"
              />
              {/* Water ~88% */}
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#0284C7"
                strokeWidth="16"
                strokeDasharray={`${2 * Math.PI * 46 * 0.878} ${2 * Math.PI * 46}`}
                strokeDashoffset="0"
                transform="rotate(-90 60 60)"
              />
              {/* Lactose ~4.9% */}
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#0F766E"
                strokeWidth="16"
                strokeDasharray={`${2 * Math.PI * 46 * 0.049} ${2 * Math.PI * 46}`}
                strokeDashoffset={`${-2 * Math.PI * 46 * 0.878}`}
                transform="rotate(-90 60 60)"
              />
              {/* Protein ~3.5% */}
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#B45309"
                strokeWidth="16"
                strokeDasharray={`${2 * Math.PI * 46 * 0.035} ${2 * Math.PI * 46}`}
                strokeDashoffset={`${-2 * Math.PI * 46 * 0.927}`}
                transform="rotate(-90 60 60)"
              />
              {/* Fat ~3.4% */}
              <circle
                cx="60"
                cy="60"
                r="46"
                fill="none"
                stroke="#334155"
                strokeWidth="16"
                strokeDasharray={`${2 * Math.PI * 46 * 0.034} ${2 * Math.PI * 46}`}
                strokeDashoffset={`${-2 * Math.PI * 46 * 0.962}`}
                transform="rotate(-90 60 60)"
              />
              <text
                x="60"
                y="57"
                textAnchor="middle"
                className="fill-slate-900 font-mono text-[14px] font-semibold"
              >
                88%
              </text>
              <text
                x="60"
                y="72"
                textAnchor="middle"
                className="fill-slate-500 text-[9px]"
              >
                水分
              </text>
            </svg>

            <dl className="flex-1 space-y-2 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#0284C7]" />
                  <span>水分</span>
                </dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  約 88%
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#0F766E]" />
                  <span>乳糖</span>
                </dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  約 4.9%
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#B45309]" />
                  <span>蛋白質</span>
                </dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  約 3.5%
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-xs bg-[#334155]" />
                  <span>脂肪</span>
                </dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  3.0～3.8%
                </dd>
              </div>
            </dl>
          </div>

          <p className="border-t border-slate-100 pt-3 text-xs leading-5 text-slate-500">
            蛋白質中酪蛋白佔 80%；乳清含維生素 B₂ 呈黃綠色，60°C 以上變性。
          </p>
        </div>
      </section>

      {/* Progress KPI strip (full-width row below hero) */}
      <section aria-label="個人學習進度摘要">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>學生資料狀態</span>
              <BookOpen className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </div>
            <p className="mt-2 truncate text-lg font-semibold text-slate-900">
              {hasStudentInfo ? student.name : '尚未填寫姓名學號'}
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
              {student.studentId.trim()
                ? `學號 ${student.studentId.trim()}`
                : '請於上方欄位輸入'}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>學習字卡熟練度</span>
              <FlaskConical
                className="h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {masteredIds.length}
              <span className="text-sm font-normal text-slate-400">
                {' '}
                / {FLASHCARDS.length}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              已掌握比例 {masteredPercent}%
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>最近模擬測驗</span>
              <ClipboardCheck
                className="h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {latestQuiz ? `${latestQuiz.score} 分` : '尚未作答'}
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {latestQuiz
                ? `答對 ${latestQuiz.correctCount} / ${latestQuiz.totalCount} 題`
                : `共 ${QUIZ_QUESTIONS.length} 題題庫可練習`}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>情境分析完成度</span>
              <FileDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {scenarioDoneCount}
              <span className="text-sm font-normal text-slate-400">
                {' '}
                / {SCENARIO_CASES.length}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500 tabular-nums">
              {scenarioDoneCount > 0
                ? `決策正確 ${scenarioCorrectCount} 題`
                : '點擊情境分析開始診斷'}
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Scientific Spectrum Lab (Temperature & Fat %) */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Temperature Explorer */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0369A1]">
                <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
                互動參數探索
              </p>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">
                乳類關鍵溫度光譜（0～190°C）
              </h2>
            </div>
            <span className="font-mono text-xl font-semibold text-[#0369A1] tabular-nums">
              {selectedTemp}°C
            </span>
          </div>

          <div className="mt-5">
            <input
              type="range"
              min={0}
              max={190}
              step={1}
              value={selectedTemp}
              onChange={(e) => setSelectedTemp(Number(e.target.value))}
              aria-label="乳類溫度滑桿"
              className="dairy-slider w-full"
            />
            <div className="mt-2 flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
              <span>0°C</span>
              <span>38°C</span>
              <span>60°C</span>
              <span>100°C</span>
              <span>190°C</span>
            </div>
          </div>

          {/* Quick temperature jump buttons */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            {TEMPERATURE_MARKERS.map((marker) => {
              const active = nearestMarker.temp === marker.temp;
              return (
                <button
                  key={marker.temp}
                  type="button"
                  onClick={() => {
                    onTap();
                    setSelectedTemp(marker.temp);
                  }}
                  className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-xs transition-colors tabular-nums ${
                    active
                      ? 'bg-[#0369A1] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {marker.label}
                </button>
              );
            })}
          </div>

          <div className="mt-5 rounded-lg border border-slate-100 bg-[#F8FAFC] p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                {nearestMarker.label}：{nearestMarker.title}
              </h3>
              <span className="text-xs text-slate-500">
                {nearestMarker.source}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {nearestMarker.description}
            </p>
          </div>
        </div>

        {/* Fat Content Classifier */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E]">
                <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                互動參數探索
              </p>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">
                CNS 乳脂肪比例分類器（0～90%）
              </h2>
            </div>
            <span className="font-mono text-xl font-semibold text-[#0F766E] tabular-nums">
              {fatValue.toFixed(1)}%
            </span>
          </div>

          <div className="mt-5">
            <input
              type="range"
              min={0}
              max={90}
              step={0.1}
              value={fatValue}
              onChange={(e) => setFatValue(Number(e.target.value))}
              aria-label="乳脂肪百分比滑桿"
              className="dairy-slider w-full"
            />
            <div className="mt-2 flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
              <span>0%</span>
              <span>3.8%</span>
              <span>10%</span>
              <span>30%</span>
              <span>80%+</span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {[
              { label: '0.3%', val: 0.3 },
              { label: '1.0%', val: 1.0 },
              { label: '2.0%', val: 2.0 },
              { label: '3.5%', val: 3.5 },
              { label: '4.2%', val: 4.2 },
              { label: '20%', val: 20 },
              { label: '35%', val: 35 },
              { label: '82%', val: 82 },
            ].map((preset) => {
              const active = Math.abs(fatValue - preset.val) < 0.05;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    onTap();
                    setFatValue(preset.val);
                  }}
                  className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-xs transition-colors tabular-nums ${
                    active
                      ? 'bg-[#0F766E] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="mt-5 rounded-lg border border-slate-100 bg-[#F8FAFC] p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                {activeFatTier.name}
              </h3>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                範圍：{activeFatTier.rangeText}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {activeFatTier.note}
            </p>
            <div className="mt-3 grid grid-cols-4 gap-1">
              {FAT_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className={`h-1.5 rounded-full transition-colors ${
                    tier.id === activeFatTier.id
                      ? 'bg-[#0F766E]'
                      : 'bg-slate-200'
                  }`}
                  title={tier.name}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Chapter Syllabus Matrix */}
      <section aria-label="章節學習地圖">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              第六章各節重點導覽
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              點選任一單元可直接進入該節的學習字卡練習。
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {SECTIONS.map((section) => {
            const totalInSec = FLASHCARDS.filter(
              (c) => c.section === section.id
            ).length;
            const masteredInSec = FLASHCARDS.filter(
              (c) => c.section === section.id && masteredIds.includes(c.id)
            ).length;
            const quizInSec = QUIZ_QUESTIONS.filter(
              (q) => q.section === section.id
            ).length;

            return (
              <div
                key={section.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-[#0369A1]">
                      {section.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      字卡 {masteredInSec}/{totalInSec}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">測驗 {quizInSec} 題</span>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-slate-900">
                    {section.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {section.summary}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onTap();
                      onNavigate('flashcards', section.id);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-[#0369A1]/40 hover:text-[#0369A1]"
                  >
                    <span>練習字卡</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
