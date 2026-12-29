import { useMemo, useState } from 'react';
import { AlertCircle, Printer } from 'lucide-react';
import {
  FLASHCARDS,
  QUIZ_QUESTIONS,
  SCENARIO_CASES,
  SECTIONS,
  getSectionTitle,
} from '../data/dairyData';
import {
  PdfExportOptions,
  QuizAttemptRecord,
  ScenarioResultRecord,
  StudentProfile,
} from '../types';

interface PdfExportTabProps {
  student: StudentProfile;
  masteredIds: string[];
  latestQuiz: QuizAttemptRecord | null;
  scenarioResults: Record<string, ScenarioResultRecord>;
  onTapSound: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function PdfExportTab({
  student,
  masteredIds,
  latestQuiz,
  scenarioResults,
  onTapSound,
}: PdfExportTabProps) {
  const [options, setOptions] = useState<PdfExportOptions>({
    includeOverview: true,
    includeFlashcards: false,
    includeQuiz: true,
    includeScenarios: true,
    includeSignature: true,
  });

  const missingStudentInfo =
    student.studentId.trim() === '' || student.name.trim() === '';

  const quizQuestions = useMemo(() => {
    if (!latestQuiz) return [];
    const byId = new Map(QUIZ_QUESTIONS.map((q) => [q.id, q]));
    return latestQuiz.questionIds
      .map((id) => byId.get(id))
      .filter((q): q is (typeof QUIZ_QUESTIONS)[number] => Boolean(q));
  }, [latestQuiz]);

  const scenarioDoneCount = Object.keys(scenarioResults).length;
  const scenarioCorrectCount = Object.values(scenarioResults).filter(
    (r) => r.isCorrect
  ).length;
  const masteredPct = Math.round(
    (masteredIds.length / FLASHCARDS.length) * 100
  );

  const exportDateStr = new Date().toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const handlePrint = () => {
    onTapSound();
    const originalTitle = document.title;
    const safeId = student.studentId.trim() || '未填學號';
    const safeName = student.name.trim() || '未填姓名';
    document.title = `第六章乳類學習報告_${safeId}_${safeName}`;
    window.print();
    window.setTimeout(() => {
      document.title = originalTitle;
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Screen-only export toolbar */}
      <div className="no-print space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
              PDF 報告輸出與預覽
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              勾選要收錄的項目後點擊「輸出 PDF / 列印」，於系統列印視窗選擇「另存為 PDF」即可取得高畫質 A4 學習評量報告。
            </p>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#0369A1] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#075985]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>輸出 PDF / 列印</span>
          </button>
        </div>

        {missingStudentInfo && (
          <div className="flex items-start gap-2.5 rounded-lg border border-[#B45309]/30 bg-[#FFFBEB] px-4 py-3 text-sm text-[#92400E]">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>
              尚未完整填寫「學號」或「姓名」，建議先於頁面上方欄位輸入，以便報告封面正確顯示您的個人資訊。
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm text-slate-700">
          <span className="text-xs font-semibold text-slate-500">
            收錄內容：
          </span>
          {[
            { key: 'includeOverview' as const, label: '學習總覽統計' },
            { key: 'includeQuiz' as const, label: '模擬測驗詳解' },
            { key: 'includeScenarios' as const, label: '情境分析紀錄' },
            { key: 'includeFlashcards' as const, label: '學習字卡重點表' },
            { key: 'includeSignature' as const, label: '教師評語簽章欄' },
          ].map((item) => (
            <label
              key={item.key}
              className="inline-flex cursor-pointer items-center gap-2"
            >
              <input
                type="checkbox"
                checked={options[item.key]}
                onChange={(e) => {
                  onTapSound();
                  setOptions((prev) => ({
                    ...prev,
                    [item.key]: e.target.checked,
                  }));
                }}
                className="h-4 w-4 rounded border-slate-300 text-[#0369A1] focus:ring-[#0284C7]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Printable A4 Sheet Preview */}
      <article className="print-sheet mx-auto max-w-[210mm] rounded-xl border border-slate-200 bg-white p-8 shadow-xs sm:p-12">
        {/* Report Header */}
        <header className="border-b-2 border-slate-900 pb-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium tracking-wider text-[#0369A1]">
                第六章 乳類 · 課程學習評量報告
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-slate-900">
                牛乳組成、乳製品分類與烹調製備
              </h2>
            </div>
            <div className="text-xs text-slate-500 sm:text-right tabular-nums">
              <p>輸出日期：{exportDateStr}</p>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-500">學號</dt>
              <dd className="mt-0.5 font-mono font-semibold text-slate-900 tabular-nums">
                {student.studentId.trim() || '（未填寫）'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">姓名</dt>
              <dd className="mt-0.5 font-semibold text-slate-900">
                {student.name.trim() || '（未填寫）'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">班級</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {student.className.trim() || '（未填寫）'}
              </dd>
            </div>
          </dl>
        </header>

        {/* Overview Statistics */}
        {options.includeOverview && (
          <section className="print-break-inside-avoid mt-7">
            <h3 className="text-sm font-bold text-slate-900">
              一、個人學習成果摘要
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-3">
              <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5">
                <p className="text-xs text-slate-500">學習字卡熟練度</p>
                <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {masteredIds.length} / {FLASHCARDS.length}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  掌握率 {masteredPct}%
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5">
                <p className="text-xs text-slate-500">最近模擬測驗成績</p>
                <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {latestQuiz ? `${latestQuiz.score} 分` : '尚未作答'}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {latestQuiz
                    ? `答對 ${latestQuiz.correctCount} / ${latestQuiz.totalCount} 題`
                    : '—'}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5">
                <p className="text-xs text-slate-500">情境分析完成度</p>
                <p className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
                  {scenarioDoneCount} / {SCENARIO_CASES.length}
                </p>
                <p className="text-xs text-slate-500 tabular-nums">
                  {scenarioDoneCount > 0
                    ? `正確 ${scenarioCorrectCount} 題`
                    : '尚未作答'}
                </p>
              </div>
            </div>

            {/* Per-section flashcard mastery table */}
            <table className="mt-4 w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 text-slate-600">
                  <th className="py-2 pr-3 font-semibold">單元</th>
                  <th className="py-2 pr-3 font-semibold">學習範圍</th>
                  <th className="py-2 text-right font-semibold">字卡掌握</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {SECTIONS.map((sec) => {
                  const total = FLASHCARDS.filter(
                    (c) => c.section === sec.id
                  ).length;
                  const done = FLASHCARDS.filter(
                    (c) => c.section === sec.id && masteredIds.includes(c.id)
                  ).length;
                  return (
                    <tr key={sec.id}>
                      <td className="py-2 pr-3 font-medium text-slate-900">
                        {sec.code} {sec.shortTitle}
                      </td>
                      <td className="py-2 pr-3 text-slate-600">{sec.summary}</td>
                      <td className="py-2 text-right font-mono text-slate-800 tabular-nums">
                        {done} / {total}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}

        {/* Quiz Review Table */}
        {options.includeQuiz && (
          <section className="mt-8">
            <h3 className="text-sm font-bold text-slate-900">
              二、模擬測驗作答紀錄與解析
            </h3>
            {latestQuiz && quizQuestions.length > 0 ? (
              <div className="mt-3 space-y-2.5">
                <p className="text-xs text-slate-500 tabular-nums">
                  測驗時間：{new Date(latestQuiz.completedAt).toLocaleString('zh-TW')} · 模式：
                  {latestQuiz.mode === 'instant' ? '即時解析' : '模擬考試'} · 成績：
                  {latestQuiz.score} 分（{latestQuiz.correctCount}/{latestQuiz.totalCount}）
                </p>
                <div className="divide-y divide-slate-200 rounded-lg border border-slate-200">
                  {quizQuestions.map((q, idx) => {
                    const userAns = latestQuiz.answers[q.id];
                    const ok = userAns === q.correctIndex;
                    return (
                      <div
                        key={q.id}
                        className="print-break-inside-avoid p-3 text-xs leading-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-semibold text-slate-900">
                            {idx + 1}. {q.question}
                          </p>
                          <span
                            className={`shrink-0 font-semibold ${
                              ok ? 'text-[#047857]' : 'text-[#B91C1C]'
                            }`}
                          >
                            {ok ? '正確' : userAns === undefined ? '未答' : '錯誤'}
                          </span>
                        </div>
                        <p className="mt-1 text-slate-600">
                          學生作答：
                          {userAns !== undefined
                            ? `${OPTION_LETTERS[userAns]}. ${q.options[userAns]}`
                            : '未作答'}
                          {!ok && (
                            <span className="ml-3 text-[#047857]">
                              正確答案：{OPTION_LETTERS[q.correctIndex]}.{' '}
                              {q.options[q.correctIndex]}
                            </span>
                          )}
                        </p>
                        <p className="mt-0.5 text-slate-500">
                          解析：{q.explanation}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <p className="mt-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-xs text-slate-500">
                尚未完成模擬測驗。完成後此處將自動顯示每題作答紀錄與詳細解析。
              </p>
            )}
          </section>
        )}

        {/* Scenario Analysis Table */}
        {options.includeScenarios && (
          <section className="mt-8">
            <h3 className="text-sm font-bold text-slate-900">
              三、情境分析診斷紀錄
            </h3>
            <table className="mt-3 w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 text-slate-600">
                  <th className="py-2 pr-3 font-semibold">情境主題</th>
                  <th className="py-2 pr-3 font-semibold">學生決策</th>
                  <th className="py-2 pr-3 text-center font-semibold">判定</th>
                  <th className="py-2 font-semibold">重點結論</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {SCENARIO_CASES.map((sc) => {
                  const res = scenarioResults[sc.id];
                  return (
                    <tr key={sc.id} className="print-break-inside-avoid align-top">
                      <td className="py-2.5 pr-3 font-medium text-slate-900">
                        {sc.numberLabel} {sc.title}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-600">
                        {res
                          ? sc.choices[res.selectedIndex]?.label
                          : '尚未作答'}
                      </td>
                      <td
                        className={`py-2.5 pr-3 text-center font-semibold whitespace-nowrap ${
                          !res
                            ? 'text-slate-400'
                            : res.isCorrect
                              ? 'text-[#047857]'
                              : 'text-[#B91C1C]'
                        }`}
                      >
                        {!res ? '—' : res.isCorrect ? '正確' : '錯誤'}
                      </td>
                      <td className="py-2.5 text-slate-500">{sc.keyTakeaway}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}

        {/* Flashcard Summary */}
        {options.includeFlashcards && (
          <section className="print-page-break mt-8">
            <h3 className="text-sm font-bold text-slate-900">
              四、學習字卡核心重點整理（{FLASHCARDS.length} 張）
            </h3>
            <table className="mt-3 w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-300 text-slate-600">
                  <th className="py-2 pr-2 font-semibold whitespace-nowrap">單元</th>
                  <th className="py-2 pr-3 font-semibold">概念名稱</th>
                  <th className="py-2 pr-3 font-semibold">重點內容</th>
                  <th className="py-2 text-center font-semibold whitespace-nowrap">狀態</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {FLASHCARDS.map((card) => {
                  const ok = masteredIds.includes(card.id);
                  return (
                    <tr key={card.id} className="print-break-inside-avoid align-top">
                      <td className="py-2 pr-2 whitespace-nowrap text-slate-500">
                        {getSectionTitle(card.section)}
                      </td>
                      <td className="py-2 pr-3 font-medium text-slate-900">
                        {card.term}
                      </td>
                      <td className="py-2 pr-3 text-slate-600">{card.answer}</td>
                      <td className="py-2 text-center whitespace-nowrap text-slate-700">
                        {ok ? '已掌握' : '學習中'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}

        {/* Teacher Feedback & Signature */}
        {options.includeSignature && (
          <footer className="print-break-inside-avoid mt-10 border-t border-slate-300 pt-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold text-slate-700">
                  教師評語／學習回饋
                </p>
                <div className="mt-2 h-20 rounded-md border border-dashed border-slate-300 bg-[#F8FAFC]" />
              </div>
              <div className="flex flex-col justify-between gap-4 text-sm text-slate-700">
                <div className="flex items-end justify-between border-b border-slate-300 pb-2">
                  <span className="text-xs text-slate-500">學生簽名</span>
                  <span className="w-32" />
                </div>
                <div className="flex items-end justify-between border-b border-slate-300 pb-2">
                  <span className="text-xs text-slate-500">教師簽章</span>
                  <span className="w-32" />
                </div>
              </div>
            </div>
          </footer>
        )}
      </article>
    </div>
  );
}
