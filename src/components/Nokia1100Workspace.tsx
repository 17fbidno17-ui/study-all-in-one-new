import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BarChart3,
  Binary,
  BookOpen,
  BookOpenCheck,
  BookText,
  Calculator,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Eye,
  FileText,
  Flashlight,
  Gamepad2,
  Grid2x2,
  Landmark,
  Layers,
  ListOrdered,
  Moon,
  Play,
  Search,
  SlidersHorizontal,
  Sun,
  Users,
} from 'lucide-react';
import { BANGLA_BOOK_2012_METADATA, BANGLA_BOOK_2012_SANDHI } from '../data/banglaBook2012';
import { getTopicConceptSummary } from '../data/coreConceptGroups';
import { countBcsQuestions } from '../lib/bcsFilter';
import { playSelectSound } from '../lib/uiSound';
import { buildModelTestSchedule, readModelTestStore } from '../data/modelTests';
import { P2A_TOTAL_CONCEPTS, P2A_TOTAL_QUESTIONS } from '../data/p2aSuggestions';
import { PREVIOUS_BCS_TOTAL_QUESTIONS, PreviousBcsExam } from '../data/previousBcsQuestions';
import {
  ALL_QUIZ_MODULES,
  BANK_MATH_MODULES,
  BANGLA_BEKORON_MODULES,
  ENGLISH_GRAMMAR_MODULES,
  MATH_MODULES,
  MATH_P2A_MODULES,
  MENTAL_ABILITY_MODULES,
  QuizId,
  QuizModuleMeta,
  QuizProgressStats,
} from '../data/quizzes';
import { useBackOverlay } from '../lib/backNavigation';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { BanglaBook2012Viewer } from './BanglaBook2012Viewer';
import { BanglaSahittoLectureViewer } from './BanglaSahittoLectureViewer';
import { DeveloperView, ThemeMode, UiMode } from './DeveloperView';
import { GerundLectureViewer } from './GerundLectureViewer';
import { MathLectureViewer } from './MathLectureViewer';
import { McqStudyViewer } from './McqStudyViewer';
import { ModelTestSection } from './ModelTestSection';
import { NativeQuizViewer } from './NativeQuizViewer';
import { NokiaGameId, NokiaGamesSection } from './NokiaGamesSection';
import { NounLectureViewer } from './NounLectureViewer';
import { P2ASuggestionSection } from './P2ASuggestionSection';
import { PreviousBcsSection } from './PreviousBcsSection';
import { ProgressView } from './ProgressView';
import { QuizViewer } from './QuizViewer';
import { RightFormOfVerbLectureViewer } from './RightFormOfVerbLectureViewer';
import { SandhiLectureViewer } from './SandhiLectureViewer';
import { StudioActionTarget, StudioCommandPalette } from './StudioCommandPalette';
import { StudioActiveViewer, StudioFolderPath, StudioSubject } from './StudioWorkspace';
import { TopicCoreRulesViewer } from './TopicCoreRulesViewer';

export type Nokia1100Screen =
  | 'menu'
  | 'english'
  | 'bangla'
  | 'math'
  | 'mental'
  | 'exam'
  | 'prev-bcs'
  | 'p2a'
  | 'games'
  | 'progress'
  | 'developer';

interface Nokia1100WorkspaceProps {
  activeScreen: Nokia1100Screen;
  onChangeScreen: (screen: Nokia1100Screen) => void;
  folderBySubject: Record<StudioSubject, StudioFolderPath>;
  onChangeFolder: (subject: StudioSubject, next: StudioFolderPath) => void;
  activeViewer: StudioActiveViewer;
  onOpenViewer: (viewer: StudioActiveViewer) => void;
  p2aSubjectId: string | null;
  onSelectP2ASubject: (id: string | null) => void;
  selectedModelTestNumber: number | null;
  onSelectModelTestNumber: (testNumber: number | null) => void;
  selectedPreviousBcsExamId: PreviousBcsExam['id'] | null;
  onSelectPreviousBcsExamId: (examId: PreviousBcsExam['id'] | null) => void;
  selectedGame: NokiaGameId | null;
  onSelectGame: (game: NokiaGameId | null) => void;
  statsByQuiz: Record<QuizId, QuizProgressStats>;
  onSyncStats: () => void;
  onJumpToQuiz: (id: QuizId) => void;
  onQuickJump: (target: StudioActionTarget) => void;
  themeMode: ThemeMode;
  onChangeTheme: (mode: ThemeMode) => void;
  uiMode: UiMode;
  onChangeUiMode: (mode: UiMode) => void;
  isDarkActive: boolean;
  totalAnswered: number;
  totalQuestions: number;
}

interface N11ListItem {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  icon: React.ComponentType<{ className?: string }>;
  progressPercent?: number;
  onClick: () => void;
}

function sumProgress(mods: QuizModuleMeta[], statsByQuiz: Record<QuizId, QuizProgressStats>) {
  const total = mods.reduce((s, m) => s + m.totalQuestions, 0);
  const answered = mods.reduce((s, m) => s + statsByQuiz[m.id].answered, 0);
  const correct = mods.reduce((s, m) => s + statsByQuiz[m.id].correct, 0);
  return {
    total,
    answered,
    remaining: Math.max(0, total - answered),
    completion: total > 0 ? Math.round((answered / total) * 100) : 0,
    accuracy: answered > 0 ? Math.round((correct / answered) * 100) : 0,
  };
}

function formatClockParts(now: Date): { hour: string; minute: string; meridiem: string } {
  const h = now.getHours();
  const minute = now.getMinutes().toString().padStart(2, '0');
  const hour = String(h % 12 || 12);
  const meridiem = h >= 12 ? 'PM' : 'AM';
  return { hour, minute, meridiem };
}

/** Authentic 10-block monochrome Nokia 1100 LCD pixel progress gauge */
const LcdBlockMeter: React.FC<{ percent: number; compact?: boolean }> = ({
  percent,
  compact = false,
}) => {
  const filledBlocks = Math.max(0, Math.min(10, Math.round((percent / 100) * 10)));
  return (
    <div
      className={`flex items-center gap-[2px] rounded-[2px] border border-[var(--n11-border-strong)] bg-[var(--n11-surface)] p-[2px] ${
        compact ? 'h-2.5 w-full' : 'h-3.5 w-full max-w-xs'
      }`}
      aria-label={`${percent}% complete`}
    >
      {Array.from({ length: 10 }, (_, idx) => (
        <span
          key={idx}
          className={`h-full flex-1 rounded-[1px] ${
            idx < filledBlocks ? 'bg-[var(--n11-ink)]' : 'bg-transparent'
          }`}
        />
      ))}
    </div>
  );
};

