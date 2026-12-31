import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Award,
  BarChart3,
  Binary,
  BookOpen,
  BookOpenCheck,
  BookText,
  Brain,
  Calculator,
  CheckSquare,
  ChevronRight,
  ClipboardCheck,
  Eye,
  FileText,
  Gamepad2,
  Home,
  Landmark,
  Layers,
  ListOrdered,
  Moon,
  Play,
  Search,
  Settings,
  Sun,
  Terminal,
  Trophy,
  Users,
} from 'lucide-react';
import { BANGLA_BOOK_2012_METADATA, BANGLA_BOOK_2012_SANDHI } from '../data/banglaBook2012';
import { getTopicConceptSummary } from '../data/coreConceptGroups';
import { buildModelTestSchedule, readModelTestStore } from '../data/modelTests';
import {
  P2A_SUBJECTS,
  P2A_TOTAL_CONCEPTS,
  P2A_TOTAL_QUESTIONS,
} from '../data/p2aSuggestions';
import {
  PREVIOUS_BCS_EXAMS,
  PREVIOUS_BCS_TOTAL_QUESTIONS,
  PreviousBcsExam,
} from '../data/previousBcsQuestions';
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
import { countBcsQuestions } from '../lib/bcsFilter';
import { BanglaBook2012Viewer } from './BanglaBook2012Viewer';
import { BanglaSahittoLectureViewer } from './BanglaSahittoLectureViewer';
import { DeveloperView, ThemeMode, UiMode } from './DeveloperView';
import { GerundLectureViewer } from './GerundLectureViewer';
import { MathLectureViewer } from './MathLectureViewer';
import { MatrixRainCanvas } from './MatrixRainCanvas';
import { McqStudyViewer } from './McqStudyViewer';
import { ModelTestSection } from './ModelTestSection';
import { NativeQuizViewer } from './NativeQuizViewer';
import { NokiaGameId, NokiaGamesSection } from './NokiaGamesSection';
import { NounLectureViewer } from './NounLectureViewer';
import { P2ASuggestionSection } from './P2ASuggestionSection';
import { PreviousBcsSection } from './PreviousBcsSection';
import { ProgressRing } from './ProgressRing';
import { ProgressView } from './ProgressView';
import { QuizViewer } from './QuizViewer';
import { RightFormOfVerbLectureViewer } from './RightFormOfVerbLectureViewer';
import { SandhiLectureViewer } from './SandhiLectureViewer';
import { StudioActionTarget, StudioCommandPalette } from './StudioCommandPalette';
import { StudioActiveViewer, StudioFolderPath, StudioSubject } from './StudioWorkspace';
import { TopicCoreRulesViewer } from './TopicCoreRulesViewer';

export type MatrixScreen =
  | 'home'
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

interface MatrixWorkspaceProps {
  activeScreen: MatrixScreen;
  onChangeScreen: (screen: MatrixScreen) => void;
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

interface MatrixFolderCard {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  meta: string;
  icon: React.ComponentType<{ className?: string }>;
  progressPercent?: number;
  highlight?: boolean;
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

export const MatrixWorkspace: React.FC<MatrixWorkspaceProps> = ({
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
  const [paletteOpen, setPaletteOpen] = useState(false);
  useBackOverlay(paletteOpen, () => setPaletteOpen(false));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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
      unansweredPool: sched.unallocatedPoolCount,
      completed: sched.completedCount,
    };
  }, [activeScreen, selectedModelTestNumber, totalAnswered]);

  const continueModule = useMemo(() => {
    const activeBatch = ALL_QUIZ_MODULES.find((m) => statsByQuiz[m.id].hasActiveBatch);
    if (activeBatch) {
      return { mod: activeBatch, stats: statsByQuiz[activeBatch.id], isBatch: true };
    }
    const nextIncomplete =
      ALL_QUIZ_MODULES.find((m) => statsByQuiz[m.id].remaining > 0) ?? ALL_QUIZ_MODULES[0];
    return { mod: nextIncomplete, stats: statsByQuiz[nextIncomplete.id], isBatch: false };
  }, [statsByQuiz]);

