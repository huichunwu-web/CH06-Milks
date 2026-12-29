import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  LayoutList,
  Layers,
  RotateCcw,
  Shuffle,
  X,
} from 'lucide-react';
import { FLASHCARDS, SECTIONS, getSectionFullTitle } from '../data/dairyData';
import { SectionId } from '../types';

interface FlashcardsTabProps {
  initialSection: SectionId | 'all';
  masteredIds: string[];
  onToggleMastered: (id: string, mastered: boolean) => void;
  onResetMastered: () => void;
  onFlipSound: () => void;
  onCorrectSound: () => void;
  onTapSound: () => void;
}

export default function FlashcardsTab({
  initialSection,
  masteredIds,
  onToggleMastered,
  onResetMastered,
  onFlipSound,
  onCorrectSound,
  onTapSound,
}: FlashcardsTabProps) {
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>(
    initialSection
  );
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [orderSeed, setOrderSeed] = useState<string[] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    setSectionFilter(initialSection);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [initialSection]);

  const deck = useMemo(() => {
    let base = FLASHCARDS.filter((card) =>
      sectionFilter === 'all' ? true : card.section === sectionFilter
    );
    if (onlyUnmastered) {
      base = base.filter((card) => !masteredIds.includes(card.id));
    }
    if (orderSeed) {
      const rank = new Map(orderSeed.map((id, idx) => [id, idx]));
      base = [...base].sort(
        (a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999)
      );
    }
    return base;
  }, [sectionFilter, onlyUnmastered, masteredIds, orderSeed]);

  const safeIndex = deck.length > 0 ? Math.min(currentIndex, deck.length - 1) : 0;
  const activeCard = deck[safeIndex] ?? null;

  const handleFlip = () => {
    if (!activeCard) return;
    onFlipSound();
    setIsFlipped((prev) => !prev);
  };

  const handlePrev = () => {
    if (deck.length === 0) return;
    onTapSound();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + deck.length) % deck.length);
  };

  const handleNext = () => {
    if (deck.length === 0) return;
    onTapSound();
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % deck.length);
  };

  const handleShuffle = () => {
    onTapSound();
    const ids = FLASHCARDS.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setOrderSeed(ids);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  const handleMark = (mastered: boolean) => {
    if (!activeCard) return;
    if (mastered) {
      onCorrectSound();
    } else {
      onTapSound();
    }
    onToggleMastered(activeCard.id, mastered);
    if (deck.length > 1) {
      setIsFlipped(false);
      setCurrentIndex((prev) =>
        onlyUnmastered && mastered ? Math.min(prev, deck.length - 2) : (prev + 1) % deck.length
      );
    }
  };

  useEffect(() => {
    if (viewMode !== 'card') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleFlip();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const masteredPercent = Math.round(
    (masteredIds.length / FLASHCARDS.length) * 100
  );

  return (
    <div className="space-y-6">
      {/* Header + Progress */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-slate-900 sm:text-3xl">
            第六章學習字卡
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            點擊卡片或按空白鍵翻面檢視答案；使用左右方向鍵切換題卡。
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="text-right">
            <p className="text-xs text-slate-500">整體熟練進度</p>
            <p className="font-mono font-semibold text-slate-900 tabular-nums">
              {masteredIds.length} / {FLASHCARDS.length}（{masteredPercent}%）
            </p>
          </div>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-[#0369A1] transition-all duration-300"
              style={{ width: `${masteredPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filters & Controls */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              onTapSound();
              setSectionFilter('all');
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              sectionFilter === 'all'
                ? 'bg-[#0369A1] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            全部單元（{FLASHCARDS.length}）
          </button>
          {SECTIONS.map((sec) => {
            const count = FLASHCARDS.filter((c) => c.section === sec.id).length;
            const active = sectionFilter === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  onTapSound();
                  setSectionFilter(sec.id);
                  setCurrentIndex(0);
                  setIsFlipped(false);
                }}
                className={`cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#0369A1] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                }`}
              >
                {sec.shortTitle}（{count}）
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onTapSound();
              setOnlyUnmastered((v) => !v);
              setCurrentIndex(0);
              setIsFlipped(false);
            }}
            className={`cursor-pointer whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              onlyUnmastered
                ? 'border-[#B45309]/40 bg-[#B45309]/10 text-[#92400E]'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {onlyUnmastered ? '顯示：未掌握' : '只看未掌握'}
          </button>

          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>隨機洗牌</span>
          </button>

          <div className="flex items-center rounded-md bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => {
                onTapSound();
                setViewMode('card');
              }}
              className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                viewMode === 'card'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>翻卡</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onTapSound();
                setViewMode('list');
              }}
              className={`inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
              <span>列表</span>
            </button>
          </div>

          {masteredIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onTapSound();
                onResetMastered();
                setCurrentIndex(0);
              }}
              className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>重置進度</span>
            </button>
          )}
        </div>
      </div>

      {/* Empty state */}
      {deck.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
          <p className="text-base font-semibold text-slate-900">
            此篩選條件下已全部掌握
          </p>
          <p className="mt-1.5 text-sm text-slate-500">
            您可以取消「只看未掌握」重新複習，或切換到模擬測驗檢驗成效。
          </p>
          <button
            type="button"
            onClick={() => {
              onTapSound();
              setOnlyUnmastered(false);
            }}
            className="mt-5 cursor-pointer rounded-lg bg-[#0369A1] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#075985]"
          >
            顯示全部字卡
          </button>
        </div>
      ) : viewMode === 'card' && activeCard ? (
        <div className="mx-auto max-w-3xl space-y-5">
          {/* Card progress indicator */}
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="tabular-nums">
              第 {safeIndex + 1} 張，共 {deck.length} 張
            </span>
            <span className="font-medium text-slate-700">
              {masteredIds.includes(activeCard.id) ? '狀態：已掌握' : '狀態：學習中'}
            </span>
          </div>

          {/* 3D Flip Card */}
          <div className="flashcard-scene h-[340px] sm:h-[360px]">
            <button
              type="button"
              onClick={handleFlip}
              className="block h-full w-full cursor-pointer text-left focus:outline-none"
              aria-label={isFlipped ? '點擊翻回正面題目' : '點擊翻面顯示重點解答'}
            >
              <div
                className={`flashcard-inner h-full w-full ${
                  isFlipped ? 'is-flipped' : ''
                }`}
              >
                {/* Front Face */}
                <div className="flashcard-face flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-xs sm:p-10">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-medium text-[#0369A1]">
                      {getSectionFullTitle(activeCard.section)}
                    </span>
                    <span className="font-mono uppercase tracking-wider text-slate-400">
                      正面 · 提問
                    </span>
                  </div>

                  <div className="my-auto text-center">
                    <h2 className="font-serif text-2xl font-bold leading-snug text-slate-900 sm:text-3xl">
                      {activeCard.term}
                    </h2>
                    <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-slate-500 sm:text-base">
                      {activeCard.hint}
                    </p>
                  </div>

                  <div className="flex items-center justify-center text-xs text-slate-400">
                    點擊卡片或按空白鍵翻面檢視答案
                  </div>
                </div>

                {/* Back Face */}
                <div className="flashcard-face flashcard-back flex flex-col justify-between rounded-2xl border border-[#0369A1]/30 bg-[#F8FBFE] p-7 shadow-xs sm:p-10">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#0369A1]">
                      {activeCard.term}
                    </span>
                    <span className="font-mono uppercase tracking-wider text-[#0369A1]/70">
                      背面 · 解析
                    </span>
                  </div>

                  <div className="my-auto">
                    <p className="text-base leading-8 text-slate-800 sm:text-lg">
                      {activeCard.answer}
                    </p>
                    <p className="mt-5 border-t border-[#0369A1]/15 pt-3.5 font-mono text-xs font-medium text-[#0369A1] sm:text-sm">
                      核心數值：{activeCard.keyData}
                    </p>
                  </div>

                  <div className="flex items-center justify-center text-xs text-slate-500">
                    請於下方標記「需加強」或「已掌握」
                  </div>
                </div>
              </div>
            </button>
          </div>

          {/* Controls below card */}
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:w-auto"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>上一張</span>
            </button>

            <div className="flex w-full items-center justify-center gap-2.5 sm:w-auto">
              <button
                type="button"
                onClick={() => handleMark(false)}
                className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#B45309]/30 bg-white px-4 py-2 text-sm font-medium text-[#92400E] transition-colors hover:bg-[#FEF3C7]/50 sm:flex-initial"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                <span>需加強</span>
              </button>
              <button
                type="button"
                onClick={() => handleMark(true)}
                className="inline-flex min-h-[42px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#047857] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#065F46] sm:flex-initial"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>已掌握</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:w-auto"
            >
              <span>下一張</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : (
        /* List Overview Mode */
        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
          {deck.map((card, idx) => {
            const isMastered = masteredIds.includes(card.id);
            return (
              <div
                key={card.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#0369A1]">
                      {getSectionFullTitle(card.section)}
                    </span>
                  </div>
                  <h3 className="mt-1 text-base font-semibold text-slate-900">
                    {card.term}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-slate-600">
                    {card.answer}
                  </p>
                  <p className="mt-2 font-mono text-xs text-[#0369A1]">
                    {card.keyData}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (!isMastered) onCorrectSound();
                    else onTapSound();
                    onToggleMastered(card.id, !isMastered);
                  }}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    isMastered
                      ? 'border-[#047857]/30 bg-[#047857]/10 text-[#047857]'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isMastered ? '已掌握' : '標記掌握'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