export const Nokia1100Workspace: React.FC<Nokia1100WorkspaceProps> = ({
  activeScreen,
  onChangeScreen,
  folderBySubject,
  onChangeFolder,
  activeViewer,
  onOpenViewer,
  p2aSubjectId,
  onSelectP2ASubject,
  selectedModelTestNumber,
  onSelectModelTestNumber,
  selectedPreviousBcsExamId,
  onSelectPreviousBcsExamId,
  selectedGame,
  onSelectGame,
  statsByQuiz,
  onSyncStats,
  onJumpToQuiz,
  onQuickJump,
  themeMode,
  onChangeTheme,
  uiMode,
  onChangeUiMode,
  isDarkActive,
  totalAnswered,
  totalQuestions,
}) => {
  const isOnline = useOnlineStatus();
  const [paletteOpen, setPaletteOpen] = useState(false);
  useBackOverlay(paletteOpen, () => setPaletteOpen(false));
  const [selectedMenuIdx, setSelectedMenuIdx] = useState<number>(0);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 20_000);
    return () => window.clearInterval(id);
  }, []);

  const overallPercent =
    totalQuestions > 0 ? Math.round((totalAnswered / totalQuestions) * 100) : 0;

  const englishStats = useMemo(
    () => sumProgress(ENGLISH_GRAMMAR_MODULES, statsByQuiz),
    [statsByQuiz]
  );
  const banglaStats = useMemo(
    () => sumProgress(BANGLA_BEKORON_MODULES, statsByQuiz),
    [statsByQuiz]
  );
  const mathStats = useMemo(
    () => sumProgress([...MATH_MODULES, ...MATH_P2A_MODULES, ...BANK_MATH_MODULES], statsByQuiz),
    [statsByQuiz]
  );
  const mentalStats = useMemo(
    () => sumProgress(MENTAL_ABILITY_MODULES, statsByQuiz),
    [statsByQuiz]
  );

  const modelTestSummary = useMemo(() => {
    const store = readModelTestStore();
    const sched = buildModelTestSchedule(store);
    return {
      totalTests: sched.entries.length,
      completed: sched.completedCount,
      unansweredPool: sched.unallocatedPoolCount,
    };
  }, [activeScreen, selectedModelTestNumber, totalAnswered]);

  const handleScreenTap = (next: Nokia1100Screen) => {
    onSyncStats();
    if (next === 'exam' && activeScreen === 'exam') {
      onSelectModelTestNumber(null);
    } else if (next === 'prev-bcs' && activeScreen === 'prev-bcs') {
      onSelectPreviousBcsExamId(null);
    } else if (next === 'p2a' && activeScreen === 'p2a') {
      onSelectP2ASubject(null);
    } else if (next === 'games' && activeScreen === 'games') {
      onSelectGame(null);
    } else if (
      next === activeScreen &&
      (next === 'english' || next === 'bangla' || next === 'math' || next === 'mental')
    ) {
      onChangeFolder(next, { part: null, topic: null });
    }
    onChangeScreen(next);
  };

  const menuItems = useMemo(
    () => [
      {
        key: '1',
        id: 'english',
        label: 'English',
        sub: `${englishStats.completion}% · ${englishStats.total} Qs`,
        detail: 'Grammar, Preposition, Sentence, Gerund & Noun modules',
        percent: englishStats.completion,
        icon: BookOpenCheck,
        onClick: () => handleScreenTap('english'),
      },
      {
        key: '2',
        id: 'bangla',
        label: 'Bangla',
        sub: `${banglaStats.completion}% · ${banglaStats.total} Qs`,
        detail: 'সন্ধি, ব্যাকরণ লেকচার ও ২০১২ বোর্ড বই',
        percent: banglaStats.completion,
        icon: BookOpen,
        onClick: () => handleScreenTap('bangla'),
      },
      {
        key: '3',
        id: 'math',
        label: 'Math',
        sub: `${mathStats.completion}% · ${mathStats.total} Qs`,
        detail: 'সূচক, লগারিদম, সরল সমীকরণ ও Bank Math',
        percent: mathStats.completion,
        icon: Calculator,
        onClick: () => handleScreenTap('math'),
      },
      {
        key: '4',
        id: 'mental',
        label: 'Mental IQ',
        sub: `${mentalStats.completion}% · ${mentalStats.total} Qs`,
        detail: 'Coding-Decoding ও Blood Relation reasoning',
        percent: mentalStats.completion,
        icon: Binary,
        onClick: () => handleScreenTap('mental'),
      },
      {
        key: '5',
        id: 'exam',
        label: 'Model Test',
        sub: `${modelTestSummary.completed}/${modelTestSummary.totalTests} tests`,
        detail: 'Timed BCS model examinations & archive',
        percent:
          modelTestSummary.totalTests > 0
            ? Math.round((modelTestSummary.completed / modelTestSummary.totalTests) * 100)
            : 0,
        icon: ClipboardCheck,
        onClick: () => handleScreenTap('exam'),
      },
      {
        key: '6',
        id: 'p2a',
        label: 'P2A Notes',
        sub: `${P2A_TOTAL_QUESTIONS} Qs · ${P2A_TOTAL_CONCEPTS} rules`,
        detail: 'High-yield P2A study sheets & condensed concepts',
        percent: undefined,
        icon: ListOrdered,
        onClick: () => handleScreenTap('p2a'),
      },
      {
        key: '7',
        id: 'book-2012',
        label: '2012 Book',
        sub: BANGLA_BOOK_2012_SANDHI.pageRange,
        detail: `${BANGLA_BOOK_2012_METADATA.partTitle} · Class 9-10 archive`,
        percent: undefined,
        icon: BookText,
        onClick: () => {
          onSyncStats();
          onOpenViewer({ kind: 'book-2012' });
        },
      },
      {
        key: '8',
        id: 'progress',
        label: 'Progress',
        sub: `${overallPercent}% overall`,
        detail: `${totalAnswered}/${totalQuestions} answered across all subjects`,
        percent: overallPercent,
        icon: BarChart3,
        onClick: () => handleScreenTap('progress'),
      },
      {
        key: '9',
        id: 'developer',
        label: 'Settings',
        sub: 'Sound, sync & themes',
        detail: 'Theme layout switcher, sound controls & device sync',
        percent: undefined,
        icon: SlidersHorizontal,
        onClick: () => handleScreenTap('developer'),
      },
      {
        key: '0',
        id: 'prev-bcs',
        label: 'Previous BCS',
        sub: `${PREVIOUS_BCS_TOTAL_QUESTIONS} Qs · 48th–51st`,
        detail: 'Official BCS Preliminary papers & chapterwise PDFs',
        percent: undefined,
        icon: Landmark,
        onClick: () => handleScreenTap('prev-bcs'),
      },
      {
        key: '*',
        id: 'games',
        label: 'Games',
        sub: '8 Classic Nokia Games',
        detail: 'Snake II, Space Impact, Wall Breaker, Bounce & 4 more',
        percent: undefined,
        icon: Gamepad2,
        onClick: () => handleScreenTap('games'),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      banglaStats.completion,
      banglaStats.total,
      englishStats.completion,
      englishStats.total,
      mathStats.completion,
      mathStats.total,
      mentalStats.completion,
      mentalStats.total,
      modelTestSummary.completed,
      modelTestSummary.totalTests,
      overallPercent,
      totalAnswered,
      totalQuestions,
    ]
  );

  // Keypad 1-9/0 + Left/Right/Up/Down/Enter D-Pad navigation + Cmd/Ctrl+K search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      if (activeScreen === 'menu' && !paletteOpen && !activeViewer) {
        if (e.key === '0' || e.key === '*') {
          const prevIdx = menuItems.findIndex((i) => i.key === e.key);
          if (prevIdx >= 0) {
            e.preventDefault();
            setSelectedMenuIdx(prevIdx);
            menuItems[prevIdx].onClick();
            return;
          }
        }
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < 9 && idx < menuItems.length) {
          e.preventDefault();
          setSelectedMenuIdx(idx);
          menuItems[idx].onClick();
          return;
        }
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedMenuIdx((prev) => (prev + 1) % menuItems.length);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedMenuIdx((prev) => (prev - 1 + menuItems.length) % menuItems.length);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          playSelectSound('nokia1100');
          const focused = menuItems[selectedMenuIdx];
          if (focused) focused.onClick();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeScreen, activeViewer, menuItems, paletteOpen, selectedMenuIdx]);

  const subjectContent = useMemo<{
    heading: string;
    subtitle: string;
    breadcrumbs: Array<{ label: string; onClick?: () => void }>;
    onBack: () => void;
    items: N11ListItem[];
    topicBanner?: { mod: QuizModuleMeta; stats: QuizProgressStats };
    emptyState?: { title: string; body: string };
  } | null>(() => {
    if (
      activeScreen !== 'english' &&
      activeScreen !== 'bangla' &&
      activeScreen !== 'math' &&
      activeScreen !== 'mental'
    ) {
      return null;
    }

    const folderPath = folderBySubject[activeScreen];

    const buildTopicActions = (mod: QuizModuleMeta, includeBook2012 = false): N11ListItem[] => {
      const s = statsByQuiz[mod.id];
      const coreLabel =
        mod.subject === 'math'
          ? 'Core Formulas'
          : mod.subject === 'mental-ability'
            ? 'Core Patterns'
            : mod.subject === 'bangla'
              ? 'মূল সূত্র'
              : 'Core Rules';
      const coreSummary = getTopicConceptSummary(mod.id);
      const list: N11ListItem[] = [
        {
          id: `${mod.id}-quiz`,
          title: s.hasActiveBatch ? 'Resume Quiz' : 'Start Quiz',
          subtitle: s.hasActiveBatch
            ? `Active batch ${s.activeBatchPos}/${s.activeBatchTotal} · ${s.remaining} left`
            : `${s.answered}/${mod.totalQuestions} answered · ${s.accuracy}% accuracy`,
          meta: `${s.completion}%`,
          icon: Play,
          progressPercent: s.completion,
          onClick: () => {
            onSyncStats();
            onOpenViewer({ kind: 'quiz', quizId: mod.id });
          },
        },
        {
          id: `${mod.id}-study`,
          title: 'Study Mode',
          subtitle: 'Browse all MCQs with answers & explanations',
          meta: `${mod.totalQuestions} Qs`,
          icon: Eye,
          onClick: () => {
            onSyncStats();
            onOpenViewer({ kind: 'study', quizId: mod.id });
          },
        },
        {
          id: `${mod.id}-core`,
          title: coreLabel,
          subtitle: `${coreSummary.totalConcepts} high-yield rules & definitions`,
          meta: 'Rules',
          icon: Layers,
          onClick: () => {
            onSyncStats();
            onOpenViewer({ kind: 'core', quizId: mod.id });
          },
        },
        {
          id: `${mod.id}-bcs`,
          title: 'BCS Questions',
          subtitle: 'Genuine BCS Preliminary & Written only',
          meta: `${countBcsQuestions(mod.id)} Qs`,
          icon: Award,
          onClick: () => {
            onSyncStats();
            onOpenViewer({ kind: 'bcs', quizId: mod.id });
          },
        },
      ];

      if (
        mod.id === 'gerund-participle' ||
        mod.id === 'noun-determiner-article-number' ||
        mod.id === 'right-form-of-verb' ||
        mod.id === 'sandhi' ||
        mod.id === 'math-exponent' ||
        mod.id === 'bank-math-exponent' ||
        mod.id === 'math-logarithm' ||
        mod.id === 'math-simple-equation' ||
        mod.id === 'math-percentage' ||
        mod.id === 'math-percentage-p2a' ||
        mod.id === 'math-exponent-p2a' ||
        mod.id === 'math-logarithm-p2a' ||
        mod.id === 'math-simple-equation-p2a'
      ) {
        const lectureQuizId = mod.id;
        list.unshift({
          id: `${mod.id}-lecture`,
          title: 'Lecture Sheet',
          subtitle:
            mod.id === 'gerund-participle'
              ? 'Gerund vs Participle structured guide'
              : mod.id === 'noun-determiner-article-number'
                ? 'Noun, Determiner, Article & Number guide'
                : mod.id === 'right-form-of-verb'
                  ? 'Tense sequence, conditionals, causatives & modals'
                  : mod.id === 'sandhi'
                  ? 'স্বর, ব্যঞ্জন ও বিসর্গ সন্ধি'
                  : mod.id === 'math-logarithm'
                    ? 'লগারিদমের সূত্র ও সমাধান'
                    : mod.id === 'math-simple-equation'
                      ? 'সরল সমীকরণ ও লিখিত সমাধান'
                      : mod.id === 'math-percentage'
                        ? 'শতকরার সব সূত্র ও ভেনচিত্র সমাধান'
                        : mod.id === 'math-percentage-p2a'
                          ? 'P2A শতকরা সূত্র ও ভেনচিত্র সমাধান'
                          : mod.id === 'math-exponent-p2a'
                            ? 'P2A mr-25 সূচকীয় সমীকরণ ও বিসিএস সমাধান'
                            : mod.id === 'math-logarithm-p2a'
                              ? 'P2A mr-26, mr-27 লগারিদম ও বিসিএস সমাধান'
                              : mod.id === 'math-simple-equation-p2a'
                                ? 'P2A mr-28–30 সরল সমীকরণ ও বিসিএস সমাধান'
                                : mod.id === 'bank-math-exponent'
                                  ? 'Index laws, k-method & BIBM patterns'
                                  : 'সূচকের নিয়মাবলি ও কৌশল',
          meta: 'Guide',
          icon: FileText,
          onClick: () => {
            onSyncStats();
            onOpenViewer({ kind: 'lecture', quizId: lectureQuizId });
          },
        });
      }

      if (includeBook2012) {
        list.push({
          id: 'book-2012',
          title: '2012 Board Book',
          subtitle: `${BANGLA_BOOK_2012_METADATA.partTitle} · ${BANGLA_BOOK_2012_METADATA.classAndYear}`,
          meta: BANGLA_BOOK_2012_SANDHI.pageRange,
          icon: BookText,
          onClick: () => {
            onSyncStats();
            onOpenViewer({ kind: 'book-2012' });
          },
        });
      }

      return list;
    };

    if (activeScreen === 'english') {
      if (!folderPath.part) {
        return {
          heading: 'English',
          subtitle: `Grammar, literature & practice · ${englishStats.total} Qs`,
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            { label: 'English' },
          ],
          onBack: () => onChangeScreen('menu'),
          items: [
            {
              id: 'grammar',
              title: 'Grammar',
              subtitle: 'Preposition, Sentence, Gerund & Noun/Det/Art/Num',
              meta: `${englishStats.completion}%`,
              icon: BookOpenCheck,
              progressPercent: englishStats.completion,
              onClick: () => onChangeFolder('english', { part: 'grammar', topic: null }),
            },
            {
              id: 'literature',
              title: 'Literature',
              subtitle: 'Literary terms & notable works (coming soon)',
              meta: '0 Qs',
              icon: BookText,
              onClick: () => onChangeFolder('english', { part: 'literature', topic: null }),
            },
          ],
        };
      }

      if (folderPath.part === 'literature') {
        return {
          heading: 'Literature',
          subtitle: 'English literature archive',
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            {
              label: 'English',
              onClick: () => onChangeFolder('english', { part: null, topic: null }),
            },
            { label: 'Literature' },
          ],
          onBack: () => onChangeFolder('english', { part: null, topic: null }),
          items: [],
          emptyState: {
            title: 'Folder is empty',
            body: 'English literature modules will appear here as soon as they are added.',
          },
        };
      }

      if (!folderPath.topic) {
        return {
          heading: 'English Grammar',
          subtitle: `${ENGLISH_GRAMMAR_MODULES.length} chapters · ${englishStats.total} Qs`,
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            {
              label: 'English',
              onClick: () => onChangeFolder('english', { part: null, topic: null }),
            },
            { label: 'Grammar' },
          ],
          onBack: () => onChangeFolder('english', { part: null, topic: null }),
          items: ENGLISH_GRAMMAR_MODULES.map((mod) => {
            const s = statsByQuiz[mod.id];
            return {
              id: mod.id,
              title: mod.title,
              subtitle: `${mod.source} · ${s.answered}/${mod.totalQuestions} done`,
              meta: `${s.completion}%`,
              icon:
                mod.id === 'gerund-participle' ||
                mod.id === 'noun-determiner-article-number' ||
                mod.id === 'right-form-of-verb'
                  ? FileText
                  : CheckSquare,
              progressPercent: s.completion,
              onClick: () => onChangeFolder('english', { part: 'grammar', topic: mod.id }),
            };
          }),
        };
      }

      const mod = ENGLISH_GRAMMAR_MODULES.find((m) => m.id === folderPath.topic);
      if (mod) {
        return {
          heading: mod.shortTitle,
          subtitle: `${mod.title} · ${mod.source}`,
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            {
              label: 'English',
              onClick: () => onChangeFolder('english', { part: null, topic: null }),
            },
            {
              label: 'Grammar',
              onClick: () => onChangeFolder('english', { part: 'grammar', topic: null }),
            },
            { label: mod.shortTitle },
          ],
          onBack: () => onChangeFolder('english', { part: 'grammar', topic: null }),
          topicBanner: { mod, stats: statsByQuiz[mod.id] },
          items: buildTopicActions(mod),
        };
      }
    }

    if (activeScreen === 'bangla') {
      if (!folderPath.part) {
        return {
          heading: 'Bangla',
          subtitle: `বাংলা ব্যাকরণ ও সাহিত্য · ${banglaStats.total} Qs`,
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            { label: 'Bangla' },
          ],
          onBack: () => onChangeScreen('menu'),
          items: [
            {
              id: 'bekoron',
              title: 'ব্যাকরণ (Bekoron)',
              subtitle: 'সন্ধি, লেকচার ও ২০১২ বোর্ড বই',
              meta: `${banglaStats.completion}%`,
              icon: BookOpen,
              progressPercent: banglaStats.completion,
              onClick: () => onChangeFolder('bangla', { part: 'bekoron', topic: null }),
            },
            {
              id: 'sahitto',
              title: 'সাহিত্য (Sahitto)',
              subtitle: 'P2A বাংলা সাহিত্য শর্টকাট টেকনিক',
              meta: '1 Lecture',
              icon: BookText,
              onClick: () => onChangeFolder('bangla', { part: 'sahitto', topic: null }),
            },
          ],
        };
      }

      if (folderPath.part === 'sahitto') {
        return {
          heading: 'সাহিত্য',
          subtitle: 'P2A বাংলা সাহিত্য · শর্টকাট টেকনিক',
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            {
              label: 'Bangla',
              onClick: () => onChangeFolder('bangla', { part: null, topic: null }),
            },
            { label: 'সাহিত্য' },
          ],
          onBack: () => onChangeFolder('bangla', { part: null, topic: null }),
          items: [
            {
              id: 'sahitto-shortcut',
              title: 'শর্টকাট টেকনিক · P2A বাংলা সাহিত্য',
              subtitle: 'রবীন্দ্রনাথ, নজরুল, শরৎ, দীনবন্ধু, মীর মশাররফ, জসীম, উৎসর্গ, জন্মস্থান ও সম-নাম',
              meta: 'Lecture',
              icon: BookText,
              onClick: () => onOpenViewer({ kind: 'sahitto-shortcut' }),
            },
          ],
        };
      }

      if (!folderPath.topic) {
        return {
          heading: 'ব্যাকরণ',
          subtitle: `সন্ধি ও বোর্ড বই · ${banglaStats.total} Qs`,
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            {
              label: 'Bangla',
              onClick: () => onChangeFolder('bangla', { part: null, topic: null }),
            },
            { label: 'ব্যাকরণ' },
          ],
          onBack: () => onChangeFolder('bangla', { part: null, topic: null }),
          items: BANGLA_BEKORON_MODULES.map((mod) => {
            const s = statsByQuiz[mod.id];
            return {
              id: mod.id,
              title: mod.title,
              subtitle: `${mod.source} · ${s.answered}/${mod.totalQuestions} done`,
              meta: `${s.completion}%`,
              icon: BookOpen,
              progressPercent: s.completion,
              onClick: () => onChangeFolder('bangla', { part: 'bekoron', topic: mod.id }),
            };
          }),
        };
      }

      const mod = BANGLA_BEKORON_MODULES.find((m) => m.id === folderPath.topic);
      if (mod) {
        return {
          heading: mod.shortTitle,
          subtitle: `${mod.title} · ${mod.source}`,
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            {
              label: 'Bangla',
              onClick: () => onChangeFolder('bangla', { part: null, topic: null }),
            },
            {
              label: 'ব্যাকরণ',
              onClick: () => onChangeFolder('bangla', { part: 'bekoron', topic: null }),
            },
            { label: mod.shortTitle },
          ],
          onBack: () => onChangeFolder('bangla', { part: 'bekoron', topic: null }),
          topicBanner: { mod, stats: statsByQuiz[mod.id] },
          items: buildTopicActions(mod, mod.id === 'sandhi'),
        };
      }
    }

    if (activeScreen === 'math') {
      const usualStats = sumProgress(MATH_MODULES, statsByQuiz);
      const p2aMathStats = sumProgress(MATH_P2A_MODULES, statsByQuiz);
      const generalStats = sumProgress([...MATH_MODULES, ...MATH_P2A_MODULES], statsByQuiz);
      const bankStats = sumProgress(BANK_MATH_MODULES, statsByQuiz);

      if (!folderPath.part) {
        return {
          heading: 'Math',
          subtitle: `সাধারণ গণিত ও Bank Math · ${mathStats.total} Qs`,
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            { label: 'Math' },
          ],
          onBack: () => onChangeScreen('menu'),
          items: [
            {
              id: 'math',
              title: 'Math (সাধারণ গণিত)',
              subtitle: `নিয়মিত অধ্যায় (${usualStats.total} Qs) ও P2A টপিকভিত্তিক (${p2aMathStats.total} Qs)`,
              meta: `${generalStats.completion}%`,
              icon: Calculator,
              progressPercent: generalStats.completion,
              onClick: () => onChangeFolder('math', { part: 'math', topic: null }),
            },
            {
              id: 'bank-math',
              title: 'Bank Math',
              subtitle: 'Bank job previous exam exponent MCQs',
              meta: `${bankStats.completion}%`,
              icon: Landmark,
              progressPercent: bankStats.completion,
              onClick: () => onChangeFolder('math', { part: 'bank-math', topic: null }),
            },
          ],
        };
      }

      if (folderPath.part === 'math') {
        return {
          heading: 'সাধারণ গণিত',
          subtitle: '২টি অংশ: নিয়মিত অধ্যায়সমূহ ও P2A টপিকভিত্তিক গণিত',
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            {
              label: 'Math',
              onClick: () => onChangeFolder('math', { part: null, topic: null }),
            },
            { label: 'সাধারণ গণিত' },
          ],
          onBack: () => onChangeFolder('math', { part: null, topic: null }),
          items: [
            {
              id: 'math-usual',
              title: 'Regular Chapters (নিয়মিত অধ্যায়)',
              subtitle: `সূচক, লগারিদম ও সরল সমীকরণ · ${usualStats.total} Qs`,
              meta: `${usualStats.completion}%`,
              icon: Calculator,
              progressPercent: usualStats.completion,
              onClick: () => onChangeFolder('math', { part: 'math-usual', topic: null }),
            },
            {
              id: 'math-p2a',
              title: 'P2A Topic-Wise (P2A টপিকভিত্তিক)',
              subtitle: `শতকরা (P2A সিলেবাসভুক্ত অঙ্ক) · ${p2aMathStats.total} Qs`,
              meta: `${p2aMathStats.completion}%`,
              icon: Calculator,
              progressPercent: p2aMathStats.completion,
              onClick: () => onChangeFolder('math', { part: 'math-p2a', topic: null }),
            },
          ],
        };
      }

      const isGeneralSub = folderPath.part === 'math-usual' || folderPath.part === 'math-p2a';
      const pool =
        folderPath.part === 'math-p2a'
          ? MATH_P2A_MODULES
          : folderPath.part === 'math-usual'
            ? MATH_MODULES
            : BANK_MATH_MODULES;
      const partHeading =
        folderPath.part === 'math-p2a'
          ? 'P2A টপিকভিত্তিক'
          : folderPath.part === 'math-usual'
            ? 'নিয়মিত অধ্যায়'
            : 'Bank Math';

      if (!folderPath.topic) {
        return {
          heading: partHeading,
          subtitle: `${pool.length} ${pool.length === 1 ? 'chapter' : 'chapters'} · ${pool.reduce((s, m) => s + m.totalQuestions, 0)} Qs`,
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            {
              label: 'Math',
              onClick: () => onChangeFolder('math', { part: null, topic: null }),
            },
            ...(isGeneralSub
              ? [
                  {
                    label: 'সাধারণ গণিত',
                    onClick: () => onChangeFolder('math', { part: 'math', topic: null }),
                  },
                ]
              : []),
            { label: partHeading },
          ],
          onBack: () => onChangeFolder('math', { part: isGeneralSub ? 'math' : null, topic: null }),
          items: pool.map((mod) => {
            const s = statsByQuiz[mod.id];
            return {
              id: mod.id,
              title: mod.title,
              subtitle: `${mod.source} · ${s.answered}/${mod.totalQuestions} done`,
              meta: `${s.completion}%`,
              icon: folderPath.part === 'bank-math' ? Landmark : Calculator,
              progressPercent: s.completion,
              onClick: () => onChangeFolder('math', { part: folderPath.part, topic: mod.id }),
            };
          }),
        };
      }

      const mod = pool.find((m) => m.id === folderPath.topic);
      if (mod) {
        return {
          heading: mod.shortTitle,
          subtitle: `${mod.title} · ${mod.source}`,
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            {
              label: 'Math',
              onClick: () => onChangeFolder('math', { part: null, topic: null }),
            },
            ...(isGeneralSub
              ? [
                  {
                    label: 'সাধারণ গণিত',
                    onClick: () => onChangeFolder('math', { part: 'math', topic: null }),
                  },
                ]
              : []),
            {
              label: partHeading,
              onClick: () => onChangeFolder('math', { part: folderPath.part, topic: null }),
            },
            { label: mod.shortTitle },
          ],
          onBack: () => onChangeFolder('math', { part: folderPath.part, topic: null }),
          topicBanner: { mod, stats: statsByQuiz[mod.id] },
          items: buildTopicActions(mod),
        };
      }
    }

    if (activeScreen === 'mental') {
      if (!folderPath.topic) {
        return {
          heading: 'Mental Ability',
          subtitle: `Reasoning & pattern recognition · ${mentalStats.total} Qs`,
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            { label: 'Mental IQ' },
          ],
          onBack: () => onChangeScreen('menu'),
          items: MENTAL_ABILITY_MODULES.map((mod) => {
            const s = statsByQuiz[mod.id];
            return {
              id: mod.id,
              title: mod.title,
              subtitle: `${mod.source} · ${s.answered}/${mod.totalQuestions} done`,
              meta: `${s.completion}%`,
              icon: mod.id === 'mental-coding' ? Binary : Users,
              progressPercent: s.completion,
              onClick: () => onChangeFolder('mental', { part: mod.id, topic: mod.id }),
            };
          }),
        };
      }

      const mod = MENTAL_ABILITY_MODULES.find((m) => m.id === folderPath.topic);
      if (mod) {
        return {
          heading: mod.shortTitle,
          subtitle: `${mod.title} · ${mod.source}`,
          breadcrumbs: [
            { label: 'Menu', onClick: () => onChangeScreen('menu') },
            {
              label: 'Mental IQ',
              onClick: () => onChangeFolder('mental', { part: null, topic: null }),
            },
            { label: mod.shortTitle },
          ],
          onBack: () => onChangeFolder('mental', { part: null, topic: null }),
          topicBanner: { mod, stats: statsByQuiz[mod.id] },
          items: buildTopicActions(mod),
        };
      }
    }

    return null;
  }, [
    activeScreen,
    banglaStats.completion,
    banglaStats.total,
    englishStats.completion,
    englishStats.total,
    folderBySubject,
    mathStats.total,
    mentalStats.total,
    onChangeFolder,
    onChangeScreen,
    onOpenViewer,
    onSyncStats,
    statsByQuiz,
  ]);

  // Delegate full-screen deep viewers (styled via [data-ui="nokia1100"] in index.css)
  if (activeViewer) {
    if (activeViewer.kind === 'book-2012') {
      return (
        <BanglaBook2012Viewer
          onBack={() => {
            onSyncStats();
            onOpenViewer(null);
          }}
          isDarkActive={isDarkActive}
          onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
        />
      );
    }

    if (activeViewer.kind === 'sahitto-shortcut') {
      return (
        <BanglaSahittoLectureViewer
          onBack={() => onOpenViewer(null)}
          isDarkActive={isDarkActive}
          onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
        />
      );
    }

    const mod = ALL_QUIZ_MODULES.find((m) => m.id === activeViewer.quizId);
    if (!mod) return null;

    if (activeViewer.kind === 'lecture') {
      if (mod.id === 'gerund-participle') {
        return (
          <GerundLectureViewer
            onBack={() => {
              onSyncStats();
              onOpenViewer(null);
            }}
            onOpenStudy={() => {
              onSyncStats();
              onOpenViewer({ kind: 'study', quizId: 'gerund-participle' });
            }}
            onStartQuiz={() => {
              onSyncStats();
              onOpenViewer({ kind: 'quiz', quizId: 'gerund-participle' });
            }}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        );
      }
      if (mod.id === 'noun-determiner-article-number') {
        return (
          <NounLectureViewer
            onBack={() => {
              onSyncStats();
              onOpenViewer(null);
            }}
            onOpenStudy={() => {
              onSyncStats();
              onOpenViewer({ kind: 'study', quizId: 'noun-determiner-article-number' });
            }}
            onStartQuiz={() => {
              onSyncStats();
              onOpenViewer({ kind: 'quiz', quizId: 'noun-determiner-article-number' });
            }}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        );
      }
      if (mod.id === 'right-form-of-verb') {
        return (
          <RightFormOfVerbLectureViewer
            onBack={() => {
              onSyncStats();
              onOpenViewer(null);
            }}
            onOpenStudy={() => {
              onSyncStats();
              onOpenViewer({ kind: 'study', quizId: 'right-form-of-verb' });
            }}
            onStartQuiz={() => {
              onSyncStats();
              onOpenViewer({ kind: 'quiz', quizId: 'right-form-of-verb' });
            }}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        );
      }
      if (mod.id === 'sandhi') {
        return (
          <SandhiLectureViewer
            onBack={() => {
              onSyncStats();
              onOpenViewer(null);
            }}
            onStartQuiz={() => {
              onSyncStats();
              onOpenViewer({ kind: 'quiz', quizId: 'sandhi' });
            }}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        );
      }
      if (
        mod.id === 'math-exponent' ||
        mod.id === 'math-logarithm' ||
        mod.id === 'math-simple-equation' ||
        mod.id === 'math-percentage' ||
        mod.id === 'math-percentage-p2a' ||
        mod.id === 'math-exponent-p2a' ||
        mod.id === 'math-logarithm-p2a' ||
        mod.id === 'math-simple-equation-p2a' ||
        mod.id === 'bank-math-exponent'
      ) {
        return (
          <MathLectureViewer
            variant={
              mod.id === 'math-exponent'
                ? 'math'
                : mod.id === 'math-logarithm'
                  ? 'logarithm'
                  : mod.id === 'math-simple-equation'
                    ? 'simple-equation'
                    : mod.id === 'math-percentage'
                      ? 'percentage'
                      : mod.id === 'math-percentage-p2a'
                        ? 'percentage-p2a'
                        : mod.id === 'math-exponent-p2a'
                          ? 'exponent-p2a'
                          : mod.id === 'math-logarithm-p2a'
                            ? 'logarithm-p2a'
                            : mod.id === 'math-simple-equation-p2a'
                              ? 'simple-equation-p2a'
                              : 'bank-math'
            }
            onBack={() => {
              onSyncStats();
              onOpenViewer(null);
            }}
            onStartQuiz={() => {
              onSyncStats();
              onOpenViewer({ kind: 'quiz', quizId: mod.id });
            }}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        );
      }
    }

    if (activeViewer.kind === 'study') {
      return (
        <McqStudyViewer
          topic={mod.id}
          title={mod.title}
          subtitle={`${mod.source} · ${mod.totalQuestions} Qs → Study Mode`}
          onBack={() => {
            onSyncStats();
            onOpenViewer(null);
          }}
          onStartQuiz={() => {
            onSyncStats();
            onOpenViewer({ kind: 'quiz', quizId: mod.id });
          }}
          isDarkActive={isDarkActive}
          onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
        />
      );
    }

    if (activeViewer.kind === 'bcs') {
      return (
        <McqStudyViewer
          topic={mod.id}
          onlyBcs
          title={mod.title}
          subtitle={`${mod.source} · BCS Questions Only`}
          onBack={() => {
            onSyncStats();
            onOpenViewer(null);
          }}
          onStartQuiz={() => {
            onSyncStats();
            onOpenViewer({ kind: 'bcs-quiz', quizId: mod.id });
          }}
          isDarkActive={isDarkActive}
          onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
        />
      );
    }

    if (activeViewer.kind === 'bcs-quiz') {
      return (
        <NativeQuizViewer
          activeModule={mod}
          topic={mod.id}
          onlyBcs
          onBack={() => {
            onSyncStats();
            onOpenViewer(null);
          }}
          onSyncStats={onSyncStats}
          isDarkActive={isDarkActive}
          onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
        />
      );
    }

    if (activeViewer.kind === 'core') {
      const modeLabel =
        mod.subject === 'math'
          ? 'Core Formulas'
          : mod.subject === 'mental-ability'
            ? 'Core Patterns'
            : mod.subject === 'bangla'
              ? 'মূল সূত্র'
              : 'Core Rules';
      return (
        <TopicCoreRulesViewer
          topic={mod.id}
          title={mod.title}
          subtitle={`${mod.source} · ${mod.totalQuestions} Qs → ${modeLabel}`}
          modeLabel={modeLabel}
          onBack={() => {
            onSyncStats();
            onOpenViewer(null);
          }}
          onStartQuiz={() => {
            onSyncStats();
            onOpenViewer({ kind: 'quiz', quizId: mod.id });
          }}
          onSyncStats={onSyncStats}
          isDarkActive={isDarkActive}
          onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
        />
      );
    }

    if (mod.id === 'preposition' || mod.id === 'sentence' || mod.id === 'sandhi') {
      return (
        <QuizViewer
          activeModule={mod}
          onBack={() => {
            onSyncStats();
            onOpenViewer(null);
          }}
          onSyncStats={onSyncStats}
          isDarkActive={isDarkActive}
          onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
        />
      );
    }

    return (
      <NativeQuizViewer
        activeModule={mod}
        topic={mod.id}
        onBack={() => {
          onSyncStats();
          onOpenViewer(null);
        }}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
      />
    );
  }

  const isInsideDeep =
    (activeScreen === 'p2a' && p2aSubjectId !== null) ||
    (activeScreen === 'exam' && selectedModelTestNumber !== null) ||
    (activeScreen === 'prev-bcs' && selectedPreviousBcsExamId !== null) ||
    (activeScreen === 'games' && selectedGame !== null);

  const handleSoftkeyBack = () => {
    onSyncStats();
    if (subjectContent?.onBack) {
      subjectContent.onBack();
    } else if (activeScreen !== 'menu') {
      onChangeScreen('menu');
    } else {
      onChangeTheme(isDarkActive ? 'light' : 'dark');
    }
  };

  const currentTitle =
    activeScreen === 'menu'
      ? 'Menu'
      : activeScreen === 'exam'
        ? 'Model Tests'
        : activeScreen === 'prev-bcs'
          ? 'Previous BCS'
          : activeScreen === 'p2a'
            ? 'P2A Notes'
            : activeScreen === 'games'
              ? 'Games'
              : activeScreen === 'progress'
                ? 'Progress'
                : activeScreen === 'developer'
                  ? 'Settings'
                  : subjectContent?.heading || 'Study';

  const batterySegments = Math.max(1, Math.min(4, Math.ceil((overallPercent || 1) / 25)));
  const clock = formatClockParts(now);
  const subjectFolder =
    activeScreen === 'english' ||
    activeScreen === 'bangla' ||
    activeScreen === 'math' ||
    activeScreen === 'mental'
      ? `${folderBySubject[activeScreen].part ?? ''}:${folderBySubject[activeScreen].topic ?? ''}`
      : '';
  const screenAnimKey = `${activeScreen}:${subjectFolder}:${p2aSubjectId ?? ''}:${selectedModelTestNumber ?? ''}:${selectedGame ?? ''}`;
  const focusedItem = menuItems[selectedMenuIdx] ?? menuItems[0];
  const FocusedIcon = focusedItem.icon;

  return (
    <div className="n11-lcd-shell flex min-h-dvh w-full flex-col bg-[var(--n11-bg)] text-[var(--n11-ink)] pt-safe px-safe">
      {/* 2003 Nokia 1100 Monochrome Green/Black LCD Top Bar */}
      {!isInsideDeep && (
        <header className="sticky top-0 z-30 border-b-2 border-[var(--n11-border-strong)] bg-[var(--n11-lcd)]">
          <div className="mx-auto max-w-6xl">
            {/* Monochrome Signal Tower · NOKIA 1100 · Clock · Battery Tower */}
            <div className="flex items-center justify-between gap-2 border-b border-[var(--n11-border)] bg-[var(--n11-surface)] px-3 py-1 text-[11px] font-bold text-[var(--n11-ink)] sm:px-5">
              <div className="flex items-center gap-2 font-mono">
                {/* Iconic Nokia Vertical Antenna + Stepped Signal Bars */}
                <svg
                  width="20"
                  height="12"
                  viewBox="0 0 20 12"
                  aria-hidden="true"
                  className="text-[var(--n11-ink)]"
                >
                  <rect x="0" y="0" width="2" height="12" fill="currentColor" />
                  <rect x="0" y="0" width="4" height="2" fill="currentColor" />
                  <rect x="4" y="8" width="2.5" height="4" fill="currentColor" />
                  <rect x="8" y="6" width="2.5" height="6" fill="currentColor" />
                  <rect x="12" y="3" width="2.5" height="9" fill="currentColor" />
                  <rect
                    x="16"
                    y="0"
                    width="2.5"
                    height="12"
                    fill="currentColor"
                    opacity={isOnline ? 1 : 0.28}
                  />
                </svg>
                <span className="tracking-wider">
                  {isOnline ? 'NOKIA 1100' : 'OFFLINE'}
                </span>
              </div>

              <span className="hidden items-center gap-1.5 font-mono text-[11px] font-bold sm:inline-flex">
                <img
                  src="/logo.png"
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="h-3.5 w-3.5 shrink-0 rounded-[2px] object-cover grayscale contrast-150"
                />
                <span>Study</span>
              </span>

              <div className="flex items-center gap-2.5 font-mono tabular-nums">
                <span>
                  {clock.hour}:{clock.minute} {clock.meridiem}
                </span>
                {/* Classic Stepped Nokia Battery Meter */}
                <div
                  className="flex items-center gap-0.5"
                  title={`Study progress: ${overallPercent}%`}
                >
                  <div className="flex h-3 w-6 items-center gap-[1.5px] rounded-[1px] border border-[var(--n11-ink)] p-[1.5px]">
                    {[1, 2, 3, 4].map((seg) => (
                      <span
                        key={seg}
                        className={`h-full flex-1 ${
                          seg <= batterySegments ? 'bg-[var(--n11-ink)]' : 'bg-transparent'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="h-1.5 w-[2px] bg-[var(--n11-ink)]" />
                </div>
              </div>
            </div>

            {/* Signature Inverted Monochrome Title Strip */}
            <div className="n11-header-bar flex items-center justify-between gap-3 px-3 py-2 sm:px-5">
              <div className="flex min-w-0 items-center gap-2">
                {activeScreen !== 'menu' && (
                  <button
                    type="button"
                    onClick={handleSoftkeyBack}
                    aria-label="Back"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-[var(--n11-header-border)] text-[var(--n11-header-ink)] hover:opacity-80 active:scale-95"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <h1
                  key={currentTitle}
                  className="n11-row-enter truncate font-mono text-sm font-bold tracking-tight sm:text-base"
                >
                  {currentTitle}
                </h1>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {activeScreen === 'menu' && (
                  <span className="hidden font-mono text-xs font-bold tabular-nums opacity-90 sm:inline">
                    {selectedMenuIdx + 1}/{menuItems.length}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
                  aria-label={isDarkActive ? 'Backlight off (Day LCD)' : 'Backlight on (Night LCD)'}
                  title={isDarkActive ? 'Daylight LCD' : 'Night Backlight'}
                  className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[2px] border border-[var(--n11-header-border)] text-[var(--n11-header-ink)] hover:opacity-80 active:scale-95"
                >
                  <Flashlight className="h-4 w-4" />
                </button>
                {activeScreen !== 'menu' && (
                  <button
                    type="button"
                    onClick={() => handleScreenTap('menu')}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[2px] border border-[var(--n11-header-border)] px-2.5 font-mono text-xs font-bold text-[var(--n11-header-ink)] hover:opacity-80 active:scale-95 whitespace-nowrap"
                  >
                    <Grid2x2 className="h-3.5 w-3.5" />
                    <span>Menu</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  aria-label="Quick search"
                  className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-[2px] border border-[var(--n11-header-border)] text-[var(--n11-header-ink)] hover:opacity-80 active:scale-95"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* Main Nokia 1100 Monochrome Screen Content */}
      <main
        key={screenAnimKey}
        className={`n11-screen-enter mx-auto flex w-full max-w-6xl flex-1 flex-col ${
          isInsideDeep ? '' : 'px-3 pt-4 pb-20 sm:px-5 sm:pt-5'
        }`}
      >
        {activeScreen === 'exam' ? (
          <ModelTestSection
            selectedTestNumber={selectedModelTestNumber}
            onSelectTestNumber={onSelectModelTestNumber}
            onSyncStats={onSyncStats}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        ) : activeScreen === 'prev-bcs' ? (
          <PreviousBcsSection
            selectedExamId={selectedPreviousBcsExamId}
            onSelectExamId={onSelectPreviousBcsExamId}
            onSyncStats={onSyncStats}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        ) : activeScreen === 'p2a' ? (
          <P2ASuggestionSection
            selectedSubjectId={p2aSubjectId}
            onSelectSubject={onSelectP2ASubject}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        ) : activeScreen === 'games' ? (
          <NokiaGamesSection
            selectedGame={selectedGame}
            onSelectGame={onSelectGame}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        ) : activeScreen === 'progress' ? (
          <ProgressView statsByQuiz={statsByQuiz} onJumpToQuiz={onJumpToQuiz} />
        ) : activeScreen === 'developer' ? (
          <DeveloperView
            themeMode={themeMode}
            onChangeTheme={onChangeTheme}
            uiMode={uiMode}
            onChangeUiMode={onChangeUiMode}
            totalAnswered={totalAnswered}
            totalQuestions={totalQuestions}
          />
        ) : activeScreen === 'menu' ? (
          /* AUTHENTIC NOKIA 1100 SINGLE-ITEM MONOCHROME MENU CYCLER + 1-9/0 KEYPAD SHORTCUT DECK */
          <div className="space-y-4">
            <section
              aria-label="Nokia 1100 menu cycler"
              className="n11-card overflow-hidden rounded-[3px] border-2 border-[var(--n11-border-strong)] bg-[var(--n11-lcd)]"
            >
              {/* Classic Nokia Top Menu Counter Bar */}
              <div className="flex items-center justify-between border-b border-[var(--n11-border)] bg-[var(--n11-surface)] px-3.5 py-1.5 font-mono text-xs font-bold">
                <span>
                  Menu {focusedItem.key} · {selectedMenuIdx + 1}/{menuItems.length}
                </span>
                <span className="tabular-nums">
                  {totalAnswered}/{totalQuestions} ({overallPercent}%)
                </span>
              </div>

              <div className="flex items-center justify-between gap-2 p-3 sm:gap-4 sm:p-5">
                <button
                  type="button"
                  aria-label="Previous menu item"
                  onClick={() => {
                    setSelectedMenuIdx((prev) => (prev - 1 + menuItems.length) % menuItems.length);
                  }}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border-2 border-[var(--n11-border-strong)] bg-[var(--n11-surface)] text-[var(--n11-ink)] hover:bg-[var(--n11-ink)] hover:text-[var(--n11-lcd)] active:scale-95"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <button
                  type="button"
                  onClick={focusedItem.onClick}
                  className="group flex min-w-0 flex-1 flex-col items-center justify-center gap-2 rounded-[2px] px-2 py-2 text-center transition-colors hover:bg-[var(--n11-surface)]"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-[3px] border-2 border-[var(--n11-border-strong)] bg-[var(--n11-ink)] text-[var(--n11-lcd)] sm:h-16 sm:w-16">
                    <FocusedIcon className="h-7 w-7 sm:h-8 sm:w-8" strokeWidth={2.2} />
                  </span>
                  <div className="min-w-0 max-w-full">
                    <h2 className="truncate font-mono text-base font-bold tracking-tight sm:text-lg">
                      {focusedItem.label}
                    </h2>
                    <p className="mt-0.5 truncate text-xs text-[var(--n11-muted)] sm:text-sm">
                      {focusedItem.detail}
                    </p>
                    <div className="mt-1 font-mono text-xs font-bold tabular-nums">
                      {focusedItem.sub}
                    </div>
                  </div>
                  {typeof focusedItem.percent === 'number' && (
                    <LcdBlockMeter percent={focusedItem.percent} />
                  )}
                </button>

                <button
                  type="button"
                  aria-label="Next menu item"
                  onClick={() => {
                    setSelectedMenuIdx((prev) => (prev + 1) % menuItems.length);
                  }}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border-2 border-[var(--n11-border-strong)] bg-[var(--n11-surface)] text-[var(--n11-ink)] hover:bg-[var(--n11-ink)] hover:text-[var(--n11-lcd)] active:scale-95"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </section>

            {/* Quick-Tap Monochrome Keypad Deck (1–9 + 0) */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
              {menuItems.slice(0, 9).map((item, idx) => {
                const Icon = item.icon;
                const isSelected = selectedMenuIdx === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-selected={isSelected ? 'true' : undefined}
                    onMouseEnter={() => setSelectedMenuIdx(idx)}
                    onFocus={() => setSelectedMenuIdx(idx)}
                    onClick={() => {
                      setSelectedMenuIdx(idx);
                      item.onClick();
                    }}
                    className="n11-deck-tile flex min-h-[76px] items-center gap-3 rounded-[3px] border-2 p-3 text-left sm:min-h-[82px] sm:p-3.5"
                  >
                    <span className="n11-tile-icon relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-[var(--n11-border-strong)]">
                      <Icon className="h-5 w-5" strokeWidth={2.1} />
                      <span className="n11-tile-key absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-[2px] border border-[var(--n11-border-strong)] px-1 font-mono text-[9px] font-bold tabular-nums">
                        {item.key}
                      </span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-mono text-xs font-bold tracking-tight sm:text-sm">
                        {item.label}
                      </div>
                      <div className="n11-tile-sub mt-0.5 truncate font-mono text-[11px] tabular-nums">
                        {item.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Keypad '0' Wide Strip: Previous BCS Archive */}
            {menuItems[9] && (() => {
              const prevItem = menuItems[9];
              const PrevIcon = prevItem.icon;
              const isSelected = selectedMenuIdx === 9;
              return (
                <button
                  type="button"
                  data-selected={isSelected ? 'true' : undefined}
                  onMouseEnter={() => setSelectedMenuIdx(9)}
                  onClick={() => {
                    setSelectedMenuIdx(9);
                    prevItem.onClick();
                  }}
                  className="n11-deck-tile flex w-full items-center justify-between gap-3 rounded-[3px] border-2 px-4 py-3 text-left"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="n11-tile-icon relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-[var(--n11-border-strong)]">
                      <PrevIcon className="h-5 w-5" strokeWidth={2.1} />
                      <span className="n11-tile-key absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-[2px] border border-[var(--n11-border-strong)] px-1 font-mono text-[9px] font-bold tabular-nums">
                        0
                      </span>
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-mono text-sm font-bold tracking-tight">
                        Previous BCS Questions
                      </div>
                      <div className="n11-tile-sub truncate text-xs">
                        48th, 49th, 50th &amp; 51st BCS · {PREVIOUS_BCS_TOTAL_QUESTIONS} MCQs · PDF &amp; Chapterwise
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </button>
              );
            })()}

            {/* Keypad '*' Wide Strip: Nokia Games (Snake & Wall Breaker) */}
            {menuItems[10] && (() => {
              const gamesItem = menuItems[10];
              const GamesIcon = gamesItem.icon;
              const isSelected = selectedMenuIdx === 10;
              return (
                <button
                  type="button"
                  data-selected={isSelected ? 'true' : undefined}
                  onMouseEnter={() => setSelectedMenuIdx(10)}
                  onClick={() => {
                    setSelectedMenuIdx(10);
                    gamesItem.onClick();
                  }}
                  className="n11-deck-tile flex w-full items-center justify-between gap-3 rounded-[3px] border-2 px-4 py-3 text-left"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="n11-tile-icon relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-[var(--n11-border-strong)]">
                      <GamesIcon className="h-5 w-5" strokeWidth={2.1} />
                      <span className="n11-tile-key absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-[2px] border border-[var(--n11-border-strong)] px-1 font-mono text-[9px] font-bold tabular-nums">
                        *
                      </span>
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-mono text-sm font-bold tracking-tight">
                        Games — 8 Classic Nokia Titles
                      </div>
                      <div className="n11-tile-sub truncate text-xs">
                        Snake II, Space Impact, Wall Breaker, Bounce, Rapid Roll &amp; more
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0" />
                </button>
              );
            })()}
          </div>
        ) : subjectContent ? (
          /* NOKIA 1100 MONOCHROME SUBJECT / CHAPTER / TOPIC LIST */
          <div className="space-y-3.5">
            <div className="n11-card flex flex-wrap items-center gap-1.5 rounded-[3px] border-2 border-[var(--n11-border-strong)] bg-[var(--n11-lcd)] px-3.5 py-2 font-mono text-xs">
              {subjectContent.breadcrumbs.map((seg, idx) => {
                const isLast = idx === subjectContent.breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${seg.label}-${idx}`}>
                    {idx > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
                    {seg.onClick && !isLast ? (
                      <button
                        type="button"
                        onClick={seg.onClick}
                        className="font-bold underline underline-offset-2 hover:opacity-75"
                      >
                        {seg.label}
                      </button>
                    ) : (
                      <span className={isLast ? 'font-bold' : 'opacity-75'}>
                        {seg.label}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {subjectContent.topicBanner && (
              <div className="n11-card rounded-[3px] border-2 border-[var(--n11-border-strong)] bg-[var(--n11-lcd)] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-mono text-xs text-[var(--n11-muted)]">
                      {subjectContent.topicBanner.mod.source}
                    </div>
                    <div className="mt-0.5 font-mono text-base font-bold">
                      {subjectContent.topicBanner.mod.title}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right font-mono tabular-nums">
                    <div>
                      <div className="text-base font-bold">
                        {subjectContent.topicBanner.stats.answered}/
                        {subjectContent.topicBanner.mod.totalQuestions}
                      </div>
                      <div className="text-[11px] text-[var(--n11-muted)]">Answered</div>
                    </div>
                    <div>
                      <div className="text-base font-bold">
                        {subjectContent.topicBanner.stats.accuracy}%
                      </div>
                      <div className="text-[11px] text-[var(--n11-muted)]">Accuracy</div>
                    </div>
                  </div>
                </div>
                <div className="mt-3">
                  <LcdBlockMeter percent={subjectContent.topicBanner.stats.completion} />
                </div>
              </div>
            )}

            {subjectContent.emptyState ? (
              <div className="n11-card rounded-[3px] border-2 border-[var(--n11-border-strong)] bg-[var(--n11-lcd)] p-6 text-center">
                <div className="font-mono text-base font-bold">
                  {subjectContent.emptyState.title}
                </div>
                <p className="mt-1 text-xs text-[var(--n11-muted)]">
                  {subjectContent.emptyState.body}
                </p>
              </div>
            ) : (
              <div className="n11-card overflow-hidden rounded-[3px] border-2 border-[var(--n11-border-strong)] bg-[var(--n11-lcd)] divide-y-2 divide-[var(--n11-border)]">
                {subjectContent.items.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.onClick}
                      className="n11-list-row flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left"
                    >
                      <span className="w-5 shrink-0 text-center font-mono text-xs font-bold tabular-nums opacity-75">
                        {idx + 1}.
                      </span>
                      <span className="n11-row-icon-well flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border border-[var(--n11-border-strong)]">
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-mono text-sm font-bold">{item.title}</div>
                        <div className="n11-row-muted truncate text-xs text-[var(--n11-muted)]">
                          {item.subtitle}
                        </div>
                        {typeof item.progressPercent === 'number' && (
                          <div className="mt-1.5 max-w-[180px]">
                            <LcdBlockMeter percent={item.progressPercent} compact />
                          </div>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="font-mono text-xs font-bold tabular-nums">
                          {item.meta}
                        </span>
                        <ChevronRight className="h-4 w-4 opacity-70" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}
      </main>

      {/* Nokia 1100 Hardware 3-Softkey & Iconic Navi-Key Bar */}
      {!isInsideDeep && (
        <footer
          aria-label="Nokia 1100 softkey bar"
          className="n11-softkey-bar fixed bottom-0 left-0 right-0 z-40 pb-safe"
        >
          <div className="mx-auto grid h-[56px] max-w-6xl grid-cols-3 items-center gap-2 px-3 sm:px-5">
            <button
              type="button"
              onClick={() => {
                if (activeScreen === 'menu') {
                  setPaletteOpen(true);
                } else {
                  handleScreenTap('menu');
                }
              }}
              className="flex min-h-[44px] items-center justify-start gap-1.5 rounded-[2px] px-2 font-mono text-xs font-bold text-[var(--n11-ink)] hover:bg-[var(--n11-surface)]"
            >
              {activeScreen === 'menu' ? (
                <>
                  <Search className="h-4 w-4" />
                  <span>Go to</span>
                </>
              ) : (
                <>
                  <Grid2x2 className="h-4 w-4" />
                  <span>Menu</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => {
                  if (activeScreen === 'menu') {
                    focusedItem.onClick();
                  } else {
                    handleScreenTap('menu');
                  }
                }}
                className="n11-navikey inline-flex min-h-[42px] min-w-[104px] items-center justify-center gap-1.5 rounded-[5px] px-4 font-mono text-xs font-bold"
              >
                {activeScreen === 'menu' ? (
                  <span>Select</span>
                ) : (
                  <>
                    <Grid2x2 className="h-3.5 w-3.5" />
                    <span>Menu</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleSoftkeyBack}
              className="flex min-h-[44px] items-center justify-end gap-1.5 rounded-[2px] px-2 font-mono text-xs font-bold text-[var(--n11-ink)] hover:bg-[var(--n11-surface)]"
            >
              {activeScreen === 'menu' ? (
                <>
                  {isDarkActive ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                  <span>{isDarkActive ? 'Day' : 'Night'}</span>
                </>
              ) : (
                <>
                  <span>Back</span>
                  <ArrowLeft className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </footer>
      )}

      {/* Command Palette (Go to Quick Jump) */}
      <StudioCommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onExecute={onQuickJump}
      />
    </div>
  );
};