  const subjectContent = useMemo<{
    kicker: string;
    heading: string;
    lead: string;
    breadcrumbs: Array<{ label: string; onClick?: () => void }>;
    onBack?: () => void;
    cards: MatrixFolderCard[];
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

    const buildTopicActionCards = (mod: QuizModuleMeta): MatrixFolderCard[] => {
      const st = statsByQuiz[mod.id];
      const coreCount = getTopicConceptSummary(mod.id).totalConcepts;
      const cards: MatrixFolderCard[] = [];

      if (mod.id === 'gerund-participle') {
        cards.push({
          id: 'lecture',
          kicker: 'Study Notes',
          title: 'Rules & Notes',
          subtitle: '7 positions, infinitive, comparison table & tricks',
          meta: 'Lecture',
          icon: BookText,
          onClick: () => onOpenViewer({ kind: 'lecture', quizId: 'gerund-participle' }),
        });
      } else if (mod.id === 'noun-determiner-article-number') {
        cards.push({
          id: 'lecture',
          kicker: 'Study Notes',
          title: 'Rules & Notes',
          subtitle: 'Noun kinds, PAD trick, Determiners, Articles & Number plurals',
          meta: 'Lecture',
          icon: BookText,
          onClick: () =>
            onOpenViewer({ kind: 'lecture', quizId: 'noun-determiner-article-number' }),
        });
      } else if (mod.id === 'right-form-of-verb') {
        cards.push({
          id: 'lecture',
          kicker: 'Study Notes',
          title: 'Rules & Notes',
          subtitle:
            'Tense sequence, conditionals, subjunctive, SVA, word-class verb forms & passives',
          meta: 'Lecture',
          icon: BookText,
          onClick: () => onOpenViewer({ kind: 'lecture', quizId: 'right-form-of-verb' }),
        });
      } else if (mod.id === 'sandhi') {
        cards.push(
          {
            id: 'lecture',
            kicker: 'পূর্ণাঙ্গ লেকচার',
            title: 'Lecture · লেকচার',
            subtitle: 'স্বর, ব্যঞ্জন, বিসর্গ ও নিপাতনে সিদ্ধ সন্ধি + গুরুত্ব ১–৩',
            meta: 'Lecture',
            icon: BookText,
            onClick: () => onOpenViewer({ kind: 'lecture', quizId: 'sandhi' }),
          },
          {
            id: 'book-2012',
            kicker: BANGLA_BOOK_2012_METADATA.classAndYear,
            title: `${BANGLA_BOOK_2012_METADATA.partTitle} · বোর্ড বই`,
            subtitle: `${BANGLA_BOOK_2012_SANDHI.pageRange}`,
            meta: 'বোর্ড বই',
            icon: BookOpen,
            onClick: () => onOpenViewer({ kind: 'book-2012' }),
          }
        );
      } else if (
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
        cards.push({
          id: 'lecture',
          kicker: mod.id === 'bank-math-exponent' ? 'Working Tools' : 'সমন্বিত লেকচার',
          title:
            mod.id === 'bank-math-exponent' ? 'Lecture · Working Tools' : 'Lecture · লেকচার',
          subtitle:
            mod.id === 'math-exponent'
              ? '১৫টি মৌলিক সূত্র, পাওয়ার চার্ট ও সমাধান কৌশল'
              : mod.id === 'math-logarithm'
                ? '৯টি মূল সূত্র, প্রয়োজনীয় শর্তাবলি ও সমাধান কৌশল'
                : mod.id === 'math-simple-equation'
                  ? 'আড়গুণন শর্টকাট, ভগ্নাংশের সমীকরণ, Practice ও লিখিত সমাধান'
                  : mod.id === 'math-percentage'
                    ? 'শতকরার সব সূত্র, ভগ্নাংশ চার্ট, ক্ষেত্রফল, মূল্য ও ভেনচিত্র সমাধান'
                    : mod.id === 'math-percentage-p2a'
                      ? 'P2A শতকরা সূত্র, ভগ্নাংশ চার্ট, ক্ষেত্রফল ও ভেনচিত্র সমাধান'
                      : mod.id === 'math-exponent-p2a'
                        ? 'P2A mr-25: সম-ভিত্তি, দ্বিঘাত রূপান্তর, ঋণাত্মক ঘাত ও বিসিএস সমাধান'
                        : mod.id === 'math-logarithm-p2a'
                          ? 'P2A mr-26, mr-27: ভিত্তি নির্ণয়, সূত্র প্রয়োগ ও বিসিএস সমাধান'
                          : mod.id === 'math-simple-equation-p2a'
                            ? 'P2A mr-28–30: সহসমীকরণ, অঙ্ক-বয়স, ভগ্নাংশ ও বিসিএস সমাধান'
                            : 'Index laws, K-method, reciprocal identities & BIBM patterns',
          meta: 'Lecture',
          icon: BookText,
          onClick: () =>
            onOpenViewer({
              kind: 'lecture',
              quizId: mod.id as
                | 'math-exponent'
                | 'bank-math-exponent'
                | 'math-logarithm'
                | 'math-simple-equation'
                | 'math-percentage'
                | 'math-percentage-p2a'
                | 'math-exponent-p2a'
                | 'math-logarithm-p2a'
                | 'math-simple-equation-p2a',
            }),
        });
      }

      cards.push(
        {
          id: 'study',
          kicker: 'Reveal & Learn',
          title: `MCQ Study (${mod.totalQuestions} Qs)`,
          subtitle: 'Inspect answers, explanations & exam source tags',
          meta: 'Study',
          icon: Eye,
          onClick: () => onOpenViewer({ kind: 'study', quizId: mod.id }),
        },
        {
          id: 'core',
          kicker: 'Pattern Summary',
          title:
            mod.subject === 'math'
              ? `Core Formulas (${coreCount})`
              : mod.subject === 'mental-ability'
                ? `Core Patterns (${coreCount})`
                : mod.subject === 'bangla'
                  ? `মূল সূত্র (${coreCount})`
                  : `Core Rules (${coreCount})`,
          subtitle: `${mod.totalQuestions} MCQs grouped into ${coreCount} core concepts`,
          meta: `${coreCount} groups`,
          icon: Layers,
          onClick: () => onOpenViewer({ kind: 'core', quizId: mod.id }),
        },
        {
          id: 'bcs',
          kicker: 'BCS Only',
          title: `BCS Questions (${countBcsQuestions(mod.id)} Qs)`,
          subtitle: 'Genuine BCS Preliminary & Written questions only',
          meta: 'BCS',
          icon: Award,
          onClick: () => onOpenViewer({ kind: 'bcs', quizId: mod.id }),
        },
        {
          id: 'quiz',
          kicker: st.hasActiveBatch ? 'Resume Session' : 'Interactive Test',
          title: st.hasActiveBatch
            ? `Resume Quiz (${st.activeBatchPos}/${st.activeBatchTotal})`
            : `Practice Quiz (${mod.totalQuestions} Qs)`,
          subtitle: `${st.answered}/${mod.totalQuestions} done · ${st.accuracy}% accuracy · ${st.remaining} left`,
          meta: st.hasActiveBatch ? 'Resume' : 'Start Quiz',
          icon: CheckSquare,
          progressPercent: st.completion,
          highlight: true,
          onClick: () => {
            onSyncStats();
            onOpenViewer({ kind: 'quiz', quizId: mod.id });
          },
        }
      );

      return cards;
    };

    if (activeScreen === 'english') {
      const { part, topic } = folderPath;
      if (part === null) {
        return {
          kicker: 'English Collection',
          heading: 'English Studies',
          lead: 'Explore grammar modules and your literature shelf inside the Construct.',
          breadcrumbs: [
            { label: 'Dashboard', onClick: () => onChangeScreen('home') },
            { label: 'English' },
          ],
          onBack: () => onChangeScreen('home'),
          cards: [
            {
              id: 'grammar',
              kicker: `${ENGLISH_GRAMMAR_MODULES.length} Chapters`,
              title: 'Grammar',
              subtitle: 'Preposition, Sentence, Gerund, Noun & Right Form of Verb',
              meta: `${englishStats.total} Qs`,
              icon: BookOpenCheck,
              progressPercent: englishStats.completion,
              onClick: () => onChangeFolder('english', { part: 'grammar', topic: null }),
            },
            {
              id: 'literature',
              kicker: 'Shelf Ready',
              title: 'Literature',
              subtitle: 'English Literature periods, authors & major works',
              meta: 'Empty',
              icon: BookText,
              onClick: () => onChangeFolder('english', { part: 'literature', topic: null }),
            },
          ],
        };
      }
      if (part === 'literature') {
        return {
          kicker: 'English · Literature',
          heading: 'English Literature',
          lead: 'Archive shelf ready for literary eras, poets, and major works.',
          breadcrumbs: [
            { label: 'Dashboard', onClick: () => onChangeScreen('home') },
            {
              label: 'English',
              onClick: () => onChangeFolder('english', { part: null, topic: null }),
            },
            { label: 'Literature' },
          ],
          onBack: () => onChangeFolder('english', { part: null, topic: null }),
          cards: [],
          emptyState: {
            title: 'Literature Shelf is Empty',
            body: 'No chapters have been added to English Literature yet. Grammar modules are ready whenever you want to practice.',
          },
        };
      }
      if (topic === null) {
        return {
          kicker: 'English · Grammar',
          heading: 'Grammar',
          lead: 'Select a topic to open study notes, MCQ practice, core rules, or practice quiz.',
          breadcrumbs: [
            { label: 'Dashboard', onClick: () => onChangeScreen('home') },
            {
              label: 'English',
              onClick: () => onChangeFolder('english', { part: null, topic: null }),
            },
            { label: 'Grammar' },
          ],
          onBack: () => onChangeFolder('english', { part: null, topic: null }),
          cards: ENGLISH_GRAMMAR_MODULES.map((m) => ({
            id: m.id,
            kicker: m.source,
            title: m.title,
            subtitle: m.subtitle,
            meta: `${statsByQuiz[m.id].answered}/${m.totalQuestions} Qs`,
            icon:
              m.id === 'gerund-participle' ||
              m.id === 'noun-determiner-article-number' ||
              m.id === 'right-form-of-verb'
                ? Layers
                : m.id === 'sentence'
                  ? FileText
                  : BookOpenCheck,
            progressPercent: statsByQuiz[m.id].completion,
            onClick: () => onChangeFolder('english', { part: 'grammar', topic: m.id }),
          })),
        };
      }
      const mod =
        ENGLISH_GRAMMAR_MODULES.find((m) => m.id === topic) ?? ENGLISH_GRAMMAR_MODULES[0];
      return {
        kicker: `English · ${mod.source}`,
        heading: mod.title,
        lead: mod.subtitle,
        breadcrumbs: [
          { label: 'Dashboard', onClick: () => onChangeScreen('home') },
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
        cards: buildTopicActionCards(mod),
      };
    }

    if (activeScreen === 'bangla') {
      const { part, topic } = folderPath;
      const sandhiMod = BANGLA_BEKORON_MODULES[0];
      if (part === null) {
        return {
          kicker: 'বাংলা সংগ্রহ',
          heading: 'Bangla (বাংলা)',
          lead: 'ব্যাকরণ বা সাহিত্য নির্বাচন করে পড়াশোনা শুরু করুন।',
          breadcrumbs: [
            { label: 'Dashboard', onClick: () => onChangeScreen('home') },
            { label: 'Bangla' },
          ],
          onBack: () => onChangeScreen('home'),
          cards: [
            {
              id: 'bekoron',
              kicker: '1 Chapter + বোর্ড বই',
              title: 'বাংলা ব্যাকরণ (Bekoron)',
              subtitle: 'সন্ধি পূর্ণাঙ্গ লেকচার, নবম-দশম বোর্ড বই (২০১২), মূল সূত্র ও ২১৬ প্রশ্ন',
              meta: `${sandhiMod.totalQuestions} Qs`,
              icon: BookOpen,
              progressPercent: banglaStats.completion,
              onClick: () => onChangeFolder('bangla', { part: 'bekoron', topic: null }),
            },
            {
              id: 'sahitto',
              kicker: 'P2A বাংলা সাহিত্য',
              title: 'বাংলা সাহিত্য (Sahitto)',
              subtitle: 'শর্টকাট টেকনিক, উৎসর্গ, জন্মস্থান ও সম-নাম',
              meta: '1 Lecture',
              icon: BookText,
              onClick: () => onChangeFolder('bangla', { part: 'sahitto', topic: null }),
            },
          ],
        };
      }
      if (part === 'sahitto') {
        return {
          kicker: 'বাংলা · সাহিত্য',
          heading: 'বাংলা সাহিত্য',
          lead: 'P2A বাংলা সাহিত্য সিলেবাস অনুযায়ী শর্টকাট টেকনিক ও মনে রাখার সূত্র।',
          breadcrumbs: [
            { label: 'Dashboard', onClick: () => onChangeScreen('home') },
            {
              label: 'Bangla',
              onClick: () => onChangeFolder('bangla', { part: null, topic: null }),
            },
            { label: 'বাংলা সাহিত্য' },
          ],
          onBack: () => onChangeFolder('bangla', { part: null, topic: null }),
          cards: [
            {
              id: 'sahitto-shortcut',
              kicker: 'P2A বাংলা সাহিত্য · PDF সূত্র',
              title: 'শর্টকাট টেকনিক · P2A বাংলা সাহিত্য',
              subtitle: 'রবীন্দ্রনাথ, নজরুল, শরৎ, দীনবন্ধু, মীর মশাররফ, জসীম, উৎসর্গ, জন্মস্থান ও প্রায় একই নাম',
              meta: 'Lecture',
              icon: BookText,
              onClick: () => onOpenViewer({ kind: 'sahitto-shortcut' }),
            },
          ],
        };
      }
      if (topic === null) {
        return {
          kicker: 'বাংলা · ব্যাকরণ',
          heading: 'বাংলা ব্যাকরণ',
          lead: 'অধ্যায় বেছে নিন।',
          breadcrumbs: [
            { label: 'Dashboard', onClick: () => onChangeScreen('home') },
            {
              label: 'Bangla',
              onClick: () => onChangeFolder('bangla', { part: null, topic: null }),
            },
            { label: 'বাংলা ব্যাকরণ' },
          ],
          onBack: () => onChangeFolder('bangla', { part: null, topic: null }),
          cards: [
            {
              id: sandhiMod.id,
              kicker: sandhiMod.source,
              title: sandhiMod.title,
              subtitle: sandhiMod.subtitle,
              meta: `${statsByQuiz.sandhi.answered}/${sandhiMod.totalQuestions} Qs`,
              icon: BookOpen,
              progressPercent: statsByQuiz.sandhi.completion,
              onClick: () => onChangeFolder('bangla', { part: 'bekoron', topic: sandhiMod.id }),
            },
          ],
        };
      }
      return {
        kicker: `বাংলা ব্যাকরণ · ${sandhiMod.source}`,
        heading: sandhiMod.title,
        lead: sandhiMod.subtitle,
        breadcrumbs: [
          { label: 'Dashboard', onClick: () => onChangeScreen('home') },
          {
            label: 'Bangla',
            onClick: () => onChangeFolder('bangla', { part: null, topic: null }),
          },
          {
            label: 'বাংলা ব্যাকরণ',
            onClick: () => onChangeFolder('bangla', { part: 'bekoron', topic: null }),
          },
          { label: 'সন্ধি' },
        ],
        onBack: () => onChangeFolder('bangla', { part: 'bekoron', topic: null }),
        topicBanner: { mod: sandhiMod, stats: statsByQuiz[sandhiMod.id] },
        cards: buildTopicActionCards(sandhiMod),
      };
    }

    if (activeScreen === 'math') {
      const { part, topic } = folderPath;
      const usualStats = sumProgress(MATH_MODULES, statsByQuiz);
      const p2aMathStats = sumProgress(MATH_P2A_MODULES, statsByQuiz);
      const generalStats = sumProgress([...MATH_MODULES, ...MATH_P2A_MODULES], statsByQuiz);
      const bankMod = BANK_MATH_MODULES[0];
      if (part === null) {
        return {
          kicker: 'Quantitative Collection',
          heading: 'Math & Bank Math',
          lead: 'Browse General Math (Regular Chapters & P2A Topic-Wise) or Bank Math working tools.',
          breadcrumbs: [
            { label: 'Dashboard', onClick: () => onChangeScreen('home') },
            { label: 'Math' },
          ],
          onBack: () => onChangeScreen('home'),
          cards: [
            {
              id: 'math',
              kicker: '2 Parts · Regular & P2A',
              title: 'Math (সাধারণ গণিত)',
              subtitle: 'নিয়মিত অধ্যায় (সূচক, লগারিদম, সরল সমীকরণ) ও P2A টপিকভিত্তিক গণিত',
              meta: `${generalStats.total} Qs`,
              icon: Calculator,
              progressPercent: generalStats.completion,
              onClick: () => onChangeFolder('math', { part: 'math', topic: null }),
            },
            {
              id: 'bank-math',
              kicker: '1 Chapter',
              title: 'Bank Math',
              subtitle: 'Exponent Working Tools, IBA, BIBM, FBS & Arts Faculty analysis',
              meta: `${bankMod.totalQuestions} Qs`,
              icon: Landmark,
              progressPercent: statsByQuiz['bank-math-exponent'].completion,
              onClick: () => onChangeFolder('math', { part: 'bank-math', topic: null }),
            },
          ],
        };
      }
      if (part === 'math') {
        return {
          kicker: 'Math · সাধারণ গণিত',
          heading: 'Math (সাধারণ গণিত)',
          lead: '২টি অংশ: নিয়মিত অধ্যায়সমূহ এবং P2A টপিকভিত্তিক নির্বাচিত গণিত।',
          breadcrumbs: [
            { label: 'Dashboard', onClick: () => onChangeScreen('home') },
            {
              label: 'Math',
              onClick: () => onChangeFolder('math', { part: null, topic: null }),
            },
            { label: 'সাধারণ গণিত' },
          ],
          onBack: () => onChangeFolder('math', { part: null, topic: null }),
          cards: [
            {
              id: 'math-usual',
              kicker: `${MATH_MODULES.length} Chapters`,
              title: 'Regular Chapters (নিয়মিত অধ্যায়)',
              subtitle: 'সূচক, লগারিদম ও সরল সমীকরণ — সূত্র, MCQ ও কুইজ',
              meta: `${usualStats.answered}/${usualStats.total} Qs`,
              icon: Calculator,
              progressPercent: usualStats.completion,
              onClick: () => onChangeFolder('math', { part: 'math-usual', topic: null }),
            },
            {
              id: 'math-p2a',
              kicker: `${MATH_P2A_MODULES.length} Topic · P2A Selected`,
              title: 'P2A Topic-Wise (P2A টপিকভিত্তিক গণিত)',
              subtitle: "শতকরা (Percentage) — Khairul's থেকে কেবল P2A সিলেবাসভুক্ত অঙ্ক",
              meta: `${p2aMathStats.answered}/${p2aMathStats.total} Qs`,
              icon: Calculator,
              progressPercent: p2aMathStats.completion,
              onClick: () => onChangeFolder('math', { part: 'math-p2a', topic: null }),
            },
          ],
        };
      }
      const isGeneralSub = part === 'math-usual' || part === 'math-p2a';
      const partModules =
        part === 'math-p2a'
          ? MATH_P2A_MODULES
          : part === 'math-usual'
            ? MATH_MODULES
            : BANK_MATH_MODULES;
      const partLabel =
        part === 'math-p2a'
          ? 'P2A টপিকভিত্তিক'
          : part === 'math-usual'
            ? 'নিয়মিত অধ্যায়'
            : 'Bank Math';

      if (topic === null) {
        return {
          kicker: `Math · ${partLabel}`,
          heading: partLabel,
          lead: 'Select a chapter to open its lecture, MCQ study, core formulas, or quiz.',
          breadcrumbs: [
            { label: 'Dashboard', onClick: () => onChangeScreen('home') },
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
            { label: partLabel },
          ],
          onBack: () =>
            onChangeFolder('math', { part: isGeneralSub ? 'math' : null, topic: null }),
          cards: partModules.map((m) => ({
            id: m.id,
            kicker: m.source,
            title: m.title,
            subtitle: m.subtitle,
            meta: `${statsByQuiz[m.id].answered}/${m.totalQuestions} Qs`,
            icon: isGeneralSub ? Calculator : Landmark,
            progressPercent: statsByQuiz[m.id].completion,
            onClick: () => onChangeFolder('math', { part, topic: m.id }),
          })),
        };
      }
      const activeMod = partModules.find((m) => m.id === topic) ?? partModules[0];
      return {
        kicker: `${partLabel} · ${activeMod.source}`,
        heading: activeMod.title,
        lead: activeMod.subtitle,
        breadcrumbs: [
          { label: 'Dashboard', onClick: () => onChangeScreen('home') },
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
            label: partLabel,
            onClick: () => onChangeFolder('math', { part, topic: null }),
          },
          { label: activeMod.shortTitle },
        ],
        onBack: () => onChangeFolder('math', { part, topic: null }),
        topicBanner: { mod: activeMod, stats: statsByQuiz[activeMod.id] },
        cards: buildTopicActionCards(activeMod),
      };
    }

    const chapterId = folderPath.topic ?? folderPath.part;
    if (!chapterId) {
      return {
        kicker: 'Reasoning Collection',
        heading: 'Mental Ability',
        lead: 'Practice cipher patterns and family-tree deductions.',
        breadcrumbs: [
          { label: 'Dashboard', onClick: () => onChangeScreen('home') },
          { label: 'Mental Ability' },
        ],
        onBack: () => onChangeScreen('home'),
        cards: MENTAL_ABILITY_MODULES.map((m) => ({
          id: m.id,
          kicker: m.source,
          title: m.title,
          subtitle: m.subtitle,
          meta: `${statsByQuiz[m.id].answered}/${m.totalQuestions} Qs`,
          icon: m.id === 'mental-coding' ? Binary : Users,
          progressPercent: statsByQuiz[m.id].completion,
          onClick: () => onChangeFolder('mental', { part: m.id, topic: m.id }),
        })),
      };
    }
    const chapterMod =
      MENTAL_ABILITY_MODULES.find((m) => m.id === chapterId) ?? MENTAL_ABILITY_MODULES[0];
    return {
      kicker: `Mental Ability · ${chapterMod.source}`,
      heading: chapterMod.title,
      lead: chapterMod.subtitle,
      breadcrumbs: [
        { label: 'Dashboard', onClick: () => onChangeScreen('home') },
        {
          label: 'Mental Ability',
          onClick: () => onChangeFolder('mental', { part: null, topic: null }),
        },
        { label: chapterMod.shortTitle },
      ],
      onBack: () => onChangeFolder('mental', { part: null, topic: null }),
      topicBanner: { mod: chapterMod, stats: statsByQuiz[chapterMod.id] },
      cards: buildTopicActionCards(chapterMod),
    };
  }, [
    activeScreen,
    banglaStats.completion,
    englishStats.completion,
    englishStats.total,
    folderBySubject,
    onChangeFolder,
    onChangeScreen,
    onOpenViewer,
    onSyncStats,
    statsByQuiz,
  ]);

  const isInsideDeep =
    (activeScreen === 'p2a' && p2aSubjectId !== null) ||
    (activeScreen === 'exam' && selectedModelTestNumber !== null) ||
    (activeScreen === 'prev-bcs' && selectedPreviousBcsExamId !== null) ||
    (activeScreen === 'games' && selectedGame !== null);

  if (activeViewer) {
    let viewerNode: React.ReactNode = null;
    if (activeViewer.kind === 'book-2012') {
      viewerNode = (
        <BanglaBook2012Viewer
          onBack={() => {
            onSyncStats();
            onOpenViewer(null);
          }}
          isDarkActive={isDarkActive}
          onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
        />
      );
    } else if (activeViewer.kind === 'sahitto-shortcut') {
      viewerNode = (
        <BanglaSahittoLectureViewer
          onBack={() => onOpenViewer(null)}
          isDarkActive={isDarkActive}
          onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
        />
      );
    } else if (activeViewer.kind === 'lecture') {
      if (activeViewer.quizId === 'gerund-participle') {
        viewerNode = (
          <GerundLectureViewer
            onBack={() => onOpenViewer(null)}
            onOpenStudy={() => onOpenViewer({ kind: 'study', quizId: 'gerund-participle' })}
            onStartQuiz={() => {
              onSyncStats();
              onOpenViewer({ kind: 'quiz', quizId: 'gerund-participle' });
            }}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        );
      } else if (activeViewer.quizId === 'noun-determiner-article-number') {
        viewerNode = (
          <NounLectureViewer
            onBack={() => onOpenViewer(null)}
            onOpenStudy={() =>
              onOpenViewer({ kind: 'study', quizId: 'noun-determiner-article-number' })
            }
            onStartQuiz={() => {
              onSyncStats();
              onOpenViewer({ kind: 'quiz', quizId: 'noun-determiner-article-number' });
            }}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        );
      } else if (activeViewer.quizId === 'right-form-of-verb') {
        viewerNode = (
          <RightFormOfVerbLectureViewer
            onBack={() => onOpenViewer(null)}
            onOpenStudy={() => onOpenViewer({ kind: 'study', quizId: 'right-form-of-verb' })}
            onStartQuiz={() => {
              onSyncStats();
              onOpenViewer({ kind: 'quiz', quizId: 'right-form-of-verb' });
            }}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        );
      } else if (activeViewer.quizId === 'sandhi') {
        viewerNode = (
          <SandhiLectureViewer
            onBack={() => onOpenViewer(null)}
            onStartQuiz={() => {
              onSyncStats();
              onOpenViewer({ kind: 'quiz', quizId: 'sandhi' });
            }}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        );
      } else {
        viewerNode = (
          <MathLectureViewer
            variant={
              activeViewer.quizId === 'math-exponent'
                ? 'math'
                : activeViewer.quizId === 'math-logarithm'
                  ? 'logarithm'
                  : activeViewer.quizId === 'math-simple-equation'
                    ? 'simple-equation'
                    : activeViewer.quizId === 'math-percentage'
                      ? 'percentage'
                      : activeViewer.quizId === 'math-percentage-p2a'
                        ? 'percentage-p2a'
                        : activeViewer.quizId === 'math-exponent-p2a'
                          ? 'exponent-p2a'
                          : activeViewer.quizId === 'math-logarithm-p2a'
                            ? 'logarithm-p2a'
                            : activeViewer.quizId === 'math-simple-equation-p2a'
                              ? 'simple-equation-p2a'
                              : 'bank-math'
            }
            onBack={() => onOpenViewer(null)}
            onStartQuiz={() => {
              onSyncStats();
              onOpenViewer({ kind: 'quiz', quizId: activeViewer.quizId });
            }}
            isDarkActive={isDarkActive}
            onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
          />
        );
      }
    } else {
      const mod = ALL_QUIZ_MODULES.find((m) => m.id === activeViewer.quizId)!;
      if (activeViewer.kind === 'study') {
        viewerNode = (
          <McqStudyViewer
            topic={mod.id}
            title={mod.title}
            subtitle={`${mod.source} · ${mod.totalQuestions} MCQs`}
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
      } else if (activeViewer.kind === 'bcs') {
        viewerNode = (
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
      } else if (activeViewer.kind === 'bcs-quiz') {
        viewerNode = (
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
      } else if (activeViewer.kind === 'core') {
        const modeLabel =
          mod.subject === 'math'
            ? 'Core Formulas'
            : mod.subject === 'mental-ability'
              ? 'Core Patterns'
              : mod.subject === 'bangla'
                ? 'মূল সূত্র'
                : 'Core Rules';
        viewerNode = (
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
      } else if (mod.id === 'preposition' || mod.id === 'sentence' || mod.id === 'sandhi') {
        viewerNode = (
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
      } else {
        viewerNode = (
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
    }

    return (
      <div className="relative min-h-dvh">
        <MatrixRainCanvas isDarkActive={isDarkActive} subtle />
        <div className="relative z-10">{viewerNode}</div>
      </div>
    );
  }

  const sidebarGeneral: {
    id: MatrixScreen;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Dashboard', icon: Home },
    { id: 'english', label: 'English', icon: BookOpenCheck },
    { id: 'bangla', label: 'Bangla', icon: BookOpen },
    { id: 'math', label: 'Math', icon: Calculator },
    { id: 'mental', label: 'Mental Ability', icon: Brain },
  ];

  const sidebarOthers: {
    id: MatrixScreen;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'exam', label: 'Model Test 100', icon: ClipboardCheck },
    { id: 'prev-bcs', label: 'Previous BCS', icon: Landmark },
    { id: 'p2a', label: 'P2A Suggestion', icon: ListOrdered },
    { id: 'games', label: 'Games', icon: Gamepad2 },
    { id: 'progress', label: 'Progress', icon: BarChart3 },
    { id: 'developer', label: 'Settings', icon: Settings },
  ];

  const topTabs: { id: MatrixScreen; label: string }[] = [
    { id: 'home', label: 'All' },
    { id: 'english', label: 'English' },
    { id: 'bangla', label: 'Bangla' },
    { id: 'math', label: 'Math' },
    { id: 'mental', label: 'Mental' },
    { id: 'exam', label: 'Model 100' },
    { id: 'prev-bcs', label: 'BCS Papers' },
    { id: 'games', label: 'Games' },
  ];

  const mobileDockItems: {
    id: MatrixScreen;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'english', label: 'Eng', icon: BookOpenCheck },
    { id: 'bangla', label: 'Ban', icon: BookOpen },
    { id: 'math', label: 'Math', icon: Calculator },
    { id: 'mental', label: 'IQ', icon: Brain },
    { id: 'exam', label: 'Exam', icon: ClipboardCheck },
    { id: 'prev-bcs', label: 'BCS', icon: Landmark },
    { id: 'p2a', label: 'P2A', icon: ListOrdered },
    { id: 'games', label: 'Games', icon: Gamepad2 },
    { id: 'progress', label: 'Stats', icon: BarChart3 },
    { id: 'developer', label: 'Settings', icon: Settings },
  ];

  const handleScreenTap = (next: MatrixScreen) => {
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

  return (
    <div className="matrix-shell relative flex min-h-dvh w-full overflow-x-hidden pt-safe px-safe">
      <MatrixRainCanvas isDarkActive={isDarkActive} subtle={isInsideDeep} />

      <div
        className={`relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 gap-5 ${
          isInsideDeep ? '' : 'px-3.5 py-3.5 sm:px-6 sm:py-5 lg:px-7 lg:py-6'
        }`}
      >
        {/* Desktop Matrix Terminal Sidebar Rail */}
        {!isInsideDeep && (
          <aside className="hidden lg:flex lg:w-[248px] lg:shrink-0 lg:flex-col">
            <div className="matrix-panel sticky top-6 flex flex-1 max-h-[calc(100dvh-3rem)] flex-col justify-between rounded-xl p-5">
              <div className="space-y-6">
                <button
                  type="button"
                  onClick={() => handleScreenTap('home')}
                  className="flex w-full items-center gap-3 rounded-lg px-1.5 py-1.5 text-left transition-colors hover:bg-[#057a2e]/10 dark:hover:bg-[#00ff41]/10"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#057a2e]/35 bg-[#057a2e]/10 text-[#057a2e] dark:border-[#00ff41]/45 dark:bg-[#00ff41]/10 dark:text-[#00ff41]">
                    <Terminal className="h-4.5 w-4.5" />
                  </span>
                  <span className="font-mono text-[17px] font-semibold tracking-tight text-[#072610] dark:text-[#dcffe3] whitespace-nowrap truncate">
                    Study
                  </span>
                </button>

                <nav aria-label="Matrix primary navigation" className="space-y-1">
                  <div className="px-3 pb-1 font-mono text-[11px] font-semibold tracking-wider text-[#2f6e3f] dark:text-[#5ecf77]">
                    Subjects
                  </div>
                  {sidebarGeneral.map((item) => {
                    const Icon = item.icon;
                    const active = activeScreen === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleScreenTap(item.id)}
                        className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors whitespace-nowrap ${
                          active
                            ? 'matrix-nav-active font-semibold'
                            : 'font-medium text-[#214f2d] hover:bg-[#057a2e]/8 hover:text-[#072610] dark:text-[#98dfb0] dark:hover:bg-[#00ff41]/10 dark:hover:text-[#e3ffea]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="mt-6 border-t border-[#b4d8be] pt-5 dark:border-[#00ff41]/20">
                <div className="px-3 pb-1.5 font-mono text-[11px] font-semibold tracking-wider text-[#2f6e3f] dark:text-[#5ecf77]">
                  Workspace
                </div>
                <div className="space-y-1">
                  {sidebarOthers.map((item) => {
                    const Icon = item.icon;
                    const active = activeScreen === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleScreenTap(item.id)}
                        className={`flex min-h-[40px] w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors whitespace-nowrap ${
                          active
                            ? 'matrix-nav-active font-semibold'
                            : 'font-medium text-[#214f2d] hover:bg-[#057a2e]/8 hover:text-[#072610] dark:text-[#98dfb0] dark:hover:bg-[#00ff41]/10 dark:hover:text-[#e3ffea]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Right Main Column */}
        <div className={`flex min-w-0 flex-1 flex-col ${isInsideDeep ? '' : 'pb-24 lg:pb-6'}`}>
          {!isInsideDeep && (
            <header className="mb-4 flex flex-wrap items-center justify-between gap-3 sm:mb-5">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleScreenTap('home')}
                  aria-label="Go to Dashboard"
                  className="matrix-panel flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#057a2e] dark:text-[#00ff41] lg:hidden"
                >
                  <Terminal className="h-4 w-4" />
                </button>

                <div
                  role="tablist"
                  aria-label="Subject switcher"
                  className="matrix-panel no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto rounded-lg p-1"
                >
                  {topTabs.map((tab) => {
                    const active = activeScreen === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleScreenTap(tab.id)}
                        className={`min-h-[36px] shrink-0 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap sm:text-[13px] ${
                          active
                            ? 'bg-[#057a2e] text-white dark:bg-[#00ff41] dark:text-[#020803]'
                            : 'text-[#214f2d] hover:text-[#072610] dark:text-[#98dfb0] dark:hover:text-[#e3ffea]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  aria-label="Search study materials"
                  className="matrix-panel flex min-h-[40px] items-center gap-2 rounded-lg px-3 text-xs font-medium text-[#214f2d] transition-colors hover:border-[#057a2e] dark:text-[#98dfb0] dark:hover:border-[#00ff41] sm:w-[190px] sm:px-4"
                >
                  <Search className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline truncate">Search...</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleScreenTap(activeScreen === 'progress' ? 'home' : 'progress')
                  }
                  aria-label="Study progress"
                  className={`flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 font-mono text-xs font-semibold tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    activeScreen === 'progress'
                      ? 'bg-[#057a2e] text-white dark:bg-[#00ff41] dark:text-[#020803]'
                      : 'matrix-panel text-[#072610] dark:text-[#dcffe3]'
                  }`}
                >
                  <Trophy className="h-3.5 w-3.5 shrink-0" />
                  <span>{overallPercent}%</span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
                  aria-label={isDarkActive ? 'Switch to light mode' : 'Switch to dark mode'}
                  className="matrix-panel flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[#057a2e] transition-colors hover:border-[#057a2e] dark:text-[#00ff41] dark:hover:border-[#00ff41]"
                >
                  {isDarkActive ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
              </div>
            </header>
          )}

          <main className="flex flex-1 flex-col">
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
              <div className="matrix-enter">
                <NokiaGamesSection
                  selectedGame={selectedGame}
                  onSelectGame={onSelectGame}
                  isDarkActive={isDarkActive}
                  onToggleTheme={() => onChangeTheme(isDarkActive ? 'light' : 'dark')}
                />
              </div>
            ) : activeScreen === 'progress' ? (
              <div className="matrix-enter">
                <ProgressView statsByQuiz={statsByQuiz} onJumpToQuiz={onJumpToQuiz} />
              </div>
            ) : activeScreen === 'developer' ? (
              <div className="matrix-enter">
                <DeveloperView
                  themeMode={themeMode}
                  onChangeTheme={onChangeTheme}
                  uiMode={uiMode}
                  onChangeUiMode={onChangeUiMode}
                  totalAnswered={totalAnswered}
                  totalQuestions={totalQuestions}
                />
              </div>
            ) : activeScreen === 'home' ? (
              <div className="matrix-enter grid flex-1 grid-cols-1 gap-4 md:grid-cols-12 md:gap-5">
                {/* Focal Construct Hero & Resume Session Card */}
                <div className="matrix-panel matrix-reticle relative overflow-hidden rounded-xl p-5 sm:p-6 md:col-span-12">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs font-medium text-[#057a2e] dark:text-[#00ff41]">
                        <span>The Construct</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {totalAnswered.toLocaleString()} / {totalQuestions.toLocaleString()} solved
                        </span>
                      </div>
                      <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#072610] sm:text-3xl dark:text-[#e6ffec] [text-wrap:balance]">
                        {continueModule.mod.title}
                      </h1>
                      <p className="mt-1 font-mono text-xs text-[#214f2d] dark:text-[#8be6a2] tabular-nums">
                        {continueModule.isBatch
                          ? `Active Session · Question ${continueModule.stats.activeBatchPos} of ${continueModule.stats.activeBatchTotal}`
                          : `${continueModule.stats.answered} completed · ${continueModule.stats.accuracy}% accuracy · ${continueModule.stats.remaining} remaining`}
                      </p>

                      {/* Overall Phosphor Mastery Track */}
                      <div className="mt-4 max-w-xl">
                        <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] font-medium text-[#214f2d] dark:text-[#84d99b]">
                          <span>Overall Progress</span>
                          <span className="matrix-phosphor-glow font-semibold text-[#057a2e] dark:text-[#00ff41] tabular-nums">
                            {overallPercent}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full border border-[#b4d8be] bg-[#e3efe5] dark:border-[#00ff41]/30 dark:bg-[#041207]">
                          <div
                            className="matrix-progress-fill h-full rounded-full transition-all duration-500"
                            style={{ width: `${Math.max(overallPercent, 2)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onSyncStats();
                          onOpenViewer({ kind: 'quiz', quizId: continueModule.mod.id });
                        }}
                        className="matrix-cta inline-flex min-h-[44px] items-center gap-2.5 rounded-lg px-5 py-2.5 text-sm font-bold transition-all whitespace-nowrap shrink-0"
                      >
                        <Play className="h-4 w-4 fill-current" />
                        <span>{continueModule.isBatch ? 'Resume Session' : 'Start Quiz'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleScreenTap('progress')}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#b4d8be] bg-[#f7fbf8] px-4 py-2.5 text-sm font-semibold text-[#072610] transition-colors hover:border-[#057a2e] dark:border-[#00ff41]/35 dark:bg-[#07160b] dark:text-[#dcffe3] dark:hover:border-[#00ff41] whitespace-nowrap shrink-0"
                      >
                        <BarChart3 className="h-4 w-4 text-[#057a2e] dark:text-[#00ff41]" />
                        <span>View Stats</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Primary Pair: English & Bangla */}
                <button
                  type="button"
                  onClick={() => handleScreenTap('english')}
                  className="matrix-card matrix-reticle group flex min-h-[205px] flex-col justify-between rounded-xl p-5 text-left sm:p-6 md:col-span-6"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-[#2f6e3f] dark:text-[#6fd988] tabular-nums">
                      01 · {ENGLISH_GRAMMAR_MODULES.length} Chapters · {englishStats.total} Qs
                    </span>
                    <ProgressRing percent={englishStats.completion} size={38} strokeWidth={3.5} />
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <div className="text-2xl font-bold tracking-tight text-[#072610] dark:text-[#e3ffea]">
                        English
                      </div>
                      <div className="mt-1 text-xs font-medium text-[#214f2d] dark:text-[#98dfb0]">
                        Preposition, Sentence, Gerund, Noun &amp; Right Form of Verb
                      </div>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#057a2e]/30 bg-[#057a2e]/10 text-[#057a2e] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:border-[#00ff41]/35 dark:bg-[#00ff41]/10 dark:text-[#00ff41]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleScreenTap('bangla')}
                  className="matrix-card matrix-reticle group flex min-h-[205px] flex-col justify-between rounded-xl p-5 text-left sm:p-6 md:col-span-6"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-[#2f6e3f] dark:text-[#6fd988] tabular-nums">
                      02 · সন্ধি + বোর্ড বই · {banglaStats.total} Qs
                    </span>
                    <ProgressRing percent={banglaStats.completion} size={38} strokeWidth={3.5} />
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <div className="text-2xl font-bold tracking-tight text-[#072610] dark:text-[#e3ffea]">
                        Bangla
                      </div>
                      <div className="mt-1 text-xs font-medium text-[#214f2d] dark:text-[#98dfb0]">
                        বাংলা ব্যাকরণ ও সাহিত্য
                      </div>
                    </div>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#057a2e]/30 bg-[#057a2e]/10 text-[#057a2e] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:border-[#00ff41]/35 dark:bg-[#00ff41]/10 dark:text-[#00ff41]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>

                {/* Bottom Trio: Math / Mental / P2A Guide */}
                <button
                  type="button"
                  onClick={() => handleScreenTap('math')}
                  className="matrix-card matrix-reticle group flex min-h-[185px] flex-col justify-between rounded-xl p-5 text-left md:col-span-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-[#2f6e3f] dark:text-[#6fd988] tabular-nums">
                      03 · {mathStats.total} Qs
                    </span>
                    <ProgressRing percent={mathStats.completion} size={34} strokeWidth={3.5} />
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <div className="text-xl font-bold tracking-tight text-[#072610] dark:text-[#e3ffea]">
                        Math
                      </div>
                      <div className="mt-0.5 text-xs font-medium text-[#214f2d] dark:text-[#98dfb0]">
                        সূচক, লগারিদম, সমীকরণ &amp; Bank
                      </div>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#057a2e]/30 bg-[#057a2e]/10 text-[#057a2e] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:border-[#00ff41]/35 dark:bg-[#00ff41]/10 dark:text-[#00ff41]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleScreenTap('mental')}
                  className="matrix-card matrix-reticle group flex min-h-[185px] flex-col justify-between rounded-xl p-5 text-left md:col-span-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-[#2f6e3f] dark:text-[#6fd988] tabular-nums">
                      04 · {mentalStats.total} Qs
                    </span>
                    <ProgressRing percent={mentalStats.completion} size={34} strokeWidth={3.5} />
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <div className="text-xl font-bold tracking-tight text-[#072610] dark:text-[#e3ffea]">
                        Mental Ability
                      </div>
                      <div className="mt-0.5 font-mono text-xs font-medium text-[#214f2d] dark:text-[#98dfb0] tabular-nums">
                        {mentalStats.completion}% done
                      </div>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#057a2e]/30 bg-[#057a2e]/10 text-[#057a2e] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:border-[#00ff41]/35 dark:bg-[#00ff41]/10 dark:text-[#00ff41]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleScreenTap('p2a')}
                  className="matrix-card matrix-reticle group flex min-h-[185px] flex-col justify-between rounded-xl p-5 text-left md:col-span-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-[#2f6e3f] dark:text-[#6fd988] tabular-nums">
                      05 · {P2A_SUBJECTS.length} Subjects · 200 Marks
                    </span>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#057a2e]/30 bg-[#057a2e]/10 text-[#057a2e] dark:border-[#00ff41]/35 dark:bg-[#00ff41]/10 dark:text-[#00ff41]">
                      <ListOrdered className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <div className="text-xl font-bold tracking-tight text-[#072610] dark:text-[#e3ffea]">
                        P2A Guide
                      </div>
                      <div className="mt-0.5 font-mono text-xs font-medium text-[#214f2d] dark:text-[#98dfb0] tabular-nums">
                        {P2A_TOTAL_CONCEPTS} concepts · {P2A_TOTAL_QUESTIONS} Qs
                      </div>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#057a2e]/30 bg-[#057a2e]/10 text-[#057a2e] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:border-[#00ff41]/35 dark:bg-[#00ff41]/10 dark:text-[#00ff41]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>

                {/* Full-Width Previous BCS Card */}
                <button
                  type="button"
                  onClick={() => handleScreenTap('prev-bcs')}
                  className="matrix-card matrix-reticle group flex flex-col justify-between gap-4 rounded-xl p-5 text-left sm:flex-row sm:items-center sm:p-6 md:col-span-12"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-lg border border-[#057a2e]/35 bg-[#057a2e]/10 text-[#057a2e] dark:border-[#00ff41]/40 dark:bg-[#00ff41]/12 dark:text-[#00ff41]">
                      <Landmark className="h-6 w-6" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-medium text-[#2f6e3f] dark:text-[#6fd988] tabular-nums">
                        06 · {PREVIOUS_BCS_EXAMS.length} Full Papers · 48th–51st BCS · {PREVIOUS_BCS_TOTAL_QUESTIONS} MCQs
                      </div>
                      <div className="mt-0.5 text-xl font-bold tracking-tight text-[#072610] dark:text-[#e3ffea]">
                        Previous BCS Questions
                      </div>
                      <p className="mt-0.5 text-xs text-[#214f2d] dark:text-[#98dfb0]">
                        Study &amp; Quiz modes · Original PDF preview · Step-by-step math solutions
                      </p>
                    </div>
                  </div>
                  <span className="matrix-cta inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-lg px-4 text-xs font-semibold sm:self-auto">
                    <span>Open Papers</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>

                {/* Full-Width Model Test 100 Card */}
                <button
                  type="button"
                  onClick={() => handleScreenTap('exam')}
                  className="matrix-card matrix-reticle group flex flex-col justify-between gap-4 rounded-xl p-5 text-left sm:flex-row sm:items-center sm:p-6 md:col-span-12"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-lg border border-[#057a2e]/35 bg-[#057a2e]/10 text-[#057a2e] dark:border-[#00ff41]/40 dark:bg-[#00ff41]/12 dark:text-[#00ff41]">
                      <ClipboardCheck className="h-6 w-6" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-medium text-[#2f6e3f] dark:text-[#6fd988] tabular-nums">
                        07 · Full Syllabus · {modelTestSummary.totalTests} Model Tests · {modelTestSummary.completed} completed
                      </div>
                      <div className="mt-0.5 text-xl font-bold tracking-tight text-[#072610] dark:text-[#e3ffea]">
                        100 Marks Model Test Series (Model Test 1, 2, 3...)
                      </div>
                      <p className="mt-0.5 text-xs text-[#214f2d] dark:text-[#98dfb0] tabular-nums">
                        Every topic included · Non-repeating unanswered Qs · {modelTestSummary.unansweredPool} left in pool
                      </p>
                    </div>
                  </div>
                  <span className="matrix-cta inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-lg px-4 text-xs font-semibold sm:self-auto">
                    <span>Open Tests</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>

                {/* Full-Width Nokia Arcade Games Card */}
                <button
                  type="button"
                  onClick={() => handleScreenTap('games')}
                  className="matrix-card matrix-reticle group flex flex-col justify-between gap-4 rounded-xl p-5 text-left sm:flex-row sm:items-center sm:p-6 md:col-span-12"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-lg border border-[#057a2e]/35 bg-[#057a2e]/10 text-[#057a2e] dark:border-[#00ff41]/40 dark:bg-[#00ff41]/12 dark:text-[#00ff41]">
                      <Gamepad2 className="h-6 w-6" />
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-medium text-[#2f6e3f] dark:text-[#6fd988] tabular-nums">
                        08 · Nokia Arcade · 8 Classic Games
                      </div>
                      <div className="mt-0.5 text-xl font-bold tracking-tight text-[#072610] dark:text-[#e3ffea]">
                        Classic Nokia Game Suite
                      </div>
                      <p className="mt-0.5 text-xs text-[#214f2d] dark:text-[#98dfb0]">
                        Snake II, Space Impact, Wall Breaker, Bounce, Rapid Roll, Bantumi, Pairs II &amp; Block Stack
                      </p>
                    </div>
                  </div>
                  <span className="matrix-cta inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-lg px-4 text-xs font-semibold sm:self-auto">
                    <span>Open Games</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>
              </div>
            ) : subjectContent ? (
              <div className="matrix-enter space-y-5">
                {/* Breadcrumb Bar */}
                <div className="matrix-panel flex flex-wrap items-center gap-2 rounded-lg px-3 py-2">
                  {subjectContent.onBack && (
                    <button
                      type="button"
                      onClick={subjectContent.onBack}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#b4d8be] bg-[#eff6f0] px-3 text-xs font-semibold text-[#072610] transition-colors hover:border-[#057a2e] dark:border-[#00ff41]/30 dark:bg-[#030a04] dark:text-[#dcffe3] dark:hover:border-[#00ff41] whitespace-nowrap shrink-0"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Back</span>
                    </button>
                  )}
                  <nav aria-label="Folder path" className="flex flex-wrap items-center gap-1 text-xs">
                    {subjectContent.breadcrumbs.map((seg, idx) => {
                      const isLast = idx === subjectContent.breadcrumbs.length - 1;
                      return (
                        <React.Fragment key={`${seg.label}-${idx}`}>
                          {idx > 0 && (
                            <ChevronRight className="h-3.5 w-3.5 text-[#2f6e3f] dark:text-[#5ecf77]" />
                          )}
                          {seg.onClick && !isLast ? (
                            <button
                              type="button"
                              onClick={seg.onClick}
                              className="rounded px-2 py-1 font-medium text-[#057a2e] hover:underline dark:text-[#00ff41] whitespace-nowrap"
                            >
                              {seg.label}
                            </button>
                          ) : (
                            <span
                              className={`px-2 py-1 whitespace-nowrap ${
                                isLast
                                  ? 'font-bold text-[#072610] dark:text-[#e3ffea]'
                                  : 'text-[#2f6e3f] dark:text-[#7de698]'
                              }`}
                            >
                              {seg.label}
                            </span>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </nav>
                </div>

                {/* Subject / Topic Header Card */}
                <div className="matrix-panel flex flex-col gap-4 rounded-xl p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-medium text-[#057a2e] dark:text-[#00ff41]">
                      {subjectContent.kicker}
                    </div>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#072610] sm:text-3xl dark:text-[#e3ffea] [text-wrap:balance]">
                      {subjectContent.heading}
                    </h1>
                    <p className="mt-1.5 max-w-2xl text-sm text-[#214f2d] dark:text-[#98dfb0]">
                      {subjectContent.lead}
                    </p>
                  </div>

                  {subjectContent.topicBanner && (
                    <div className="flex shrink-0 items-center gap-3.5 self-start rounded-lg border border-[#b4d8be] bg-[#eff6f0]/80 px-4 py-2.5 dark:border-[#00ff41]/30 dark:bg-[#030a04]/80 sm:self-auto">
                      <ProgressRing
                        percent={subjectContent.topicBanner.stats.completion}
                        size={44}
                        strokeWidth={4}
                      />
                      <div className="pr-1">
                        <div className="font-mono text-sm font-bold tabular-nums text-[#072610] dark:text-[#e3ffea]">
                          {subjectContent.topicBanner.stats.answered}/
                          {subjectContent.topicBanner.mod.totalQuestions}
                        </div>
                        <div className="font-mono text-[11px] font-medium tabular-nums text-[#2f6e3f] dark:text-[#7de698]">
                          {subjectContent.topicBanner.stats.accuracy}% acc ·{' '}
                          {subjectContent.topicBanner.stats.remaining} left
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Empty Shelf or Folder Action Cards */}
                {subjectContent.emptyState ? (
                  <div className="matrix-panel rounded-xl p-8 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-[#057a2e]/30 bg-[#057a2e]/10 text-[#057a2e] dark:border-[#00ff41]/35 dark:bg-[#00ff41]/10 dark:text-[#00ff41]">
                      <BookText className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-bold text-[#072610] dark:text-[#e3ffea]">
                      {subjectContent.emptyState.title}
                    </h2>
                    <p className="mx-auto mt-1.5 max-w-md text-sm text-[#214f2d] dark:text-[#98dfb0]">
                      {subjectContent.emptyState.body}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:gap-5">
                    {subjectContent.cards.map((card) => {
                      const Icon = card.icon;
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={card.onClick}
                          className={`matrix-card matrix-reticle group flex flex-col justify-between gap-5 rounded-xl p-5 text-left ${
                            card.highlight
                              ? 'ring-1 ring-[#057a2e]/55 dark:ring-[#00ff41]/65'
                              : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${
                                card.highlight
                                  ? 'bg-[#057a2e] text-white dark:bg-[#00ff41] dark:text-[#020803]'
                                  : 'border border-[#057a2e]/30 bg-[#057a2e]/10 text-[#057a2e] dark:border-[#00ff41]/35 dark:bg-[#00ff41]/10 dark:text-[#00ff41]'
                              }`}
                            >
                              <Icon className="h-5 w-5" />
                            </span>

                            <div className="flex items-center gap-2">
                              {typeof card.progressPercent === 'number' && (
                                <ProgressRing
                                  percent={card.progressPercent}
                                  size={34}
                                  strokeWidth={3.5}
                                />
                              )}
                              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#057a2e]/25 text-[#057a2e] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:border-[#00ff41]/30 dark:text-[#00ff41]">
                                <ArrowUpRight className="h-4 w-4" />
                              </span>
                            </div>
                          </div>

                          <div>
                            <div className="font-mono text-xs font-medium text-[#2f6e3f] dark:text-[#6fd988]">
                              {card.kicker} · {card.meta}
                            </div>
                            <h2 className="mt-1 text-lg font-bold tracking-tight text-[#072610] dark:text-[#e3ffea]">
                              {card.title}
                            </h2>
                            <p className="mt-1 text-xs leading-relaxed text-[#214f2d] dark:text-[#98dfb0]">
                              {card.subtitle}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : null}
          </main>
        </div>
      </div>

      {/* Mobile Bottom Bar */}
      {!isInsideDeep && (
        <nav
          aria-label="Mobile navigation"
          className="matrix-panel fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-lg rounded-xl p-1.5 pb-safe lg:hidden"
        >
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto overscroll-x-contain touch-pan-x snap-x">
            {mobileDockItems.map((item) => {
              const Icon = item.icon;
              const active = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleScreenTap(item.id)}
                  aria-label={item.label}
                  className={`flex min-h-[44px] min-w-[54px] shrink-0 snap-center items-center justify-center gap-1.5 rounded-lg px-3 transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#057a2e] text-white font-semibold dark:bg-[#00ff41] dark:text-[#020803]'
                      : 'text-[#214f2d] hover:bg-[#057a2e]/10 dark:text-[#98dfb0] dark:hover:bg-[#00ff41]/10'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span className="text-[11px] font-semibold">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      <StudioCommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onExecute={onQuickJump}
      />
    </div>
  );
};
