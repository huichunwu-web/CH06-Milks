import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileDown,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  QUIZ_QUESTIONS,
  SECTIONS,
  getSectionFullTitle,
  getSectionTitle,
} from '../data/dairyData';
import { QuizAttemptRecord, QuizQuestion, SectionId } from '../types';

interface QuizTabProps {
  latestQuiz: QuizAttemptRecord | null;
  onSaveQuizAttempt: (attempt: QuizAttemptRecord) => void;
  onGoToPdf: () => void;
  onCorrectSound: () => void;
  onWrongSound: () => void;
  onCompleteSound: () => void;
  onTapSound: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

function shuffleArray<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function QuizTab({
  latestQuiz,
  onSaveQuizAttempt,
  onGoToPdf,
  onCorrectSound,
  onWrongSound,
  onCompleteSound,
  onTapSound,
}: QuizTabProps) {
  const [phase, setPhase] = useState<'setup' | 'running' | 'result'>('setup');
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>('all');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [mode, setMode] = useState<'instant' | 'exam'>('instant');
  const [shouldShuffle, setShouldShuffle] = useState<boolean>(true);

  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [currentResult, setCurrentResult] = useState<QuizAttemptRecord | null>(
    null
  );

  const availableQuestions = useMemo(() => {
    return QUIZ_QUESTIONS.filter((q) =>
      sectionFilter === 'all' ? true : q.section === sectionFilter
    );
  }, [sectionFilter]);

  const startQuiz = (customQuestions?: QuizQuestion[]) => {
    onTapSound();
    let pool = customQuestions ?? availableQuestions;
    if (!customQuestions && shouldShuffle) {
      pool = shuffleArray(pool);
    }
    const finalList = customQuestions
      ? pool
      : pool.slice(0, Math.min(questionCount, pool.length));
    setSessionQuestions(finalList);
    setAnswers({});
    setCurrentIdx(0);
    setCurrentResult(null);
    setPhase('running');
  };

  const activeQuestion = sessionQuestions[currentIdx] ?? null;
  const answeredCount = Object.keys(answers).length;
  const selectedAnswer = activeQuestion ? answers[activeQuestion.id] : undefined;

  const handleSelectOption = (optionIndex: number) => {
    if (!activeQuestion) return;
    // In instant mode, lock once answered so feedback stays clear
    if (mode === 'instant' && answers[activeQuestion.id] !== undefined) return;

    const nextAnswers = { ...answers, [activeQuestion.id]: optionIndex };
    setAnswers(nextAnswers);

    if (mode === 'instant') {
      if (optionIndex === activeQuestion.correctIndex) {
        onCorrectSound();
      } else {
        onWrongSound();
      }
    } else {
      onTapSound();
    }
  };

  const handleSubmitQuiz = () => {
    const correctCount = sessionQuestions.filter(
      (q) => answers[q.id] === q.correctIndex
    ).length;
    const totalCount = sessionQuestions.length;
    const score = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    const attempt: QuizAttemptRecord = {
      completedAt: new Date().toISOString(),
      questionIds: sessionQuestions.map((q) => q.id),
      answers,
      score,
      correctCount,
      totalCount,
      mode,
    };
    setCurrentResult(attempt);
    onSaveQuizAttempt(attempt);
    onCompleteSound();
    setPhase('result');
  };

  const resultRecord = currentResult ?? latestQuiz;
  const resultQuestions = useMemo(() => {
    if (!resultRecord) return [];
    const byId = new Map(QUIZ_QUESTIONS.map((q) => [q.id, q]));
    return resultRecord.questionIds
      .map((id) => byId.get(id))
      .filter((q): q is QuizQuestion => Boolean(q));
  }, [resultRecord]);

  const wrongQuestions = useMemo(() => {
    if (!resultRecord) return [];
    return resultQuestions.filter(
      (q) => resultRecord.answers[q.id] !== q.correctIndex
    );
  }, [resultRecord, resultQuestions]);

  const sectionBreakdown = useMemo(() => {
    if (!resultRecord) return [];
    const map = new Map<SectionId, { correct: number; total: number }>();
    for (const q of resultQuestions) {
      const entry = map.get(q.section) ?? { correct: 0, total: 0 };
      entry.total += 1;
      if (resultRecord.answers[q.id] === q.correctIndex) {
        entry.correct += 1;
      }
      map.set(q.section, entry);
    }
    return Array.from(map.entries()).map(([sectionId, stat]) => ({
      sectionId,
      label: getSectionTitle(sectionId),
      ...stat,
      percent: Math.round((stat.correct / stat.total) * 100),
    }));
  }, [resultRecord, resultQuestions]);

  if (phase === 'setup') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
            模擬測驗
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            題庫依據第六章三份講義編製（共 {QUIZ_QUESTIONS.length} 題），作答時搭配即時音效回饋並自動記錄至 PDF 報告。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8">
            {/* Section filter */}
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                01. 選擇測驗範圍
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onTapSound();
                    setSectionFilter('all');
                  }}
                  className={`cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                    sectionFilter === 'all'
                      ? 'border-[#0369A1] bg-[#0369A1] text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  全部章節（{QUIZ_QUESTIONS.length} 題）
                </button>
                {SECTIONS.map((sec) => {
                  const count = QUIZ_QUESTIONS.filter(
                    (q) => q.section === sec.id
                  ).length;
                  const active = sectionFilter === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        onTapSound();
                        setSectionFilter(sec.id);
                      }}
                      className={`cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#0369A1] bg-[#0369A1] text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {sec.shortTitle}（{count} 題）
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Count & Mode */}
            <div className="grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 sm:grid-cols-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  02. 測驗題數
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {[10, 20, 30].map((num) => {
                    const effective = Math.min(num, availableQuestions.length);
                    const disabled = availableQuestions.length < num && num !== 30;
                    const active = questionCount === num;
                    return (
                      <button
                        key={num}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          onTapSound();
                          setQuestionCount(num);
                        }}
                        className={`cursor-pointer whitespace-nowrap rounded-lg border px-4 py-2 text-xs font-medium transition-colors tabular-nums disabled:cursor-not-allowed disabled:opacity-40 ${
                          active
                            ? 'border-[#0369A1] bg-[#0369A1]/10 text-[#0369A1]'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {num === 30
                          ? `全部（${availableQuestions.length} 題）`
                          : `${effective} 題`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  03. 回饋模式
                </h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onTapSound();
                      setMode('instant');
                    }}
                    className={`cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                      mode === 'instant'
                        ? 'border-[#0369A1] bg-[#0369A1]/10 text-[#0369A1]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    即時解析（含音效）
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onTapSound();
                      setMode('exam');
                    }}
                    className={`cursor-pointer whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                      mode === 'exam'
                        ? 'border-[#0369A1] bg-[#0369A1]/10 text-[#0369A1]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    模擬考試（交卷評分）
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={shouldShuffle}
                  onChange={(e) => setShouldShuffle(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#0369A1] focus:ring-[#0284C7]"
                />
                <span>隨機打亂題目順序</span>
              </label>

              <button
                type="button"
                onClick={() => startQuiz()}
                className="cursor-pointer rounded-lg bg-[#0369A1] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#075985]"
              >
                開始作答
              </button>
            </div>
          </div>

          {/* Previous attempt card */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 lg:col-span-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                最近一次測驗紀錄
              </h2>
              {latestQuiz ? (
                <div className="mt-4 space-y-3">
                  <p className="font-mono text-4xl font-bold text-slate-900 tabular-nums">
                    {latestQuiz.score}
                    <span className="ml-1 text-base font-normal text-slate-500">
                      分
                    </span>
                  </p>
                  <p className="text-sm text-slate-600 tabular-nums">
                    答對 {latestQuiz.correctCount} / {latestQuiz.totalCount} 題 ·{' '}
                    {latestQuiz.mode === 'instant' ? '即時解析' : '模擬考試'}
                  </p>
                  <p className="text-xs text-slate-400 tabular-nums">
                    {new Date(latestQuiz.completedAt).toLocaleString('zh-TW')}
                  </p>
                </div>
              ) : (
                <p className="mt-4 text-sm leading-6 text-slate-500">
                  目前尚未有測驗紀錄。完成第一次測驗後，分數與每題解析會自動同步至 PDF 報告頁面。
                </p>
              )}
            </div>

            {latestQuiz && (
              <div className="mt-6 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onTapSound();
                    setCurrentResult(latestQuiz);
                    setPhase('result');
                  }}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
                >
                  檢視上次詳解
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onTapSound();
                    onGoToPdf();
                  }}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-[#0369A1] transition-colors hover:bg-[#0369A1]/8"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  <span>前往 PDF 輸出</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'running' && activeQuestion) {
    const isAnswered = selectedAnswer !== undefined;
    const isCorrect = selectedAnswer === activeQuestion.correctIndex;
    const progressPct = Math.round(
      ((currentIdx + 1) / sessionQuestions.length) * 100
    );

    return (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {/* Progress header */}
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="tabular-nums">
              第 {currentIdx + 1} / {sessionQuestions.length} 題 · 已作答{' '}
              {answeredCount} 題
            </span>
            <button
              type="button"
              onClick={() => {
                onTapSound();
                setPhase('setup');
              }}
              className="cursor-pointer font-medium text-slate-500 hover:text-slate-800"
            >
              返回設定
            </button>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-[#0369A1] transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* Question card */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
            <p className="text-xs font-medium text-[#0369A1]">
              {getSectionFullTitle(activeQuestion.section)}
            </p>
            <h2 className="mt-2 text-lg font-semibold leading-relaxed text-slate-900 sm:text-xl">
              {activeQuestion.question}
            </h2>

            <div className="mt-6 space-y-2.5">
              {activeQuestion.options.map((opt, idx) => {
                const chosen = selectedAnswer === idx;
                const correctOpt = idx === activeQuestion.correctIndex;

                let styleClass =
                  'border-slate-200 bg-white text-slate-800 hover:border-[#0369A1]/50 hover:bg-[#F8FBFE]';

                if (mode === 'instant' && isAnswered) {
                  if (correctOpt) {
                    styleClass =
                      'border-[#047857] bg-[#047857]/8 text-[#065F46]';
                  } else if (chosen && !correctOpt) {
                    styleClass =
                      'border-[#B91C1C] bg-[#B91C1C]/8 text-[#991B1B]';
                  } else {
                    styleClass = 'border-slate-100 bg-slate-50 text-slate-400';
                  }
                } else if (mode === 'exam' && chosen) {
                  styleClass =
                    'border-[#0369A1] bg-[#0369A1]/10 text-[#0369A1]';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    disabled={mode === 'instant' && isAnswered}
                    className={`flex min-h-[52px] w-full cursor-pointer items-center gap-3.5 rounded-lg border px-4 py-3 text-left text-sm transition-colors disabled:cursor-default sm:text-base ${styleClass}`}
                  >
                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-current/25 font-mono text-xs font-semibold">
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="flex-1 leading-6">{opt}</span>
                    {mode === 'instant' && isAnswered && correctOpt && (
                      <CheckCircle2
                        className="h-5 w-5 shrink-0 text-[#047857]"
                        aria-hidden="true"
                      />
                    )}
                    {mode === 'instant' && isAnswered && chosen && !correctOpt && (
                      <XCircle
                        className="h-5 w-5 shrink-0 text-[#B91C1C]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant feedback explanation */}
            {mode === 'instant' && isAnswered && (
              <div
                className={`mt-6 rounded-lg border p-4 ${
                  isCorrect
                    ? 'border-[#047857]/25 bg-[#ECFDF5]/60 text-[#065F46]'
                    : 'border-[#B91C1C]/25 bg-[#FEF2F2]/70 text-[#991B1B]'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-semibold">
                  {isCorrect ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {isCorrect
                      ? '回答正確'
                      : `回答錯誤 · 正確答案為 ${OPTION_LETTERS[activeQuestion.correctIndex]}`}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-700">
                  {activeQuestion.explanation}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  出處：{activeQuestion.sourceRef}
                </p>
              </div>
            )}
          </div>

          {/* Navigation buttons */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => {
                onTapSound();
                setCurrentIdx((i) => Math.max(0, i - 1));
              }}
              className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>上一題</span>
            </button>

            {currentIdx < sessionQuestions.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  onTapSound();
                  setCurrentIdx((i) =>
                    Math.min(sessionQuestions.length - 1, i + 1)
                  );
                }}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#0369A1] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#075985]"
              >
                <span>下一題</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg bg-[#047857] px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-[#065F46]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>交卷計算成績</span>
              </button>
            )}
          </div>
        </div>

        {/* Question Palette */}
        <aside className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-4 lg:self-start">
          <h3 className="text-sm font-semibold text-slate-900">題號快速跳轉</h3>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            已作答 {answeredCount} / {sessionQuestions.length} 題
          </p>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {sessionQuestions.map((q, idx) => {
              const ans = answers[q.id];
              const isCurrent = idx === currentIdx;
              let tileStyle =
                'border-slate-200 bg-white text-slate-600 hover:bg-slate-50';
              if (mode === 'instant' && ans !== undefined) {
                tileStyle =
                  ans === q.correctIndex
                    ? 'border-[#047857]/40 bg-[#047857]/12 text-[#047857]'
                    : 'border-[#B91C1C]/40 bg-[#B91C1C]/12 text-[#B91C1C]';
              } else if (mode === 'exam' && ans !== undefined) {
                tileStyle = 'border-[#0369A1]/40 bg-[#0369A1]/12 text-[#0369A1]';
              }
              if (isCurrent) {
                tileStyle += ' ring-2 ring-[#0369A1] ring-offset-1';
              }
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    onTapSound();
                    setCurrentIdx(idx);
                  }}
                  className={`h-9 cursor-pointer rounded-md border font-mono text-xs font-medium transition-colors tabular-nums ${tileStyle}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleSubmitQuiz}
            className="mt-5 w-full cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            提前交卷並檢視成績
          </button>
        </aside>
      </div>
    );
  }

  // Result view
  if (!resultRecord) return null;

  const gradeLabel =
    resultRecord.score >= 90
      ? '優異'
      : resultRecord.score >= 80
        ? '良好'
        : resultRecord.score >= 60
          ? '及格'
          : '待加強';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <p className="text-xs font-medium text-[#0369A1]">
            測驗完成 · {new Date(resultRecord.completedAt).toLocaleString('zh-TW')}
          </p>
          <div className="mt-2 flex items-baseline gap-3">
            <h1 className="font-mono text-4xl font-bold text-slate-900 tabular-nums sm:text-5xl">
              {resultRecord.score}
              <span className="ml-1 text-lg font-normal text-slate-500">分</span>
            </h1>
            <span className="text-base font-semibold text-slate-700">
              評等：{gradeLabel}
            </span>
          </div>
          <p className="mt-2 text-sm text-slate-600 tabular-nums">
            共 {resultRecord.totalCount} 題，答對 {resultRecord.correctCount}{' '}
            題，答錯 {wrongQuestions.length} 題
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {wrongQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => startQuiz(wrongQuestions)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#B91C1C]/35 bg-white px-4 py-2 text-sm font-medium text-[#991B1B] transition-colors hover:bg-[#FEF2F2]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>只重練錯題（{wrongQuestions.length}）</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onTapSound();
              setPhase('setup');
            }}
            className="cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            重新測驗
          </button>
          <button
            type="button"
            onClick={() => {
              onTapSound();
              onGoToPdf();
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0369A1] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#075985]"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            <span>輸出 PDF 報告</span>
          </button>
        </div>
      </div>

      {/* Section breakdown */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-semibold text-slate-900">各單元答對率</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sectionBreakdown.map((item) => (
            <div
              key={item.sectionId}
              className="rounded-lg border border-slate-100 bg-[#F8FAFC] p-4"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800">{item.label}</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {item.percent}%
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full ${
                    item.percent >= 80
                      ? 'bg-[#047857]'
                      : item.percent >= 60
                        ? 'bg-[#0369A1]'
                        : 'bg-[#B91C1C]'
                  }`}
                  style={{ width: `${item.percent}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-slate-500 tabular-nums">
                答對 {item.correct} / {item.total} 題
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Question-by-question review */}
      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {resultQuestions.map((q, idx) => {
          const userAns = resultRecord.answers[q.id];
          const ok = userAns === q.correctIndex;
          return (
            <div key={q.id} className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-slate-500">
                  第 {idx + 1} 題 · {getSectionFullTitle(q.section)}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-medium ${
                    ok ? 'text-[#047857]' : 'text-[#B91C1C]'
                  }`}
                >
                  {ok ? (
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {ok ? '答對' : userAns === undefined ? '未作答' : '答錯'}
                </span>
              </div>
              <h3 className="mt-1.5 text-sm font-semibold text-slate-900 sm:text-base">
                {q.question}
              </h3>
              <div className="mt-2.5 flex flex-col gap-1 text-sm sm:flex-row sm:gap-6">
                <p className="text-slate-600">
                  您的作答：
                  <span className="font-medium text-slate-900">
                    {userAns !== undefined
                      ? `${OPTION_LETTERS[userAns]}. ${q.options[userAns]}`
                      : '未選擇'}
                  </span>
                </p>
                {!ok && (
                  <p className="text-[#047857]">
                    正確答案：
                    <span className="font-medium">
                      {OPTION_LETTERS[q.correctIndex]}.{' '}
                      {q.options[q.correctIndex]}
                    </span>
                  </p>
                )}
              </div>
              <p className="mt-2 rounded-md bg-[#F8FAFC] px-3.5 py-2.5 text-xs leading-6 text-slate-600 sm:text-sm">
                解析：{q.explanation}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
