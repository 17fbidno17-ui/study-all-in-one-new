import React, { useMemo, useState, useCallback } from 'react';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  Folder,
  Globe,
  Landmark,
  Calculator,
  Brain,
  Languages,
  Moon,
  Search,
  Sun,
} from 'lucide-react';
import {
  BCS52_CHAPTERS,
  BCS52_EDITION_RANGE,
  BCS52_SUBJECTS,
  BCS52_TOTAL_QUESTIONS,
  type Bcs52ChapterMeta,
  type Bcs52PartId,
  type Bcs52SubjectId,
  getBcs52ChaptersByPart,
  getBcs52QuestionsByChapter,
  getBcs52QuestionsByPart,
  getBcs52QuestionsBySubject,
  getBcs52Subject,
  readBcs52Progress,
  summarizeBcs52Questions,
} from '../data/bcs52';
import { ExplorerBreadcrumb, ExplorerList, ExplorerRow, type BreadcrumbSegment } from './ExplorerList';
import { Bcs52ChapterViewer } from './Bcs52ChapterViewer';

export interface Bcs52BrowserProps {
  initialSubjectId?: Bcs52SubjectId;
  initialPartId?: Bcs52PartId;
  lockedSubjectId?: Bcs52SubjectId;
  lockedPartId?: Bcs52PartId;
  hideHeader?: boolean;
  rootLabel?: string;
  backLabel?: string;
  onBack?: () => void;
  isDarkActive?: boolean;
  onToggleTheme?: () => void;
}

function getSubjectIcon(id: Bcs52SubjectId) {
  switch (id) {
    case 'bangla':
      return <Languages className="h-4 w-4" />;
    case 'english':
      return <BookOpen className="h-4 w-4" />;
    case 'bangladesh':
      return <Landmark className="h-4 w-4" />;
    case 'international':
      return <Globe className="h-4 w-4" />;
    case 'math':
      return <Calculator className="h-4 w-4" />;
    case 'mental':
      return <Brain className="h-4 w-4" />;
  }
}

