import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  FileText,
  Landmark,
  Moon,
  RotateCcw,
  Search,
  Sun,
  X,
  XCircle,
} from 'lucide-react';
import {
  PREVIOUS_BCS_EXAMS,
  PREVIOUS_BCS_TOTAL_QUESTIONS,
  PreviousBcsExam,
  PreviousBcsExamProgress,
  PreviousBcsSubject,
  readPreviousBcsProgress,
  summarizePreviousBcsExam,
  writePreviousBcsProgress,
} from '../data/previousBcsQuestions';
import { useBackOverlay } from '../lib/backNavigation';
import {
  BCS52_CHAPTERS,
  BCS52_EDITION_RANGE,
  BCS52_TOTAL_QUESTIONS,
} from '../data/bcs52';
import { Bcs52Browser } from './Bcs52Browser';
import { MathText } from './MathText';

interface PreviousBcsSectionProps {
  selectedExamId: PreviousBcsExam['id'] | null;
  onSelectExamId: (examId: PreviousBcsExam['id'] | null) => void;
  onSyncStats?: () => void;
  isDarkActive: boolean;
  onToggleTheme: () => void;
}

type ViewMode = 'study' | 'quiz';
type StatusFilter = 'all' | 'unanswered' | 'wrong' | 'bookmarked';

const OPTION_LABELS = ['ক', 'খ', 'গ', 'ঘ'];

const TOPIC_DISPLAY_LABELS: Record<string, string> = {
  preposition: 'Preposition',
  sentence: 'Sentence',
  'gerund-participle': 'Gerund & Participle',
  'noun-determiner-article-number': 'Noun · Det · Art · Num',
  'right-form-of-verb': 'Right Form of Verb',
  sandhi: 'সন্ধি',
  'math-exponent': 'সূচক',
  'bank-math-exponent': 'Bank Math · Exponent',
  'math-logarithm': 'লগারিদম',
  'math-simple-equation': 'সরল সমীকরণ',
  'math-percentage': 'শতকরা',
  'math-percentage-p2a': 'শতকরা (P2A)',
  'math-exponent-p2a': 'সূচক (P2A)',
  'math-logarithm-p2a': 'লগারিদম (P2A)',
  'math-simple-equation-p2a': 'সরল সমীকরণ (P2A)',
  'mental-coding': 'Coding & Decoding',
  'mental-blood': 'Blood Relation',
};

function renderWithUnderline(text: string) {
  const parts = text.split(/(<u>[\s\S]*?<\/u>)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('<u>') && part.endsWith('</u>')) {
      const inner = part.slice(3, -4);
      return (
        <u key={idx} className="underline decoration-2 underline-offset-4 decoration-[#0099FF]">
          <MathText text={inner} />
        </u>
      );
    }
    return <MathText key={idx} text={part} />;
  });
}

