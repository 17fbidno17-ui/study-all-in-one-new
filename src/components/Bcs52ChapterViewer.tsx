import React, { useMemo, useState, useCallback, useEffect } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Moon,
  RotateCcw,
  Search,
  Sun,
  XCircle,
  AlertTriangle,
  BookOpen,
  Calculator,
  ClipboardCheck,
} from 'lucide-react';
import {
  type Bcs52ProgressMap,
  type Bcs52Question,
  readBcs52Progress,
  writeBcs52Progress,
} from '../data/bcs52';
import { MathText } from './MathText';

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'] as const;

type ViewerMode = 'study' | 'quiz';
type StatusFilter = 'all' | 'unanswered' | 'wrong' | 'bookmarked' | 'cancelled';

export interface Bcs52ChapterViewerProps {
  title: string;
  subtitle?: string;
  questions: Bcs52Question[];
  onBack: () => void;
  isDarkActive?: boolean;
  onToggleTheme?: () => void;
  onProgressChange?: () => void;
}

function parseEditionNumber(edition: string): number {
  const bnToEn: Record<string, string> = {
    '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4',
    '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
  };
  const digits = edition
    .replace(/[০-৯]/g, (d) => bnToEn[d] ?? d)
    .match(/\d+/);
  return digits ? Number(digits[0]) : 0;
}