export const Bcs52Browser: React.FC<Bcs52BrowserProps> = ({
  initialSubjectId,
  initialPartId,
  lockedSubjectId,
  lockedPartId,
  hideHeader = false,
  rootLabel,
  onBack,
  isDarkActive,
  onToggleTheme,
}) => {
  const lockedPartMeta = useMemo(() => {
    if (!lockedPartId) return undefined;
    for (const s of BCS52_SUBJECTS) {
      const p = s.parts.find((part) => part.id === lockedPartId);
      if (p) return { subject: s, part: p };
    }
    return undefined;
  }, [lockedPartId]);

  const [selectedSubjectId, setSelectedSubjectId] = useState<Bcs52SubjectId | null>(
    lockedPartMeta?.subject.id ?? lockedSubjectId ?? initialSubjectId ?? null
  );
  const [selectedPartId, setSelectedPartId] = useState<Bcs52PartId | null>(() => {
    if (lockedPartId) return lockedPartId;
    if (initialPartId) return initialPartId;
    const subj = lockedSubjectId ?? initialSubjectId;
    if (subj) {
      const meta = getBcs52Subject(subj);
      if (meta && meta.parts.length === 1) return meta.parts[0].id;
    }
    return null;
  });
  const [selectedChapter, setSelectedChapter] = useState<Bcs52ChapterMeta | null>(null);
  const [search, setSearch] = useState('');
  const [progressVersion, setProgressVersion] = useState(0);

  const refreshProgress = useCallback(() => {
    setProgressVersion((v) => v + 1);
  }, []);

  const progress = useMemo(() => {
    void progressVersion;
    return readBcs52Progress();
  }, [progressVersion]);

  const activeSubject = selectedSubjectId ? getBcs52Subject(selectedSubjectId) : undefined;
  const activePart = activeSubject?.parts.find((p) => p.id === selectedPartId);

  const handleOpenSubject = (subjectId: Bcs52SubjectId) => {
    const meta = getBcs52Subject(subjectId);
    setSelectedSubjectId(subjectId);
    setSearch('');
    if (meta && meta.parts.length === 1) {
      setSelectedPartId(meta.parts[0].id);
    } else {
      setSelectedPartId(null);
    }
  };

  const handleBack = () => {
    if (selectedChapter) {
      setSelectedChapter(null);
      return;
    }
    if (lockedPartId) {
      onBack?.();
      return;
    }
    if (selectedPartId) {
      if (activeSubject && activeSubject.parts.length > 1) {
        setSelectedPartId(null);
        setSearch('');
        return;
      }
      if (lockedSubjectId) {
        onBack?.();
        return;
      }
      setSelectedPartId(null);
      setSelectedSubjectId(null);
      setSearch('');
      return;
    }
    if (selectedSubjectId) {
      if (lockedSubjectId) {
        onBack?.();
        return;
      }
      setSelectedSubjectId(null);
      setSearch('');
      return;
    }
    onBack?.();
  };

  const normalizedSearch = search.trim().toLowerCase();

  // Compute chapters to display when in search mode or inside a part
  const chapterResults = useMemo(() => {
    if (selectedPartId) {
      const list = getBcs52ChaptersByPart(selectedPartId);
      if (!normalizedSearch) return list;
      return list.filter(
        (c) =>
          c.titleBn.toLowerCase().includes(normalizedSearch) ||
          c.titleEn.toLowerCase().includes(normalizedSearch)
      );
    }
    if (normalizedSearch) {
      const pool = selectedSubjectId
        ? BCS52_CHAPTERS.filter((c) => c.subjectId === selectedSubjectId)
        : BCS52_CHAPTERS;
      return pool.filter(
        (c) =>
          c.titleBn.toLowerCase().includes(normalizedSearch) ||
          c.titleEn.toLowerCase().includes(normalizedSearch)
      );
    }
    return [];
  }, [selectedPartId, selectedSubjectId, normalizedSearch]);

  // Level 4: Active Chapter Viewer
  if (selectedChapter) {
    const questions = getBcs52QuestionsByChapter(selectedChapter.id);
    const parentLabel = activePart ? activePart.titleBn : activeSubject?.titleBn;
    return (
      <Bcs52ChapterViewer
        title={selectedChapter.titleBn}
        subtitle={`${parentLabel ?? 'BCS 52'} · ${selectedChapter.editionSpan}`}
        questions={questions}
        onBack={() => {
          setSelectedChapter(null);
          refreshProgress();
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
        onProgressChange={refreshProgress}
      />
    );
  }

  // Breadcrumb segments
  const breadcrumbs: BreadcrumbSegment[] = [];
  if (!lockedPartId && !lockedSubjectId) {
    breadcrumbs.push({
      label: rootLabel ?? 'BCS 52 প্রশ্নব্যাংক',
      onClick: selectedSubjectId
        ? () => {
            setSelectedSubjectId(null);
            setSelectedPartId(null);
            setSearch('');
          }
        : undefined,
    });
  }
  if (activeSubject && !lockedPartId) {
    breadcrumbs.push({
      label: lockedSubjectId && rootLabel ? rootLabel : activeSubject.titleBn,
      onClick:
        selectedPartId && activeSubject.parts.length > 1
          ? () => {
              setSelectedPartId(null);
              setSearch('');
            }
          : undefined,
    });
  }
  if (activePart && (lockedPartId || (activeSubject && activeSubject.parts.length > 1))) {
    breadcrumbs.push({
      label: lockedPartId && rootLabel ? rootLabel : activePart.titleBn,
    });
  }

  const showSearchInput = !selectedSubjectId || Boolean(selectedPartId) || Boolean(activeSubject && activeSubject.parts.length > 1);

  const innerContent = (
    <div className="mx-auto max-w-5xl">
      <ExplorerBreadcrumb segments={breadcrumbs} onBack={handleBack} />

      {showSearchInput && (
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              selectedPartId
                ? 'এই অংশের অধ্যায় খুঁজুন...'
                : 'যেকোনো বিষয় বা অধ্যায় খুঁজুন (যেমন: সংবিধান, Shakespeare, সমাস)...'
            }
            className="w-full rounded-xl border border-slate-200/90 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0099FF] focus:outline-none dark:border-[#262a34] dark:bg-[#1b1e24] dark:text-slate-100"
          />
        </div>
      )}

      {/* Search Results across Chapters (when not yet inside a specific part) */}
      {!selectedPartId && normalizedSearch ? (
        chapterResults.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500 dark:border-[#2f3542] dark:bg-[#1b1e24] dark:text-slate-400">
            “{search}” এর সাথে মিলে এমন কোনো অধ্যায় পাওয়া যায়নি।
          </div>
        ) : (
          <ExplorerList>
            {chapterResults.map((chapter, idx) => {
              const qs = getBcs52QuestionsByChapter(chapter.id);
              const stats = summarizeBcs52Questions(qs, progress);
              const subj = getBcs52Subject(chapter.subjectId);
              return (
                <ExplorerRow
                  key={chapter.id}
                  index={idx + 1}
                  kind="file"
                  icon={<FileText className="h-4 w-4" />}
                  title={chapter.titleBn}
                  subtitle={`${subj?.titleBn ?? ''} · ${chapter.titleEn} · ${chapter.editionSpan}`}
                  rightLabel={`${stats.total} Qs`}
                  progressPercent={stats.percent}
                  onClick={() => setSelectedChapter(chapter)}
                />
              );
            })}
          </ExplorerList>
        )
      ) : selectedPartId ? (
        /* Level 3: Chapters inside active Part */
        chapterResults.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500 dark:border-[#2f3542] dark:bg-[#1b1e24] dark:text-slate-400">
            কোনো অধ্যায় পাওয়া যায়নি।
          </div>
        ) : (
          <ExplorerList>
            {chapterResults.map((chapter, idx) => {
              const qs = getBcs52QuestionsByChapter(chapter.id);
              const stats = summarizeBcs52Questions(qs, progress);
              return (
                <ExplorerRow
                  key={chapter.id}
                  index={idx + 1}
                  kind="file"
                  icon={<FileText className="h-4 w-4" />}
                  title={chapter.titleBn}
                  subtitle={`${chapter.titleEn} · ${chapter.editionSpan}${stats.cancelled > 0 ? ` · ${stats.cancelled} বাতিল` : ''}`}
                  rightLabel={`${stats.total} Qs`}
                  progressPercent={stats.percent}
                  onClick={() => setSelectedChapter(chapter)}
                />
              );
            })}
          </ExplorerList>
        )
      ) : activeSubject ? (
        /* Level 2: Parts inside active Subject */
        <ExplorerList>
          {activeSubject.parts.map((part, idx) => {
            const chapters = getBcs52ChaptersByPart(part.id);
            const qs = getBcs52QuestionsByPart(part.id);
            const stats = summarizeBcs52Questions(qs, progress);
            return (
              <ExplorerRow
                key={part.id}
                index={idx + 1}
                kind="folder"
                icon={<Folder className="h-4 w-4" />}
                title={part.titleBn}
                subtitle={`${part.titleEn} · ${chapters.length} chapters`}
                rightLabel={`${stats.total} Qs`}
                progressPercent={stats.percent}
                onClick={() => {
                  setSelectedPartId(part.id);
                  setSearch('');
                }}
              />
            );
          })}
        </ExplorerList>
      ) : (
        /* Level 1: All 6 Subjects */
        <ExplorerList>
          {BCS52_SUBJECTS.map((subj, idx) => {
            const chaptersCount = BCS52_CHAPTERS.filter((c) => c.subjectId === subj.id).length;
            const qs = getBcs52QuestionsBySubject(subj.id);
            const stats = summarizeBcs52Questions(qs, progress);
            return (
              <ExplorerRow
                key={subj.id}
                index={idx + 1}
                kind="folder"
                icon={getSubjectIcon(subj.id)}
                title={subj.titleBn}
                subtitle={`${subj.titleEn} · ${chaptersCount} chapters · ${subj.marks} marks`}
                rightLabel={`${stats.total} Qs`}
                progressPercent={stats.percent}
                highlight={subj.id === 'bangladesh' || subj.id === 'international'}
                onClick={() => handleOpenSubject(subj.id)}
              />
            );
          })}
        </ExplorerList>
      )}
    </div>
  );

  if (hideHeader) {
    return innerContent;
  }

  return (
    <div className="min-h-screen bg-[#f5f6fa] text-slate-900 dark:bg-[#111318] dark:text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-[#262a34] dark:bg-[#1b1e24]/95">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-3 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            {onBack && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-[#f5f6fa] text-slate-700 transition-colors hover:bg-slate-200/70 dark:border-[#2f3542] dark:bg-[#262a34] dark:text-slate-200 dark:hover:bg-[#313644]"
                aria-label="Go back"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <div className="min-w-0">
              <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-lg">
                ৫২তম বিসিএস টপিকভিত্তিক প্রশ্নব্যাংক
              </h1>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {BCS52_TOTAL_QUESTIONS} টি প্রশ্ন · ৬টি বিষয় · {BCS52_CHAPTERS.length} টি অধ্যায় · {BCS52_EDITION_RANGE}
              </p>
            </div>
          </div>

          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-[#f5f6fa] text-slate-700 transition-colors hover:bg-slate-200/70 dark:border-[#2f3542] dark:bg-[#262a34] dark:text-slate-200 dark:hover:bg-[#313644]"
              aria-label="Toggle theme"
            >
              {isDarkActive ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          )}
        </div>
      </header>

      <main className="px-3 py-4 sm:px-5 sm:py-6">{innerContent}</main>
    </div>
  );
};
