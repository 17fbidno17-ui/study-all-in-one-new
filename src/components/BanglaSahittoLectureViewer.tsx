import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Moon,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import {
  BANGLA_SAHITTO_METADATA,
  BANGLA_SAHITTO_SECTIONS,
  SahittoSection,
  SahittoSectionId,
} from '../data/banglaSahittoLecture';
import { tryAutoFullscreen } from './QuizViewer';

interface BanglaSahittoLectureViewerProps {
  onBack: () => void;
  isDarkActive?: boolean;
  onToggleTheme?: () => void;
}

export const BanglaSahittoLectureViewer: React.FC<BanglaSahittoLectureViewerProps> = ({
  onBack,
  isDarkActive = false,
  onToggleTheme,
}) => {
  const [activeSectionId, setActiveSectionId] = useState<'all' | SahittoSectionId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [swipeState, setSwipeState] = useState<{
    edge: 'left' | 'right';
    progress: number;
  } | null>(null);

  const gestureRef = useRef<{
    active: boolean;
    edge: 'left' | 'right';
    startX: number;
    startY: number;
    progress: number;
  }>({
    active: false,
    edge: 'left',
    startX: 0,
    startY: 0,
    progress: 0,
  });

  useEffect(() => {
    tryAutoFullscreen();
  }, []);

  const handleBack = useCallback(() => {
    onBack();
  }, [onBack]);

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) {
      gestureRef.current.active = false;
      return;
    }
    const touch = e.touches[0];
    const width = window.innerWidth;
    if (touch.clientX <= 36) {
      gestureRef.current = {
        active: true,
        edge: 'left',
        startX: touch.clientX,
        startY: touch.clientY,
        progress: 0,
      };
    } else if (touch.clientX >= width - 36) {
      gestureRef.current = {
        active: true,
        edge: 'right',
        startX: touch.clientX,
        startY: touch.clientY,
        progress: 0,
      };
    } else {
      gestureRef.current.active = false;
    }
  };

  const onTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g.active || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const dx = touch.clientX - g.startX;
    const dy = touch.clientY - g.startY;
    if (Math.abs(dy) > 48 && Math.abs(dy) > Math.abs(dx)) {
      g.active = false;
      setSwipeState(null);
      return;
    }
    const progress = g.edge === 'left' ? dx : -dx;
    g.progress = progress;
    if (progress > 14) {
      setSwipeState({ edge: g.edge, progress });
    } else {
      setSwipeState(null);
    }
  };

  const onTouchEnd = () => {
    const g = gestureRef.current;
    if (g.active && g.progress >= 65) {
      handleBack();
    }
    g.active = false;
    g.progress = 0;
    setSwipeState(null);
  };

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base =
      activeSectionId === 'all'
        ? BANGLA_SAHITTO_SECTIONS
        : BANGLA_SAHITTO_SECTIONS.filter((s) => s.id === activeSectionId);

    if (!q) return base;

    return base
      .map((sec) => {
        const secMatches =
          sec.title.toLowerCase().includes(q) ||
          sec.summary.toLowerCase().includes(q) ||
          sec.p2aRef.toLowerCase().includes(q);
        if (secMatches) return sec;

        const matchingBlocks = sec.blocks
          .map((block) => {
            const headerMatch =
              block.title.toLowerCase().includes(q) ||
              block.p2aTopic.toLowerCase().includes(q) ||
              (block.category && block.category.toLowerCase().includes(q)) ||
              (block.mnemonic && block.mnemonic.toLowerCase().includes(q)) ||
              (block.note && block.note.toLowerCase().includes(q));
            if (headerMatch) return block;

            const matchingItems = block.items.filter(
              (item) =>
                item.label.toLowerCase().includes(q) ||
                (item.detail && item.detail.toLowerCase().includes(q))
            );
            if (matchingItems.length > 0) {
              return { ...block, items: matchingItems };
            }
            return null;
          })
          .filter(Boolean) as SahittoSection['blocks'];

        if (matchingBlocks.length > 0) {
          return { ...sec, blocks: matchingBlocks };
        }
        return null;
      })
      .filter(Boolean) as SahittoSection[];
  }, [activeSectionId, searchQuery]);

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
      className="fixed inset-0 z-50 flex h-dvh w-screen flex-col bg-[#f5f6fa] pt-safe pb-safe px-safe dark:bg-[#111318]"
    >
      {/* Top Bar */}
      <header className="flex h-13 shrink-0 items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-2 sm:px-4 dark:border-[#262a34] dark:bg-[#1b1e24]">
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-2.5 text-sm font-semibold text-[#0099FF] transition-colors hover:bg-[#f5f6fa] active:bg-[#eef3fc] dark:text-[#38BDF8] dark:hover:bg-[#262a34] whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-5 w-5 shrink-0" />
          <span>Back</span>
        </button>

        <div className="min-w-0 text-center">
          <div className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
            {BANGLA_SAHITTO_METADATA.title}
          </div>
          <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
            {BANGLA_SAHITTO_METADATA.subtitle}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDarkActive ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDarkActive ? 'Light mode' : 'Dark mode'}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-[#f5f6fa] hover:text-[#0099FF] dark:text-slate-300 dark:hover:bg-[#262a34] dark:hover:text-[#38BDF8]"
            >
              {isDarkActive ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          )}
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-4 pb-8">
          {/* Scope Note */}
          <div className="rounded-2xl border border-[#0099FF]/20 bg-[#0099FF]/5 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-[#38BDF8]/25 dark:bg-[#38BDF8]/8 dark:text-slate-300">
            {BANGLA_SAHITTO_METADATA.sourceNote}
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="কবি, সাহিত্যকর্ম বা সূত্র খুঁজুন (যেমন: রবীন্দ্রনাথ, নজরুল, উৎসর্গ, জন্মস্থান, বিষাদসিন্ধু)..."
              aria-label="Search Bangla Sahitto shortcuts"
              className="min-h-[44px] w-full rounded-xl border border-slate-200/80 bg-white pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0099FF] focus:outline-none dark:border-[#262a34] dark:bg-[#1b1e24] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-[#38BDF8]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Section Switcher */}
          <div
            className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 dark:border-[#262a34] dark:bg-[#1b1e24]"
            role="tablist"
            aria-label="Bangla Sahitto shortcut sections"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSectionId === 'all'}
              onClick={() => setActiveSectionId('all')}
              className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                activeSectionId === 'all'
                  ? 'bg-[#0099FF] text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              সব অধ্যায়
            </button>
            {BANGLA_SAHITTO_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                role="tab"
                aria-selected={activeSectionId === sec.id}
                onClick={() => setActiveSectionId(sec.id)}
                className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeSectionId === sec.id
                    ? 'bg-[#0099FF] text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>

          {filteredSections.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-8 text-center text-sm text-slate-500 dark:border-[#262a34] dark:bg-[#1b1e24] dark:text-slate-400">
              &ldquo;{searchQuery}&rdquo; অনুযায়ী কোনো তথ্য পাওয়া যায়নি।
            </div>
          ) : (
            filteredSections.map((section) => (
              <article
                key={section.id}
                className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-[#262a34] dark:bg-[#1b1e24]"
              >
                <div className="border-b border-slate-100 px-5 py-4 dark:border-[#262a34]">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#0099FF] dark:text-[#38BDF8]">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4 shrink-0" />
                      <span>{section.label}</span>
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {section.p2aRef}
                    </span>
                  </div>
                  <h2 className="font-bangla-book mt-1 text-base font-bold text-slate-900 sm:text-lg dark:text-slate-100">
                    {section.title}
                  </h2>
                  <p className="font-bangla-book mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {section.summary}
                  </p>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-[#262a34]">
                  {section.blocks.map((block) => (
                    <div key={block.id} className="px-5 py-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-bangla-book text-sm font-bold text-slate-900 sm:text-[15px] dark:text-slate-100">
                          {block.title}
                        </h3>
                        <span className="text-[11px] font-medium text-[#0077CC] dark:text-[#38BDF8]">
                          {block.p2aTopic}
                        </span>
                      </div>

                      {block.mnemonic && (
                        <div className="font-bangla-book mt-2.5 flex items-start gap-2 rounded-xl border border-amber-500/20 bg-amber-500/8 px-3.5 py-2.5 text-xs leading-relaxed text-slate-800 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-slate-200">
                          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                          <span>{block.mnemonic}</span>
                        </div>
                      )}

                      <ul className="mt-2.5 divide-y divide-slate-100/80 dark:divide-[#262a34]/70">
                        {block.items.map((item, idx) => (
                          <li
                            key={idx}
                            className="font-bangla-book flex flex-col gap-0.5 py-2 text-xs leading-relaxed sm:flex-row sm:items-baseline sm:gap-3"
                          >
                            <span className="shrink-0 font-semibold text-slate-800 dark:text-slate-100">
                              • {item.label}
                              {item.detail ? ':' : ''}
                            </span>
                            {item.detail && (
                              <span className="text-slate-600 dark:text-slate-300">
                                {item.detail}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>

                      {block.note && (
                        <p className="font-bangla-book mt-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                          {block.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {/* Edge Swipe Back Indicator */}
      {swipeState && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed top-1/2 z-50 flex h-14 w-9 -translate-y-1/2 items-center justify-center rounded-full shadow-lg transition-colors ${
            swipeState.edge === 'left' ? 'left-3' : 'right-3'
          } ${
            swipeState.progress >= 65
              ? 'bg-[#0099FF] text-white'
              : 'bg-white/95 text-slate-700 dark:bg-[#1b1e24]/95 dark:text-slate-200'
          }`}
        >
          {swipeState.edge === 'left' ? (
            <ChevronLeft className="h-5 w-5" />
          ) : (
            <ChevronRight className="h-5 w-5" />
          )}
        </div>
      )}
    </div>
  );
};