export const Bcs52ChapterViewer: React.FC<Bcs52ChapterViewerProps> = ({
  title,
  subtitle,
  questions,
  onBack,
  isDarkActive,
  onToggleTheme,
  onProgressChange,
}) => {
  const [mode, setMode] = useState<ViewerMode>('study');
  const [revealAll, setRevealAll] = useState<boolean>(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState('');
  const [editionFilter, setEditionFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [confirmReset, setConfirmReset] = useState(false);
  const [progress, setProgress] = useState<Bcs52ProgressMap>(() => readBcs52Progress());

  // Scroll to top when opening a chapter
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [title]);

  const updateProgress = useCallback(
    (updater: (prev: Bcs52ProgressMap) => Bcs52ProgressMap) => {
      setProgress((prev) => {
        const next = updater(prev);
        writeBcs52Progress(next);
        onProgressChange?.();
        return next;
      });
    },
    [onProgressChange]
  );

  const handleSelectOption = useCallback(
    (question: Bcs52Question, optionIndex: number) => {
      if (question.cancelled) return;
      updateProgress((prev) => ({
        ...prev,
        answers: {
          ...prev.answers,
          [question.id]: optionIndex,
        },
      }));
    },
    [updateProgress]
  );

  const handleToggleBookmark = useCallback(
    (questionId: string) => {
      updateProgress((prev) => {
        const nextBookmarks = { ...prev.bookmarks };
        if (nextBookmarks[questionId]) {
          delete nextBookmarks[questionId];
        } else {
          nextBookmarks[questionId] = true;
        }
        return { ...prev, bookmarks: nextBookmarks };
      });
    },
    [updateProgress]
  );

  const handleToggleReveal = useCallback((questionId: string) => {
    setRevealedIds((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  }, []);

  const handleResetChapter = useCallback(() => {
    updateProgress((prev) => {
      const nextAnswers = { ...prev.answers };
      for (const q of questions) {
        delete nextAnswers[q.id];
      }
      return { ...prev, answers: nextAnswers };
    });
    setRevealedIds({});
    setRevealAll(false);
    setConfirmReset(false);
  }, [questions, updateProgress]);

  const editions = useMemo(() => {
    const unique = Array.from(new Set(questions.map((q) => q.edition).filter(Boolean)));
    return unique.sort((a, b) => parseEditionNumber(b) - parseEditionNumber(a));
  }, [questions]);

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    let cancelled = 0;
    let bookmarked = 0;
    for (const q of questions) {
      if (progress.bookmarks[q.id]) bookmarked++;
      if (q.cancelled) {
        cancelled++;
        continue;
      }
      const chosen = progress.answers[q.id];
      if (typeof chosen === 'number') {
        answered++;
        if (chosen === q.correctIndex) correct++;
        else wrong++;
      }
    }
    const gradable = Math.max(0, questions.length - cancelled);
    return { total: questions.length, gradable, answered, correct, wrong, cancelled, bookmarked };
  }, [questions, progress]);

  const filteredQuestions = useMemo(() => {
    const term = search.trim().toLowerCase();
    return questions.filter((q) => {
      if (editionFilter !== 'all' && q.edition !== editionFilter) return false;
      const chosen = progress.answers[q.id];
      if (statusFilter === 'unanswered' && (q.cancelled || typeof chosen === 'number')) return false;
      if (statusFilter === 'wrong' && (q.cancelled || typeof chosen !== 'number' || chosen === q.correctIndex)) return false;
      if (statusFilter === 'bookmarked' && !progress.bookmarks[q.id]) return false;
      if (statusFilter === 'cancelled' && !q.cancelled) return false;
      if (!term) return true;
      const haystack = `${q.number} ${q.question} ${q.options.join(' ')} ${q.edition} ${q.explanation ?? ''}`.toLowerCase();
      return haystack.includes(term);
    });
  }, [questions, editionFilter, statusFilter, search, progress]);

  return (
    <div className="min-h-screen bg-[#f5f6fa] text-slate-900 dark:bg-[#111318] dark:text-slate-100">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-[#262a34] dark:bg-[#1b1e24]/95">
        <div className="mx-auto max-w-5xl px-3 py-3 sm:px-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-2.5">
              <button
                type="button"
                onClick={onBack}
                className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-[#f5f6fa] text-slate-700 transition-colors hover:bg-slate-200/70 dark:border-[#2f3542] dark:bg-[#262a34] dark:text-slate-200 dark:hover:bg-[#313644]"
                aria-label="Go back"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg">
                  {title}
                </h1>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {subtitle ? `${subtitle} · ` : ''}
                  {stats.total} প্রশ্ন
                  {stats.cancelled > 0 ? ` (${stats.cancelled} বাতিল)` : ''}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {stats.answered > 0 && !confirmReset && (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-[#f5f6fa] px-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:border-[#2f3542] dark:bg-[#262a34] dark:text-slate-300 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                  title="Reset chapter answers"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}
              {onToggleTheme && (
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-[#f5f6fa] text-slate-700 transition-colors hover:bg-slate-200/70 dark:border-[#2f3542] dark:bg-[#262a34] dark:text-slate-200 dark:hover:bg-[#313644]"
                  aria-label="Toggle theme"
                >
                  {isDarkActive ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
              )}
            </div>
          </div>

          {confirmReset && (
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs dark:border-rose-900/60 dark:bg-rose-950/40">
              <span className="font-medium text-rose-700 dark:text-rose-300">
                এই অধ্যায়ের সব উত্তর মুছে ফেলবেন?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-lg bg-white px-2.5 py-1 font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50 dark:bg-[#262a34] dark:text-slate-200 dark:ring-[#3a4150]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleResetChapter}
                  className="rounded-lg bg-rose-600 px-2.5 py-1 font-semibold text-white hover:bg-rose-700"
                >
                  Reset
                </button>
              </div>
            </div>
          )}

          {/* Live Summary Strip */}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold tabular-nums">
            <span className="text-slate-600 dark:text-slate-300">
              Answered: <span className="text-slate-900 dark:text-white">{stats.answered}/{stats.gradable}</span>
            </span>
            <span className="text-emerald-600 dark:text-emerald-400">
              Correct: {stats.correct}
            </span>
            <span className="text-rose-600 dark:text-rose-400">
              Wrong: {stats.wrong}
            </span>
            {stats.bookmarked > 0 && (
              <span className="text-amber-600 dark:text-amber-400">
                Saved: {stats.bookmarked}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-3 py-4 sm:px-5 sm:py-6">
        {/* Controls Bar */}
        <div className="mb-5 space-y-3 rounded-2xl border border-slate-200/80 bg-white p-3 dark:border-[#262a34] dark:bg-[#1b1e24] sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Mode Toggle */}
            <div className="inline-flex rounded-xl bg-[#f5f6fa] p-1 dark:bg-[#111318]">
              <button
                type="button"
                onClick={() => setMode('study')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  mode === 'study'
                    ? 'bg-white text-[#0077CC] shadow-sm dark:bg-[#262a34] dark:text-[#38BDF8]'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Study Mode</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('quiz');
                  setRevealAll(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  mode === 'quiz'
                    ? 'bg-white text-[#0077CC] shadow-sm dark:bg-[#262a34] dark:text-[#38BDF8]'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                <span>Quiz Mode</span>
              </button>
            </div>

            {mode === 'study' && (
              <button
                type="button"
                onClick={() => setRevealAll((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#f5f6fa] px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-200/70 dark:border-[#2f3542] dark:bg-[#262a34] dark:text-slate-200 dark:hover:bg-[#313644]"
              >
                {revealAll ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{revealAll ? 'Hide Answers' : 'Reveal All'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="প্রশ্ন বা অপশন খুঁজুন..."
                className="w-full rounded-xl border border-slate-200 bg-[#f5f6fa] py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0099FF] focus:outline-none dark:border-[#2f3542] dark:bg-[#111318] dark:text-slate-100"
              />
            </div>

            <div className="sm:col-span-3">
              <select
                value={editionFilter}
                onChange={(e) => setEditionFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-[#f5f6fa] px-3 py-2 text-sm text-slate-800 focus:border-[#0099FF] focus:outline-none dark:border-[#2f3542] dark:bg-[#111318] dark:text-slate-100"
                aria-label="Filter by BCS edition"
              >
                <option value="all">সকল বিসিএস ({questions.length})</option>
                {editions.map((ed) => (
                  <option key={ed} value={ed}>
                    {ed}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="w-full rounded-xl border border-slate-200 bg-[#f5f6fa] px-3 py-2 text-sm text-slate-800 focus:border-[#0099FF] focus:outline-none dark:border-[#2f3542] dark:bg-[#111318] dark:text-slate-100"
                aria-label="Filter by status"
              >
                <option value="all">সবগুলো</option>
                <option value="unanswered">উত্তর দেওয়া হয়নি</option>
                <option value="wrong">ভুল উত্তর ({stats.wrong})</option>
                <option value="bookmarked">বুকমার্ক ({stats.bookmarked})</option>
                {stats.cancelled > 0 && (
                  <option value="cancelled">বাতিল প্রশ্ন ({stats.cancelled})</option>
                )}
              </select>
            </div>
          </div>
        </div>

        {/* Question List */}
        {filteredQuestions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-[#2f3542] dark:bg-[#1b1e24]">
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              এই ফিল্টারে কোনো প্রশ্ন পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setEditionFilter('all');
                setStatusFilter('all');
              }}
              className="mt-3 rounded-xl bg-[#0099FF] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0077CC]"
            >
              ফিল্টার রিসেট করুন
            </button>
          </div>
        ) : (
          <ol className="space-y-4">
            {filteredQuestions.map((q) => {
              const chosen = progress.answers[q.id];
              const isAnswered = typeof chosen === 'number';
              const isBookmarked = Boolean(progress.bookmarks[q.id]);
              const isRevealed =
                !q.cancelled &&
                ((mode === 'study' && (revealAll || revealedIds[q.id])) || isAnswered);
              const showExplanation =
                Boolean(q.explanation) &&
                (q.cancelled
                  ? (mode === 'study' && revealAll) || Boolean(revealedIds[q.id])
                  : isRevealed);

              return (
                <li
                  key={q.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-[#262a34] dark:bg-[#1b1e24] sm:p-5"
                >
                  {/* Card Meta Header */}
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex h-6 min-w-[28px] items-center justify-center rounded-md bg-slate-100 px-2 text-xs font-bold tabular-nums text-slate-700 dark:bg-[#262a34] dark:text-slate-200">
                        {q.number}
                      </span>
                      <span className="text-xs font-semibold text-[#0077CC] dark:text-[#38BDF8]">
                        {q.edition}
                      </span>
                      {q.cancelled && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                          <AlertTriangle className="h-3 w-3" />
                          বাতিল প্রশ্ন
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!q.cancelled && mode === 'study' && !revealAll && (
                        <button
                          type="button"
                          onClick={() => handleToggleReveal(q.id)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-[#262a34] dark:hover:text-slate-100"
                        >
                          {isRevealed ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          <span>{isRevealed ? 'লুকান' : 'উত্তর'}</span>
                        </button>
                      )}
                      {q.cancelled && q.explanation && !(mode === 'study' && revealAll) && (
                        <button
                          type="button"
                          onClick={() => handleToggleReveal(q.id)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-50 dark:text-sky-300 dark:hover:bg-sky-950/50"
                        >
                          {showExplanation ? <EyeOff className="h-3.5 w-3.5" /> : <Calculator className="h-3.5 w-3.5" />}
                          <span>{showExplanation ? 'লুকান' : 'ব্যাখ্যা'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleToggleBookmark(q.id)}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                          isBookmarked
                            ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#262a34] dark:hover:text-slate-200'
                        }`}
                        aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                      >
                        <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>

                  {/* Question Stem */}
                  <div className="mb-3 text-[15px] font-semibold leading-relaxed text-slate-900 dark:text-slate-100 sm:text-base">
                    <MathText text={q.question} />
                  </div>

                  {q.figureNote && (
                    <div className="mb-3 flex items-center gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-medium text-sky-800 dark:border-sky-900/50 dark:bg-sky-950/40 dark:text-sky-300">
                      <ImageIcon className="h-4 w-4 shrink-0" />
                      <span>{q.figureNote}</span>
                    </div>
                  )}

                  {/* Options Grid */}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, idx) => {
                      const isCorrectOption = !q.cancelled && q.correctIndex === idx;
                      const isSelected = chosen === idx;
                      let stateClass =
                        'border-slate-200 bg-[#f8f9fc] text-slate-800 hover:border-[#0099FF]/60 hover:bg-[#0099FF]/[0.04] dark:border-[#2c313d] dark:bg-[#14171d] dark:text-slate-200 dark:hover:border-[#38BDF8]/50';
                      let badgeClass =
                        'bg-white text-slate-700 ring-1 ring-slate-200 dark:bg-[#262a34] dark:text-slate-200 dark:ring-[#343a47]';

                      if (q.cancelled) {
                        stateClass =
                          'cursor-not-allowed border-slate-200/70 bg-slate-50 text-slate-500 dark:border-[#262a34] dark:bg-[#15181e] dark:text-slate-400';
                      } else if (isRevealed) {
                        if (isCorrectOption) {
                          stateClass =
                            'border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-600/70 dark:bg-emerald-950/40 dark:text-emerald-100';
                          badgeClass = 'bg-emerald-600 text-white';
                        } else if (isSelected) {
                          stateClass =
                            'border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-600/70 dark:bg-rose-950/40 dark:text-rose-100';
                          badgeClass = 'bg-rose-600 text-white';
                        } else {
                          stateClass =
                            'border-slate-200/70 bg-[#f8f9fc]/70 text-slate-600 dark:border-[#262a34] dark:bg-[#14171d]/70 dark:text-slate-400';
                        }
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={Boolean(q.cancelled)}
                          onClick={() => handleSelectOption(q, idx)}
                          className={`flex min-h-[46px] w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition-colors ${stateClass}`}
                        >
                          <span
                            className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${badgeClass}`}
                          >
                            {OPTION_LABELS[idx]}
                          </span>
                          <span className="min-w-0 flex-1 leading-snug">
                            <MathText text={opt} />
                          </span>
                          {isRevealed && isCorrectOption && (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          )}
                          {isRevealed && isSelected && !isCorrectOption && (
                            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Cancelled Notice */}
                  {q.cancelled && (
                    <p className="mt-3 text-xs font-medium text-amber-700 dark:text-amber-300">
                      পিএসসি এই প্রশ্নটি বাতিল করেছে, তাই কোনো নির্ধারিত সঠিক উত্তর নেই।
                    </p>
                  )}

                  {/* Answer Caption when revealed */}
                  {!q.cancelled && isRevealed && q.correctIndex !== null && (
                    <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        সঠিক উত্তর: {OPTION_LABELS[q.correctIndex]}.{' '}
                        <MathText text={q.options[q.correctIndex]} />
                      </span>
                    </div>
                  )}

                  {/* Step-by-step Explanation & Calculation */}
                  {showExplanation && q.explanation && (
                    <div className="mt-3 rounded-xl border border-sky-200/80 bg-sky-50/70 p-3 dark:border-sky-900/50 dark:bg-sky-950/30">
                      <div className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-sky-800 dark:text-sky-300">
                        <Calculator className="h-3.5 w-3.5 shrink-0" />
                        <span>ব্যাখ্যা ও হিসাব</span>
                      </div>
                      <div className="whitespace-pre-line text-xs leading-relaxed text-slate-700 dark:text-slate-200 sm:text-[13px]">
                        <MathText text={q.explanation} />
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </main>
    </div>
  );
};
