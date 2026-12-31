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
  ChevronRight,
  ClipboardCheck,
  Eye,
  FileText,
  Gamepad2,
  Grid3x3,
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

export type NokiaScreen =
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

interface Nokia2700WorkspaceProps {
  activeScreen: NokiaScreen;
  onChangeScreen: (screen: NokiaScreen) => void;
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

interface S40ListItem {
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

export const Nokia2700Workspace: React.FC<Nokia2700WorkspaceProps> = ({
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

  const handleScreenTap = (next: NokiaScreen) => {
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

  const menuGridItems = useMemo(
    () => [
      {
        key: '1',
        id: 'english',
        label: 'English',
        sub: `${englishStats.completion}% · ${englishStats.total} Qs`,
        icon: BookOpenCheck,
        tint: '#124191',
        onClick: () => handleScreenTap('english'),
      },
      {
        key: '2',
        id: 'bangla',
        label: 'Bangla',
        sub: `${banglaStats.completion}% · ${banglaStats.total} Qs`,
        icon: BookOpen,
        tint: '#9d174d',
        onClick: () => handleScreenTap('bangla'),
      },
      {
        key: '3',
        id: 'math',
        label: 'Math',
        sub: `${mathStats.completion}% · ${mathStats.total} Qs`,
        icon: Calculator,
        tint: '#0369a1',
        onClick: () => handleScreenTap('math'),
      },
      {
        key: '4',
        id: 'mental',
        label: 'Mental IQ',
        sub: `${mentalStats.completion}% · ${mentalStats.total} Qs`,
        icon: Binary,
        tint: '#6d28d9',
        onClick: () => handleScreenTap('mental'),
      },
      {
        key: '5',
        id: 'exam',
        label: 'Model Test',
        sub: `${modelTestSummary.completed}/${modelTestSummary.totalTests} done`,
        icon: ClipboardCheck,
        tint: '#b45309',
        onClick: () => handleScreenTap('exam'),
      },
      {
        key: '6',
        id: 'p2a',
        label: 'P2A Notes',
        sub: `${P2A_TOTAL_QUESTIONS} Qs · ${P2A_TOTAL_CONCEPTS} rules`,
        icon: ListOrdered,
        tint: '#0f766e',
        onClick: () => handleScreenTap('p2a'),
      },
      {
        key: '7',
        id: 'book-2012',
        label: '2012 Book',
        sub: BANGLA_BOOK_2012_SANDHI.pageRange,
        icon: BookText,
        tint: '#7c2d12',
        onClick: () => {
          onSyncStats();
          onOpenViewer({ kind: 'book-2012' });
        },
      },
      {
        key: '8',
        id: 'progress',
        label: 'Progress',
        sub: `${overallPercent}% total`,
        icon: BarChart3,
        tint: '#15803d',
        onClick: () => handleScreenTap('progress'),
      },
      {
        key: '9',
        id: 'developer',
        label: 'Settings',
        sub: 'Sync & UI mode',
        icon: SlidersHorizontal,
        tint: '#334155',
        onClick: () => handleScreenTap('developer'),
      },
      {
        key: '0',
        id: 'prev-bcs',
        label: 'Previous BCS',
        sub: `${PREVIOUS_BCS_TOTAL_QUESTIONS} Qs · 48th–51st`,
        icon: Landmark,
        tint: '#0c4a6e',
        onClick: () => handleScreenTap('prev-bcs'),
      },
      {
        key: '*',
        id: 'games',
        label: 'Games',
        sub: '8 Classic Games',
        icon: Gamepad2,
        tint: '#15803d',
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
    ]
  );

  // Keypad 1-9 + Arrow/Enter D-Pad navigation when viewing Nokia 2700 3x3 Menu + Ctrl/Cmd+K Search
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
          const prevItem = menuGridItems.find((i) => i.key === e.key);
          if (prevItem) {
            e.preventDefault();
            prevItem.onClick();
            return;
          }
        }
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < 9 && idx < menuGridItems.length) {
          e.preventDefault();
          setSelectedMenuIdx(idx);
          menuGridItems[idx].onClick();
          return;
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          setSelectedMenuIdx((prev) => (prev + 1) % menuGridItems.length);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setSelectedMenuIdx((prev) => (prev - 1 + menuGridItems.length) % menuGridItems.length);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedMenuIdx((prev) => (prev + 3) % menuGridItems.length);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedMenuIdx((prev) => (prev - 3 + menuGridItems.length) % menuGridItems.length);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          playSelectSound('nokia2700');
          const focused = menuGridItems[selectedMenuIdx];
          if (focused) focused.onClick();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeScreen, activeViewer, menuGridItems, paletteOpen, selectedMenuIdx]);

  const subjectContent = useMemo<{
    heading: string;
    subtitle: string;
    breadcrumbs: Array<{ label: string; onClick?: () => void }>;
    onBack: () => void;
    items: S40ListItem[];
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

    const buildTopicActions = (mod: QuizModuleMeta, includeBook2012 = false): S40ListItem[] => {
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
      const list: S40ListItem[] = [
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

  // Delegate full-screen deep viewers (styled via [data-ui="nokia2700"] in index.css)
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
            ? 'P2A Suggestions'
            : activeScreen === 'games'
              ? 'Games'
              : activeScreen === 'progress'
                ? 'Study Progress'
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
  const focusedMenuItem = menuGridItems[selectedMenuIdx] ?? menuGridItems[0];

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[var(--s40-bg)] text-[var(--s40-ink)] pt-safe px-safe">
      {/* Classic Nokia 2700 Top Hardware & Series 40 Status Strip */}
      {!isInsideDeep && (
        <header className="sticky top-0 z-30 border-b border-[var(--s40-border)] bg-[var(--s40-lcd)] shadow-xs">
          <div className="mx-auto max-w-6xl">
            {/* Micro Signal + Carrier + Battery Status Strip */}
            <div className="flex items-center justify-between gap-3 border-b border-[var(--s40-border)] bg-[var(--s40-surface)] px-3 py-1 text-[11px] font-semibold text-[var(--s40-muted)] sm:px-5">
              <div className="flex items-center gap-2">
                {/* Classic 4-bar antenna strength with smooth mount animation */}
                <svg
                  width="18"
                  height="12"
                  viewBox="0 0 18 12"
                  aria-hidden="true"
                  className="text-[var(--s40-blue)] dark:text-blue-400"
                >
                  <rect
                    x="0"
                    y="9"
                    width="3"
                    height="3"
                    rx="0.6"
                    fill="currentColor"
                    className="s40-signal-bar"
                    style={{ animationDelay: '40ms' }}
                  />
                  <rect
                    x="4.5"
                    y="6"
                    width="3"
                    height="6"
                    rx="0.6"
                    fill="currentColor"
                    className="s40-signal-bar"
                    style={{ animationDelay: '100ms' }}
                  />
                  <rect
                    x="9"
                    y="3"
                    width="3"
                    height="9"
                    rx="0.6"
                    fill="currentColor"
                    className="s40-signal-bar"
                    style={{ animationDelay: '160ms' }}
                  />
                  <rect
                    x="13.5"
                    y="0"
                    width="3"
                    height="12"
                    rx="0.6"
                    fill="currentColor"
                    opacity={isOnline ? 1 : 0.3}
                    className="s40-signal-bar"
                    style={{ animationDelay: '220ms' }}
                  />
                </svg>
                <span className="tracking-wide text-[var(--s40-ink)]">
                  {isOnline ? 'NOKIA 2700' : 'OFFLINE'}
                </span>
              </div>

              <span className="hidden items-center gap-1.5 text-[var(--s40-muted)] sm:inline-flex">
                <img
                  src="/logo.png"
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="h-4 w-4 shrink-0 rounded-[4px] object-cover"
                />
                <span>Study</span>
              </span>

              <div className="flex items-center gap-2.5 tabular-nums">
                <span>
                  {clock.hour}
                  <span className="s40-colon-blink">:</span>
                  {clock.minute} {clock.meridiem}
                </span>
                {/* Classic Nokia Battery Indicator reflecting overall study % */}
                <div
                  className="flex items-center gap-1"
                  title={`Study progress: ${overallPercent}%`}
                >
                  <div className="flex h-3 w-6 items-center gap-[1.5px] rounded-[2px] border border-[var(--s40-ink)] p-[1.5px]">
                    {[1, 2, 3, 4].map((seg) => (
                      <span
                        key={seg}
                        className={`h-full flex-1 rounded-[0.5px] transition-colors duration-300 ${
                          seg <= batterySegments
                            ? 'bg-emerald-600 dark:bg-emerald-400'
                            : 'bg-transparent'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="h-1.5 w-[2px] rounded-r-[1px] bg-[var(--s40-ink)]" />
                </div>
              </div>
            </div>

            {/* Signature Glossy Royal Nokia Blue Header Strip */}
            <div className="s40-header-bar flex items-center justify-between gap-3 px-3 py-2 sm:px-5">
              <div className="relative z-10 flex min-w-0 items-center gap-2">
                {activeScreen !== 'menu' && (
                  <button
                    type="button"
                    onClick={handleSoftkeyBack}
                    aria-label="Back"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/30 bg-white/12 text-white transition-transform hover:bg-white/22 active:scale-95"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                )}
                <div className="min-w-0">
                  <h1
                    key={currentTitle}
                    className="s40-row-enter truncate text-sm font-bold tracking-tight text-white drop-shadow-xs sm:text-base"
                  >
                    {currentTitle}
                  </h1>
                </div>
              </div>

              <div className="relative z-10 flex shrink-0 items-center gap-1.5">
                {activeScreen !== 'menu' && (
                  <button
                    type="button"
                    onClick={() => handleScreenTap('menu')}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-white/30 bg-white/12 px-2.5 text-xs font-semibold text-white transition-all hover:bg-white/22 active:scale-95 whitespace-nowrap"
                  >
                    <Grid3x3 className="h-3.5 w-3.5" />
                    <span>Menu</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  aria-label="Quick search"
                  className="inline-flex h-[34px] w-[34px] items-center justify-center rounded-md border border-white/30 bg-white/12 text-white transition-all hover:bg-white/22 active:scale-95"
                >
                  <Search className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* Main Series 40 LCD Content Area */}
      <main
        key={screenAnimKey}
        className={`s40-screen-enter mx-auto flex w-full max-w-6xl flex-1 flex-col ${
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
          /* AUTHENTIC NOKIA 2700 CLASSIC 3x3 ICON MENU GRID */
          <div className="space-y-3.5">
            <div className="s40-card flex items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 text-xs">
              <div className="min-w-0 truncate text-[var(--s40-muted)]">
                <span className="font-bold text-[var(--s40-ink)]">{focusedMenuItem.label}</span>
                <span className="mx-1.5 opacity-50">·</span>
                <span>{focusedMenuItem.sub}</span>
              </div>
              <span className="shrink-0 font-semibold tabular-nums text-[var(--s40-blue)] dark:text-blue-400">
                1–9, 0 / Arrows
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
              {menuGridItems.slice(0, 9).map((item, idx) => {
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
                    style={{ animationDelay: `${idx * 35}ms` }}
                    className="s40-grid-tile s40-tile-enter flex min-h-[118px] flex-col items-center justify-center gap-2.5 rounded-xl border border-[var(--s40-border)] bg-[var(--s40-lcd)] p-3 text-center sm:min-h-[144px] sm:p-5"
                  >
                    <div className="relative">
                      <span
                        style={{
                          background: `linear-gradient(155deg, ${item.tint}ee 0%, ${item.tint} 60%, #091326cc 100%)`,
                        }}
                        className="s40-app-icon flex h-12 w-12 items-center justify-center rounded-xl border border-black/15 text-white sm:h-16 sm:w-16"
                      >
                        <Icon className="relative z-10 h-6 w-6 sm:h-8 sm:w-8" />
                      </span>
                      <span className="s40-tile-key absolute -right-2 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-md border border-[var(--s40-border)] bg-[var(--s40-surface)] px-1 text-[10px] font-bold tabular-nums text-[var(--s40-ink)] transition-colors">
                        {item.key}
                      </span>
                    </div>
                    <div className="min-w-0 max-w-full">
                      <div className="truncate text-xs font-bold tracking-tight sm:text-sm">
                        {item.label}
                      </div>
                      <div className="s40-tile-sub mt-0.5 truncate text-[10px] text-[var(--s40-muted)] sm:text-xs">
                        {item.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Classic Nokia Keypad '0' Banner for Previous BCS Questions (48th–51st) */}
            {menuGridItems[9] && (() => {
              const prevItem = menuGridItems[9];
              const PrevIcon = prevItem.icon;
              return (
                <button
                  type="button"
                  onClick={prevItem.onClick}
                  className="s40-card flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--s40-border)] bg-[var(--s40-lcd)] px-4 py-3 text-left transition-all hover:border-[var(--s40-blue)]/50 active:scale-[0.99]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      style={{
                        background: `linear-gradient(155deg, ${prevItem.tint}ee 0%, ${prevItem.tint} 60%, #091326cc 100%)`,
                      }}
                      className="s40-app-icon relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-black/15 text-white"
                    >
                      <PrevIcon className="relative z-10 h-5 w-5" />
                      <span className="s40-tile-key absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded border border-[var(--s40-border)] bg-[var(--s40-surface)] px-1 text-[9px] font-bold tabular-nums text-[var(--s40-ink)]">
                        0
                      </span>
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold tracking-tight text-[var(--s40-ink)]">
                        Previous BCS Questions
                      </div>
                      <div className="truncate text-xs text-[var(--s40-muted)]">
                        48th, 49th, 50th &amp; 51st BCS · {PREVIOUS_BCS_TOTAL_QUESTIONS} MCQs · PDF &amp; Chapterwise
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--s40-muted)]" />
                </button>
              );
            })()}

            {/* Classic Nokia Keypad '*' Banner for Games (Snake & Wall Breaker) */}
            {menuGridItems[10] && (() => {
              const gamesItem = menuGridItems[10];
              const GamesIcon = gamesItem.icon;
              return (
                <button
                  type="button"
                  onClick={gamesItem.onClick}
                  className="s40-card flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--s40-border)] bg-[var(--s40-lcd)] px-4 py-3 text-left transition-all hover:border-[var(--s40-blue)]/50 active:scale-[0.99]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      style={{
                        background: `linear-gradient(155deg, ${gamesItem.tint}ee 0%, ${gamesItem.tint} 60%, #091326cc 100%)`,
                      }}
                      className="s40-app-icon relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-black/15 text-white"
                    >
                      <GamesIcon className="relative z-10 h-5 w-5" />
                      <span className="s40-tile-key absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded border border-[var(--s40-border)] bg-[var(--s40-surface)] px-1 text-[9px] font-bold tabular-nums text-[var(--s40-ink)]">
                        *
                      </span>
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold tracking-tight text-[var(--s40-ink)]">
                        Games — 8 Classic Nokia Titles
                      </div>
                      <div className="truncate text-xs text-[var(--s40-muted)]">
                        Snake II, Space Impact, Wall Breaker, Bounce, Rapid Roll, Bantumi &amp; more
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--s40-muted)]" />
                </button>
              );
            })()}
          </div>
        ) : subjectContent ? (
          /* S40 SUBJECT / CHAPTER / TOPIC ACTION NUMBERED LIST */
          <div className="space-y-3.5">
            {/* Breadcrumb Strip */}
            <div className="s40-card flex flex-wrap items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs">
              {subjectContent.breadcrumbs.map((seg, idx) => {
                const isLast = idx === subjectContent.breadcrumbs.length - 1;
                return (
                  <React.Fragment key={`${seg.label}-${idx}`}>
                    {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[var(--s40-muted)]" />}
                    {seg.onClick && !isLast ? (
                      <button
                        type="button"
                        onClick={seg.onClick}
                        className="font-semibold text-[var(--s40-blue)] hover:underline dark:text-blue-400"
                      >
                        {seg.label}
                      </button>
                    ) : (
                      <span
                        className={
                          isLast
                            ? 'font-bold text-[var(--s40-ink)]'
                            : 'text-[var(--s40-muted)]'
                        }
                      >
                        {seg.label}
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {subjectContent.topicBanner && (
              <div className="s40-card rounded-xl p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium text-[var(--s40-muted)]">
                      {subjectContent.topicBanner.mod.source}
                    </div>
                    <div className="mt-0.5 text-base font-bold text-[var(--s40-ink)]">
                      {subjectContent.topicBanner.mod.title}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right tabular-nums">
                    <div>
                      <div className="text-base font-bold text-[var(--s40-ink)]">
                        {subjectContent.topicBanner.stats.answered}/
                        {subjectContent.topicBanner.mod.totalQuestions}
                      </div>
                      <div className="text-[11px] text-[var(--s40-muted)]">Answered</div>
                    </div>
                    <div>
                      <div className="text-base font-bold text-[var(--s40-blue)] dark:text-blue-400">
                        {subjectContent.topicBanner.stats.accuracy}%
                      </div>
                      <div className="text-[11px] text-[var(--s40-muted)]">Accuracy</div>
                    </div>
                  </div>
                </div>
                <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-[var(--s40-surface-alt)]">
                  <div
                    className="s40-progress-sheen h-full rounded-full bg-[var(--s40-blue)] transition-[width] duration-700"
                    style={{ width: `${subjectContent.topicBanner.stats.completion}%` }}
                  />
                </div>
              </div>
            )}

            {subjectContent.emptyState ? (
              <div className="s40-card rounded-xl p-6 text-center">
                <div className="text-base font-bold text-[var(--s40-ink)]">
                  {subjectContent.emptyState.title}
                </div>
                <p className="mt-1 text-xs text-[var(--s40-muted)]">
                  {subjectContent.emptyState.body}
                </p>
              </div>
            ) : (
              <div className="s40-card overflow-hidden rounded-xl divide-y divide-[var(--s40-border)]">
                {subjectContent.items.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={item.onClick}
                      style={{ animationDelay: `${idx * 30}ms` }}
                      className="s40-list-row s40-row-enter flex min-h-[64px] w-full items-center gap-3 px-4 py-3 text-left"
                    >
                      <span className="w-5 shrink-0 text-center text-xs font-bold tabular-nums opacity-65">
                        {idx + 1}.
                      </span>
                      <span className="s40-row-icon-well flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--s40-border)] bg-[var(--s40-surface)] text-[var(--s40-blue)] transition-colors dark:text-blue-400">
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold">{item.title}</div>
                        <div className="s40-row-muted truncate text-xs text-[var(--s40-muted)]">
                          {item.subtitle}
                        </div>
                        {typeof item.progressPercent === 'number' && (
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--s40-surface-alt)]">
                            <div
                              className="h-full rounded-full bg-[var(--s40-blue)] transition-[width] duration-500"
                              style={{ width: `${item.progressPercent}%` }}
                            />
                          </div>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="text-xs font-bold tabular-nums opacity-85">
                          {item.meta}
                        </span>
                        <ChevronRight className="s40-chevron h-4 w-4 opacity-50" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : null}
      </main>

      {/* Authentic Nokia 2700 Classic 3-Softkey Bar (Left Softkey · Center D-Pad · Right Softkey) */}
      {!isInsideDeep && (
        <footer
          aria-label="Nokia softkey bar"
          className="s40-softkey-bar fixed bottom-0 left-0 right-0 z-40 pb-safe"
        >
          <div className="mx-auto grid h-[56px] max-w-6xl grid-cols-3 items-center gap-2 px-3 sm:px-5">
            {/* Left Softkey */}
            <button
              type="button"
              onClick={() => {
                if (activeScreen === 'menu') {
                  setPaletteOpen(true);
                } else {
                  handleScreenTap('menu');
                }
              }}
              className="flex min-h-[44px] items-center justify-start gap-1.5 rounded px-2 text-xs font-bold text-[var(--s40-ink)] hover:bg-black/5 dark:hover:bg-white/10"
            >
              {activeScreen === 'menu' ? (
                <>
                  <Search className="h-4 w-4 text-[var(--s40-blue)] dark:text-blue-400" />
                  <span>Go to</span>
                </>
              ) : (
                <>
                  <Grid3x3 className="h-4 w-4 text-[var(--s40-blue)] dark:text-blue-400" />
                  <span>Menu</span>
                </>
              )}
            </button>

            {/* Center D-Pad Select / Menu */}
            <div className="flex items-center justify-center">
              <button
                type="button"
                onClick={() => {
                  if (activeScreen === 'menu') {
                    focusedMenuItem.onClick();
                  } else {
                    handleScreenTap('menu');
                  }
                }}
                className="s40-dpad-ok inline-flex min-h-[42px] min-w-[100px] items-center justify-center gap-1.5 rounded-full px-4 text-xs font-bold"
              >
                {activeScreen === 'menu' ? (
                  <span>Open</span>
                ) : (
                  <>
                    <Grid3x3 className="h-3.5 w-3.5" />
                    <span>Menu</span>
                  </>
                )}
              </button>
            </div>

            {/* Right Softkey */}
            <button
              type="button"
              onClick={handleSoftkeyBack}
              className="flex min-h-[44px] items-center justify-end gap-1.5 rounded px-2 text-xs font-bold text-[var(--s40-ink)] hover:bg-black/5 dark:hover:bg-white/10"
            >
              {activeScreen === 'menu' ? (
                <>
                  {isDarkActive ? (
                    <Sun className="h-4 w-4 text-amber-500" />
                  ) : (
                    <Moon className="h-4 w-4 text-[var(--s40-blue)]" />
                  )}
                  <span>{isDarkActive ? 'Light' : 'Dark'}</span>
                </>
              ) : (
                <>
                  <span>Back</span>
                  <ArrowLeft className="h-4 w-4 text-[var(--s40-blue)] dark:text-blue-400" />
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