export const PreviousBcsSection: React.FC<PreviousBcsSectionProps> = ({
  selectedExamId,
  onSelectExamId,
  onSyncStats,
  isDarkActive,
  onToggleTheme,
}) => {
  const selectedExam = useMemo(
    () => PREVIOUS_BCS_EXAMS.find((e) => e.id === selectedExamId) ?? null,
    [selectedExamId]
  );

  const [progress, setProgress] = useState<PreviousBcsExamProgress>({
    answers: {},
    bookmarks: {},
  });
  const [mode, setMode] = useState<ViewMode>('quiz');
  const [subjectFilter, setSubjectFilter] = useState<PreviousBcsSubject | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [showPdfModal, setShowPdfModal] = useState(false);
  useBackOverlay(showPdfModal, () => setShowPdfModal(false));
  const [showBcs52, setShowBcs52] = useState(false);
  useBackOverlay(showBcs52, () => setShowBcs52(false));
  const [summaryVersion, setSummaryVersion] = useState(0);

  useEffect(() => {
    if (!selectedExam) return;
    setProgress(readPreviousBcsProgress(selectedExam.id));
    setSubjectFilter('All');
    setStatusFilter('all');
    setQuery('');
    setShowPdfModal(false);
  }, [selectedExam]);

  const updateProgress = (next: PreviousBcsExamProgress) => {
    if (!selectedExam) return;
    setProgress(next);
    writePreviousBcsProgress(selectedExam.id, next);
    setSummaryVersion((v) => v + 1);
    onSyncStats?.();
  };

  const handleSelectOption = (questionNumber: number, optIdx: number) => {
    if (mode !== 'quiz' || !selectedExam) return;
    const key = String(questionNumber);
    if (typeof progress.answers[key] === 'number') return;
    updateProgress({
      ...progress,
      answers: { ...progress.answers, [key]: optIdx },
    });
  };

  const handleToggleBookmark = (questionNumber: number) => {
    const key = String(questionNumber);
    const nextBookmarks = { ...progress.bookmarks };
    if (nextBookmarks[key]) {
      delete nextBookmarks[key];
    } else {
      nextBookmarks[key] = true;
    }
    updateProgress({ ...progress, bookmarks: nextBookmarks });
  };

  const handleResetExam = () => {
    if (!selectedExam) return;
    updateProgress({ answers: {}, bookmarks: progress.bookmarks });
  };

  const availableSubjects = useMemo(() => {
    if (!selectedExam) return [];
    const counts = new Map<PreviousBcsSubject, number>();
    for (const q of selectedExam.questions) {
      counts.set(q.subject, (counts.get(q.subject) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [selectedExam]);

  const examStats = useMemo(() => {
    if (!selectedExam) return { answered: 0, correct: 0, wrong: 0, bookmarked: 0, total: 0 };
    let answered = 0;
    let correct = 0;
    let bookmarked = 0;
    for (const q of selectedExam.questions) {
      const k = String(q.number);
      if (progress.bookmarks[k]) bookmarked++;
      const chosen = progress.answers[k];
      if (typeof chosen === 'number') {
        answered++;
        if (q.correctIndex !== null && chosen === q.correctIndex) correct++;
      }
    }
    return {
      answered,
      correct,
      wrong: Math.max(0, answered - correct),
      bookmarked,
      total: selectedExam.questions.length,
    };
  }, [selectedExam, progress]);

  const filteredQuestions = useMemo(() => {
    if (!selectedExam) return [];
    const trimmed = query.trim().toLowerCase();
    return selectedExam.questions.filter((q) => {
      if (subjectFilter !== 'All' && q.subject !== subjectFilter) return false;
      const k = String(q.number);
      const chosen = progress.answers[k];
      if (statusFilter === 'bookmarked' && !progress.bookmarks[k]) return false;
      if (statusFilter === 'unanswered' && typeof chosen === 'number') return false;
      if (
        statusFilter === 'wrong' &&
        (typeof chosen !== 'number' || q.correctIndex === null || chosen === q.correctIndex)
      ) {
        return false;
      }
      if (!trimmed) return true;
      return (
        String(q.number).includes(trimmed) ||
        q.question.toLowerCase().includes(trimmed) ||
        q.options.some((opt) => opt.toLowerCase().includes(trimmed)) ||
        q.subject.toLowerCase().includes(trimmed) ||
        (q.explanation?.toLowerCase().includes(trimmed) ?? false)
      );
    });
  }, [selectedExam, subjectFilter, statusFilter, query, progress]);

  const overviewStats = useMemo(
    () =>
      PREVIOUS_BCS_EXAMS.map((exam) => ({
        exam,
        stats: summarizePreviousBcsExam(exam),
        chapterMappedCount: exam.questions.filter((q) => Boolean(q.chapterTopic)).length,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [summaryVersion, selectedExamId]
  );

  // ── Full BCS 52 Topicwise Question Bank ─────────────────────────────────
  if (showBcs52) {
    return (
      <Bcs52Browser
        onBack={() => setShowBcs52(false)}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  // ── Overview: List all Previous BCS papers ──────────────────────────────
  if (!selectedExam) {
    const totalMapped = overviewStats.reduce((s, x) => s + x.chapterMappedCount, 0);
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0099FF] dark:text-[#38BDF8]">
              Full Question Bank · 48th – 51st BCS
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Previous BCS Questions
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
              Complete preliminary question papers ({PREVIOUS_BCS_TOTAL_QUESTIONS} MCQs total) with
              Study &amp; Quiz modes, subject filters, original PDF preview, and{' '}
              {totalMapped} questions synced chapterwise.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-10 w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#262a34] dark:bg-[#1b1e24] dark:text-slate-200 dark:hover:bg-[#262a34]"
          >
            {isDarkActive ? (
              <>
                <Sun className="h-4 w-4 text-[#38BDF8]" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[#0099FF]" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>

        {/* Featured BCS 52 Topicwise Question Bank Entry */}
        <button
          type="button"
          onClick={() => setShowBcs52(true)}
          className="group mb-5 flex w-full flex-col gap-3 rounded-2xl border border-[#0099FF]/30 bg-gradient-to-br from-[#0099FF]/[0.07] via-white to-emerald-500/[0.06] p-5 text-left shadow-xs transition-all hover:border-[#0099FF]/60 hover:shadow-md dark:border-[#38BDF8]/30 dark:from-[#38BDF8]/[0.1] dark:via-[#1b1e24] dark:to-emerald-500/[0.08] dark:hover:border-[#38BDF8]/60 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#0077CC] dark:text-[#38BDF8]">
              BCS 52 Question Bank · {BCS52_EDITION_RANGE}
            </p>
            <h2 className="mt-1 font-display text-lg font-extrabold text-slate-900 group-hover:text-[#0077CC] dark:text-white dark:group-hover:text-[#38BDF8] sm:text-xl">
              ৫২তম বিসিএস টপিকভিত্তিক প্রশ্নব্যাংক
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {BCS52_TOTAL_QUESTIONS}টি প্রশ্ন · ৬টি বিষয় · {BCS52_CHAPTERS.length}টি অধ্যায় — বাংলা (500), ইংরেজি (498), বাংলাদেশ বিষয়াবলি (433), আন্তর্জাতিক বিষয়াবলি (325), গণিত (246), বুদ্ধিমত্তা (192)
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl bg-[#0099FF] px-4 py-2 text-xs font-bold text-white transition-colors group-hover:bg-[#0077CC] dark:bg-[#38BDF8] dark:text-slate-950 dark:group-hover:bg-sky-300 sm:self-center">
            <span>Browse Subjects</span>
            <ChevronRight className="h-4 w-4" />
          </span>
        </button>

        <div className="grid gap-4 sm:grid-cols-2">
          {overviewStats.map(({ exam, stats, chapterMappedCount }) => {
            const accuracy =
              stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;
            return (
              <button
                key={exam.id}
                type="button"
                onClick={() => onSelectExamId(exam.id)}
                className="group flex h-full flex-col rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition-all hover:border-[#0099FF]/50 hover:shadow-md dark:border-[#262a34] dark:bg-[#1b1e24] dark:hover:border-[#38BDF8]/50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0099FF]/10 text-[#0099FF] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]">
                    <Landmark className="h-5 w-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-[#262a34] dark:text-slate-300">
                    {exam.date}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-lg font-bold text-slate-900 group-hover:text-[#0099FF] dark:text-white dark:group-hover:text-[#38BDF8]">
                  {exam.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {exam.subtitle}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 dark:bg-[#262a34]">
                    {stats.total} MCQs
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 dark:bg-[#262a34]">
                    {exam.fullMarks} Marks · {exam.duration}
                  </span>
                  {chapterMappedCount > 0 && (
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      {chapterMappedCount} chapterwise
                    </span>
                  )}
                </div>

                <div className="mt-auto pt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-600 dark:text-slate-400">
                      {stats.answered}/{stats.total} answered
                      {stats.answered > 0 ? ` · ${accuracy}% acc` : ''}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0099FF] dark:text-[#38BDF8]">
                      Open <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-[#262a34]">
                    <div
                      className="h-full rounded-full bg-[#0099FF] transition-all dark:bg-[#38BDF8]"
                      style={{ width: `${stats.percent}%` }}
                    />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // ── Full Paper Viewer ───────────────────────────────────────────────────
  return (
    <div className="flex min-h-dvh flex-col bg-[#f5f6fa] dark:bg-[#111318]">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-[#262a34] dark:bg-[#1b1e24]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectExamId(null)}
              aria-label="Back to Previous BCS Questions"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#2e3440] dark:bg-[#232732] dark:text-slate-200 dark:hover:bg-[#2d3240]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                {selectedExam.title}
              </h1>
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {selectedExam.date} · {examStats.total} Qs · {examStats.answered} answered (
                {examStats.correct} correct, {examStats.wrong} wrong)
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPdfModal(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#2e3440] dark:bg-[#232732] dark:text-slate-200 dark:hover:bg-[#2d3240]"
            >
              <FileText className="h-3.5 w-3.5 text-[#0099FF] dark:text-[#38BDF8]" />
              <span className="hidden sm:inline">PDF</span>
            </button>
            <button
              type="button"
              onClick={handleResetExam}
              title="Reset answers for this exam"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#2e3440] dark:bg-[#232732] dark:text-slate-200 dark:hover:bg-[#2d3240]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle theme"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50 dark:border-[#2e3440] dark:bg-[#232732] dark:text-slate-200 dark:hover:bg-[#2d3240]"
            >
              {isDarkActive ? (
                <Sun className="h-4 w-4 text-[#38BDF8]" />
              ) : (
                <Moon className="h-4 w-4 text-[#0099FF]" />
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6">
        {/* Source notice */}
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs text-slate-600 dark:border-[#262a34] dark:bg-[#1b1e24] dark:text-slate-400">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0099FF] dark:text-[#38BDF8]" />
          <span>{selectedExam.answerSourceNote}</span>
        </div>

        {/* Controls Bar: Mode + Search + Status */}
        <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-[#262a34] dark:bg-[#1b1e24]">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="inline-flex w-fit rounded-xl bg-slate-100 p-1 dark:bg-[#111318]">
              <button
                type="button"
                onClick={() => setMode('quiz')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'quiz'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#262a34] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Quiz Mode
              </button>
              <button
                type="button"
                onClick={() => setMode('study')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  mode === 'study'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-[#262a34] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Study Mode
              </button>
            </div>

            <div className="relative flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search question, option, #..."
                className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-[#0099FF] focus:bg-white dark:border-[#2e3440] dark:bg-[#111318] dark:text-white dark:focus:border-[#38BDF8]"
              />
            </div>
          </div>

          {/* Subject Filters */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSubjectFilter('All')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                subjectFilter === 'All'
                  ? 'bg-[#0099FF] text-white dark:bg-[#38BDF8] dark:text-slate-950'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70 dark:bg-[#262a34] dark:text-slate-300 dark:hover:bg-[#313644]'
              }`}
            >
              All ({examStats.total})
            </button>
            {availableSubjects.map(([sub, count]) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  subjectFilter === sub
                    ? 'bg-[#0099FF] text-white dark:bg-[#38BDF8] dark:text-slate-950'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70 dark:bg-[#262a34] dark:text-slate-300 dark:hover:bg-[#313644]'
                }`}
              >
                {sub} ({count})
              </button>
            ))}
          </div>

          {/* Status Filters */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2.5 dark:border-[#262a34]">
            {(
              [
                ['all', `All (${examStats.total})`],
                ['unanswered', `Unanswered (${examStats.total - examStats.answered})`],
                ['wrong', `Wrong (${examStats.wrong})`],
                ['bookmarked', `Saved (${examStats.bookmarked})`],
              ] as [StatusFilter, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setStatusFilter(id)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  statusFilter === id
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#262a34]'
                }`}
              >
                {label}
              </button>
            ))}
            <span className="ml-auto text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Showing {filteredQuestions.length} Qs
            </span>
          </div>
        </div>

        {/* Questions List */}
        {filteredQuestions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500 dark:border-[#2e3440] dark:bg-[#1b1e24] dark:text-slate-400">
            No questions match your current filter.
          </div>
        ) : (
          <div className="space-y-3.5 pb-12">
            {filteredQuestions.map((q) => {
              const key = String(q.number);
              const chosen = progress.answers[key];
              const isAnswered = typeof chosen === 'number';
              const isBookmarked = Boolean(progress.bookmarks[key]);
              const revealAnswer = mode === 'study' || isAnswered;

              return (
                <article
                  key={q.number}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-[#262a34] dark:bg-[#1b1e24] sm:p-5"
                >
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex h-6 min-w-[2.25rem] items-center justify-center rounded-md bg-slate-900 px-2 text-[11px] font-bold text-white dark:bg-white dark:text-slate-900">
                        #{q.number}
                      </span>
                      <span className="rounded-md bg-[#0099FF]/10 px-2 py-0.5 text-[11px] font-semibold text-[#0099FF] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]">
                        {q.subject}
                      </span>
                      {q.chapterTopic && (
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                          Chapter: {TOPIC_DISPLAY_LABELS[q.chapterTopic] ?? q.chapterTopic}
                        </span>
                      )}
                      {q.correctIndex === null && (
                        <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                          No exact option
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(q.number)}
                      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark question'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                        isBookmarked
                          ? 'bg-amber-50 text-amber-500 dark:bg-amber-500/15 dark:text-amber-400'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#262a34] dark:hover:text-slate-200'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" fill={isBookmarked ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h2 className="text-sm font-semibold leading-relaxed text-slate-900 dark:text-slate-100 sm:text-[15px]">
                    {renderWithUnderline(q.question)}
                  </h2>

                  <div className="mt-3.5 grid gap-2 sm:grid-cols-2">
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = q.correctIndex === optIdx;
                      const isSelected = chosen === optIdx;
                      let stateClass =
                        'border-slate-200 bg-slate-50/70 text-slate-800 hover:border-[#0099FF]/50 hover:bg-[#0099FF]/5 dark:border-[#2e3440] dark:bg-[#111318]/60 dark:text-slate-200 dark:hover:border-[#38BDF8]/50';

                      if (revealAnswer) {
                        if (isCorrect) {
                          stateClass =
                            'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-400/70 dark:bg-emerald-500/15 dark:text-emerald-200';
                        } else if (isSelected && !isCorrect) {
                          stateClass =
                            'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-400/70 dark:bg-rose-500/15 dark:text-rose-200';
                        } else {
                          stateClass =
                            'border-slate-200/70 bg-white text-slate-500 dark:border-[#262a34] dark:bg-[#1b1e24] dark:text-slate-400';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={mode === 'study' || isAnswered || q.correctIndex === null}
                          onClick={() => handleSelectOption(q.number, optIdx)}
                          className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs leading-relaxed transition-colors sm:text-[13px] ${stateClass} disabled:cursor-default`}
                        >
                          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-white/80 text-[11px] font-bold text-slate-700 ring-1 ring-slate-300/70 dark:bg-[#262a34] dark:text-slate-200 dark:ring-[#3a4150]">
                            {OPTION_LABELS[optIdx]}
                          </span>
                          <span className="flex-1">
                            <MathText text={opt} />
                          </span>
                          {revealAnswer && isCorrect && (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                          )}
                          {revealAnswer && isSelected && !isCorrect && (
                            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {revealAnswer && (q.explanation || q.note) && (
                    <div className="mt-3.5 space-y-2 rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-[#2e3440] dark:bg-[#111318] dark:text-slate-300">
                      {q.explanation && (
                        <div>
                          <div className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#0099FF] dark:text-[#38BDF8]">
                            ব্যাখ্যা / Solution
                          </div>
                          <div className="whitespace-pre-line font-sans">
                            <MathText text={q.explanation} />
                          </div>
                        </div>
                      )}
                      {q.note && (
                        <div className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                          {q.note}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Inline Original PDF Preview Modal */}
      {showPdfModal && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-slate-950/80 p-3 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedExam.shortTitle} PDF`}
        >
          <div className="mx-auto flex h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-[#1b1e24]">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-[#262a34]">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#0099FF] dark:text-[#38BDF8]" />
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {selectedExam.title} — Original PDF
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowPdfModal(false)}
                aria-label="Close PDF preview"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-[#262a34] dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <iframe
              src={selectedExam.pdfPath}
              title={selectedExam.title}
              className="w-full flex-1 bg-slate-100 dark:bg-[#111318]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
