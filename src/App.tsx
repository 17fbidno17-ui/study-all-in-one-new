import React, { useCallback, useEffect, useRef, useState } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import {
  BarChart3,
  BookOpen,
  Brain,
  Calculator,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Gamepad2,
  Landmark,
  Languages,
  ListOrdered,
  Moon,
  Settings,
  Sun,
} from 'lucide-react';
import { AuraScreen, AuraWorkspace } from './components/AuraWorkspace';
import {
  BanglaPart,
  BanglaSection,
  BanglaSubView,
  BanglaTopicId,
} from './components/BanglaSection';
import { DeveloperView, ThemeMode, UiMode } from './components/DeveloperView';
import {
  EnglishPart,
  EnglishSection,
  EnglishSubView,
  EnglishTopicId,
} from './components/EnglishSection';
import {
  MathPart,
  MathSection,
  MathSubView,
  MathTopicId,
} from './components/MathSection';
import {
  MentalAbilitySection,
  MentalChapterId,
  MentalSubView,
} from './components/MentalAbilitySection';
import { LumiaScreen, LumiaWorkspace } from './components/LumiaWorkspace';
import { MatrixScreen, MatrixWorkspace } from './components/MatrixWorkspace';
import { ModelTestSection } from './components/ModelTestSection';
import { Nokia1100Screen, Nokia1100Workspace } from './components/Nokia1100Workspace';
import { Nokia2700Workspace, NokiaScreen } from './components/Nokia2700Workspace';
import { NokiaGameId, NokiaGamesSection } from './components/NokiaGamesSection';
import { OfflineIndicator } from './components/OfflineIndicator';
import { P2ASuggestionSection } from './components/P2ASuggestionSection';
import { PreviousBcsSection } from './components/PreviousBcsSection';
import { ProgressView } from './components/ProgressView';
import { PreviousBcsExam } from './data/previousBcsQuestions';
import { PS5Screen, PS5Workspace } from './components/PS5Workspace';
import { tryAutoFullscreen } from './components/QuizViewer';
import { StudioActionTarget } from './components/StudioCommandPalette';
import { StudioShell } from './components/StudioShell';
import {
  StudioActiveViewer,
  StudioFolderPath,
  StudioSubject,
  StudioWorkspace,
} from './components/StudioWorkspace';
import {
  ALL_QUIZ_MODULES,
  QuizId,
  QuizProgressStats,
  readQuizStats,
} from './data/quizzes';
import {
  initCloudSync,
  scheduleCloudSync,
  subscribeCloudRestore,
} from './lib/cloudSync';
import {
  ensureBrowserRootState,
  popTopBackOverlay,
  pushBrowserExitGuard,
  pushBrowserNavStep,
} from './lib/backNavigation';
import {
  playBackSound,
  playClickSound,
  playSelectSound,
  preloadUiAudio,
  unlockUiAudio,
} from './lib/uiSound';
import {
  isInstalledAppEnvironment,
  startInstalledDevicePresence,
} from './lib/userStats';

type AppTab =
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

const THEME_STORAGE_KEY = 'eng2nd_theme_mode';
const UI_MODE_STORAGE_KEY = 'eng2nd_ui_mode';

function statsFor(id: QuizId): QuizProgressStats {
  const mod = ALL_QUIZ_MODULES.find((m) => m.id === id)!;
  return readQuizStats(mod);
}

function computeAllStats(): Record<QuizId, QuizProgressStats> {
  return {
    preposition: statsFor('preposition'),
    sentence: statsFor('sentence'),
    'gerund-participle': statsFor('gerund-participle'),
    'noun-determiner-article-number': statsFor('noun-determiner-article-number'),
    'right-form-of-verb': statsFor('right-form-of-verb'),
    sandhi: statsFor('sandhi'),
    'math-exponent': statsFor('math-exponent'),
    'bank-math-exponent': statsFor('bank-math-exponent'),
    'math-logarithm': statsFor('math-logarithm'),
    'math-simple-equation': statsFor('math-simple-equation'),
    'math-percentage': statsFor('math-percentage'),
    'math-percentage-p2a': statsFor('math-percentage-p2a'),
    'math-exponent-p2a': statsFor('math-exponent-p2a'),
    'math-logarithm-p2a': statsFor('math-logarithm-p2a'),
    'math-simple-equation-p2a': statsFor('math-simple-equation-p2a'),
    'mental-coding': statsFor('mental-coding'),
    'mental-blood': statsFor('mental-blood'),
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('english');
  const [englishPart, setEnglishPart] = useState<EnglishPart>(null);
  const [englishTopic, setEnglishTopic] = useState<EnglishTopicId>(null);
  const [englishSubView, setEnglishSubView] = useState<EnglishSubView>('overview');

  const [banglaPart, setBanglaPart] = useState<BanglaPart>(null);
  const [banglaTopic, setBanglaTopic] = useState<BanglaTopicId>(null);
  const [banglaSubView, setBanglaSubView] = useState<BanglaSubView>('overview');

  const [mathPart, setMathPart] = useState<MathPart>(null);
  const [mathTopic, setMathTopic] = useState<MathTopicId>(null);
  const [mathSubView, setMathSubView] = useState<MathSubView>('overview');

  const [mentalChapter, setMentalChapter] = useState<MentalChapterId>(null);
  const [mentalSubView, setMentalSubView] = useState<MentalSubView>('overview');

  const [p2aSubjectId, setP2aSubjectId] = useState<string | null>(null);
  const [selectedModelTestNumber, setSelectedModelTestNumber] = useState<number | null>(null);
  const [selectedPreviousBcsExamId, setSelectedPreviousBcsExamId] = useState<
    PreviousBcsExam['id'] | null
  >(null);
  const [selectedGame, setSelectedGame] = useState<NokiaGameId | null>(null);

  const [statsByQuiz, setStatsByQuiz] = useState<Record<QuizId, QuizProgressStats>>(() =>
    computeAllStats()
  );
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'system';
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    return 'system';
  });
  const [uiMode, setUiMode] = useState<UiMode>(() => {
    if (typeof window === 'undefined') return 'classic';
    const saved = window.localStorage.getItem(UI_MODE_STORAGE_KEY);
    if (
      saved === 'studio' ||
      saved === 'ps5' ||
      saved === 'aura' ||
      saved === 'lumia' ||
      saved === 'nokia2700' ||
      saved === 'nokia1100' ||
      saved === 'matrix' ||
      saved === 'classic'
    ) {
      return saved;
    }
    return 'classic';
  });
  const [auraScreen, setAuraScreen] = useState<AuraScreen>('home');
  const [lumiaScreen, setLumiaScreen] = useState<LumiaScreen>('home');
  const [matrixScreen, setMatrixScreen] = useState<MatrixScreen>('home');
  const [nokiaScreen, setNokiaScreen] = useState<NokiaScreen>('menu');
  const [nokia1100Screen, setNokia1100Screen] = useState<Nokia1100Screen>('menu');
  const [ps5Screen, setPs5Screen] = useState<PS5Screen>('hub');
  const [ps5Subject, setPs5Subject] = useState<StudioSubject | null>(null);
  const [studioFolderBySubject, setStudioFolderBySubject] = useState<
    Record<StudioSubject, StudioFolderPath>
  >({
    english: { part: null, topic: null },
    bangla: { part: null, topic: null },
    math: { part: null, topic: null },
    mental: { part: null, topic: null },
  });
  const [studioActiveViewer, setStudioActiveViewer] =
    useState<StudioActiveViewer>(null);

  const [isDarkActive, setIsDarkActive] = useState(false);
  const [exitHintVisible, setExitHintVisible] = useState(false);
  const [swipeState, setSwipeState] = useState<{
    edge: 'left' | 'right';
    progress: number;
  } | null>(null);

  const exitHintTimerRef = useRef<number | null>(null);
  const lastRootBackPressRef = useRef<number>(0);

  const tabHistoryRef = useRef<AppTab[]>([]);
  const auraHistoryRef = useRef<AuraScreen[]>([]);
  const lumiaHistoryRef = useRef<LumiaScreen[]>([]);
  const matrixHistoryRef = useRef<MatrixScreen[]>([]);
  const nokiaHistoryRef = useRef<NokiaScreen[]>([]);
  const nokia1100HistoryRef = useRef<Nokia1100Screen[]>([]);
  const ps5HistoryRef = useRef<PS5Screen[]>([]);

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

  const showExitHintToast = useCallback(() => {
    setExitHintVisible(true);
    if (exitHintTimerRef.current !== null) {
      window.clearTimeout(exitHintTimerRef.current);
    }
    exitHintTimerRef.current = window.setTimeout(() => {
      setExitHintVisible(false);
      exitHintTimerRef.current = null;
    }, 2000);
  }, []);

  const syncStats = useCallback(() => {
    setStatsByQuiz(computeAllStats());
    scheduleCloudSync();
  }, []);

  useEffect(() => {
    initCloudSync();
    const stopPresence = startInstalledDevicePresence();
    const unsubRestore = subscribeCloudRestore(() => {
      setStatsByQuiz(computeAllStats());
      if (typeof window !== 'undefined') {
        const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
          setThemeMode(savedTheme);
        }
        const savedUi = window.localStorage.getItem(UI_MODE_STORAGE_KEY);
        if (
          savedUi === 'studio' ||
          savedUi === 'ps5' ||
          savedUi === 'aura' ||
          savedUi === 'lumia' ||
          savedUi === 'nokia2700' ||
          savedUi === 'nokia1100' ||
          savedUi === 'matrix' ||
          savedUi === 'classic'
        ) {
          setUiMode(savedUi);
        }
      }
    });
    return () => {
      stopPresence();
      unsubRestore();
    };
  }, []);

  const openTab = useCallback(
    (nextTab: AppTab) => {
      tryAutoFullscreen();
      if (nextTab === activeTab) {
        if (nextTab === 'english') {
          setEnglishSubView('overview');
          setEnglishTopic(null);
          setEnglishPart(null);
        } else if (nextTab === 'bangla') {
          setBanglaSubView('overview');
          setBanglaTopic(null);
          setBanglaPart(null);
        } else if (nextTab === 'math') {
          setMathSubView('overview');
          setMathTopic(null);
          setMathPart(null);
        } else if (nextTab === 'mental') {
          setMentalSubView('overview');
          setMentalChapter(null);
        } else if (nextTab === 'exam') {
          setSelectedModelTestNumber(null);
        } else if (nextTab === 'prev-bcs') {
          setSelectedPreviousBcsExamId(null);
        } else if (nextTab === 'p2a') {
          setP2aSubjectId(null);
        } else if (nextTab === 'games') {
          setSelectedGame(null);
        }
        return;
      }
      if (nextTab === 'english') {
        tabHistoryRef.current = [];
      } else {
        const stack = tabHistoryRef.current;
        if (stack[stack.length - 1] !== activeTab) {
          stack.push(activeTab);
        }
        pushBrowserNavStep(`tab:${nextTab}`);
      }
      setActiveTab(nextTab);
    },
    [activeTab]
  );

  const handleEnglishPart = useCallback(
    (next: EnglishPart) => {
      if (next !== null && englishPart === null) {
        pushBrowserNavStep(`englishPart:${next}`);
      }
      setEnglishPart(next);
    },
    [englishPart]
  );

  const handleEnglishTopic = useCallback(
    (next: EnglishTopicId) => {
      if (next !== null && englishTopic === null) {
        pushBrowserNavStep(`englishTopic:${next}`);
      }
      setEnglishTopic(next);
    },
    [englishTopic]
  );

  const openEnglishSubView = useCallback(
    (next: EnglishSubView) => {
      if (next !== 'overview') {
        tryAutoFullscreen();
        if (englishSubView === 'overview') {
          pushBrowserNavStep(`englishSub:${next}`);
        }
      }
      setEnglishSubView(next);
    },
    [englishSubView]
  );

  const handleBanglaPart = useCallback(
    (next: BanglaPart) => {
      if (next !== null && banglaPart === null) {
        pushBrowserNavStep(`banglaPart:${next}`);
      }
      setBanglaPart(next);
    },
    [banglaPart]
  );

  const handleBanglaTopic = useCallback(
    (next: BanglaTopicId) => {
      if (next !== null && banglaTopic === null) {
        pushBrowserNavStep(`banglaTopic:${next}`);
      }
      setBanglaTopic(next);
    },
    [banglaTopic]
  );

  const openBanglaSubView = useCallback(
    (next: BanglaSubView) => {
      if (next !== 'overview') {
        tryAutoFullscreen();
        if (banglaSubView === 'overview') {
          pushBrowserNavStep(`banglaSub:${next}`);
        }
      }
      setBanglaSubView(next);
    },
    [banglaSubView]
  );

  const handleMathPart = useCallback(
    (next: MathPart) => {
      if (next !== null && next !== mathPart) {
        pushBrowserNavStep(`mathPart:${next}`);
      }
      setMathPart(next);
    },
    [mathPart]
  );

  const handleMathTopic = useCallback(
    (next: MathTopicId) => {
      if (next !== null && mathTopic === null) {
        pushBrowserNavStep(`mathTopic:${next}`);
      }
      setMathTopic(next);
    },
    [mathTopic]
  );

  const openMathSubView = useCallback(
    (next: MathSubView) => {
      if (next !== 'overview') {
        tryAutoFullscreen();
        if (mathSubView === 'overview') {
          pushBrowserNavStep(`mathSub:${next}`);
        }
      }
      setMathSubView(next);
    },
    [mathSubView]
  );

  const handleMentalChapter = useCallback(
    (next: MentalChapterId) => {
      if (next !== null && mentalChapter === null) {
        pushBrowserNavStep(`mentalChapter:${next}`);
      }
      setMentalChapter(next);
    },
    [mentalChapter]
  );

  const openMentalSubView = useCallback(
    (next: MentalSubView) => {
      if (next !== 'overview') {
        tryAutoFullscreen();
        if (mentalSubView === 'overview') {
          pushBrowserNavStep(`mentalSub:${next}`);
        }
      }
      setMentalSubView(next);
    },
    [mentalSubView]
  );

  const openP2ASubject = useCallback(
    (nextId: string | null) => {
      if (nextId !== null) {
        tryAutoFullscreen();
        if (p2aSubjectId === null) {
          pushBrowserNavStep(`p2aSubject:${nextId}`);
        }
      }
      setP2aSubjectId(nextId);
    },
    [p2aSubjectId]
  );

  const openModelTestNumber = useCallback(
    (nextNumber: number | null) => {
      if (nextNumber !== null) {
        tryAutoFullscreen();
        if (selectedModelTestNumber === null) {
          pushBrowserNavStep(`modelTest:${nextNumber}`);
        }
      }
      setSelectedModelTestNumber(nextNumber);
    },
    [selectedModelTestNumber]
  );

  const openPreviousBcsExamId = useCallback(
    (nextExamId: PreviousBcsExam['id'] | null) => {
      if (nextExamId !== null) {
        tryAutoFullscreen();
        if (selectedPreviousBcsExamId === null) {
          pushBrowserNavStep(`prevBcsExam:${nextExamId}`);
        }
      }
      setSelectedPreviousBcsExamId(nextExamId);
    },
    [selectedPreviousBcsExamId]
  );

  const openGame = useCallback(
    (nextGame: NokiaGameId | null) => {
      if (nextGame !== null) {
        tryAutoFullscreen();
        if (selectedGame === null) {
          pushBrowserNavStep(`game:${nextGame}`);
        }
      }
      setSelectedGame(nextGame);
    },
    [selectedGame]
  );

  useEffect(() => {
    const onFirstTap = () => {
      tryAutoFullscreen();
    };
    window.addEventListener('pointerup', onFirstTap, { once: true, capture: true });
    return () => window.removeEventListener('pointerup', onFirstTap, { capture: true });
  }, []);

  const stepBackOneLevel = useCallback((): boolean => {
    syncStats();

    if (popTopBackOverlay()) {
      return true;
    }

    if (uiMode === 'aura') {
      if (studioActiveViewer !== null) {
        setStudioActiveViewer(null);
        return true;
      }
      if (auraScreen === 'exam' && selectedModelTestNumber !== null) {
        setSelectedModelTestNumber(null);
        return true;
      }
      if (auraScreen === 'prev-bcs' && selectedPreviousBcsExamId !== null) {
        setSelectedPreviousBcsExamId(null);
        return true;
      }
      if (auraScreen === 'p2a' && p2aSubjectId !== null) {
        setP2aSubjectId(null);
        return true;
      }
      if (auraScreen === 'games' && selectedGame !== null) {
        setSelectedGame(null);
        return true;
      }
      if (
        auraScreen === 'english' ||
        auraScreen === 'bangla' ||
        auraScreen === 'math' ||
        auraScreen === 'mental'
      ) {
        const cur = studioFolderBySubject[auraScreen];
        if (auraScreen === 'mental') {
          if (cur.part !== null || cur.topic !== null) {
            setStudioFolderBySubject((prev) => ({
              ...prev,
              mental: { part: null, topic: null },
            }));
            return true;
          }
          setAuraScreen(auraHistoryRef.current.pop() ?? 'home');
          return true;
        }
        if (cur.topic !== null) {
          setStudioFolderBySubject((prev) => ({
            ...prev,
            [auraScreen]: { part: cur.part, topic: null },
          }));
          return true;
        }
        if (cur.part !== null) {
          const backPart =
            auraScreen === 'math' && (cur.part === 'math-usual' || cur.part === 'math-p2a')
              ? 'math'
              : null;
          setStudioFolderBySubject((prev) => ({
            ...prev,
            [auraScreen]: { part: backPart, topic: null },
          }));
          return true;
        }
        setAuraScreen(auraHistoryRef.current.pop() ?? 'home');
        return true;
      }
      if (auraScreen !== 'home') {
        setAuraScreen(auraHistoryRef.current.pop() ?? 'home');
        return true;
      }
      return false;
    }

    if (uiMode === 'lumia') {
      if (studioActiveViewer !== null) {
        setStudioActiveViewer(null);
        return true;
      }
      if (lumiaScreen === 'exam' && selectedModelTestNumber !== null) {
        setSelectedModelTestNumber(null);
        return true;
      }
      if (lumiaScreen === 'prev-bcs' && selectedPreviousBcsExamId !== null) {
        setSelectedPreviousBcsExamId(null);
        return true;
      }
      if (lumiaScreen === 'p2a' && p2aSubjectId !== null) {
        setP2aSubjectId(null);
        return true;
      }
      if (lumiaScreen === 'games' && selectedGame !== null) {
        setSelectedGame(null);
        return true;
      }
      if (
        lumiaScreen === 'english' ||
        lumiaScreen === 'bangla' ||
        lumiaScreen === 'math' ||
        lumiaScreen === 'mental'
      ) {
        const cur = studioFolderBySubject[lumiaScreen];
        if (lumiaScreen === 'mental') {
          if (cur.part !== null || cur.topic !== null) {
            setStudioFolderBySubject((prev) => ({
              ...prev,
              mental: { part: null, topic: null },
            }));
            return true;
          }
          setLumiaScreen(lumiaHistoryRef.current.pop() ?? 'home');
          return true;
        }
        if (cur.topic !== null) {
          setStudioFolderBySubject((prev) => ({
            ...prev,
            [lumiaScreen]: { part: cur.part, topic: null },
          }));
          return true;
        }
        if (cur.part !== null) {
          const backPart =
            lumiaScreen === 'math' && (cur.part === 'math-usual' || cur.part === 'math-p2a')
              ? 'math'
              : null;
          setStudioFolderBySubject((prev) => ({
            ...prev,
            [lumiaScreen]: { part: backPart, topic: null },
          }));
          return true;
        }
        setLumiaScreen(lumiaHistoryRef.current.pop() ?? 'home');
        return true;
      }
      if (lumiaScreen !== 'home') {
        setLumiaScreen(lumiaHistoryRef.current.pop() ?? 'home');
        return true;
      }
      return false;
    }

    if (uiMode === 'matrix') {
      if (studioActiveViewer !== null) {
        setStudioActiveViewer(null);
        return true;
      }
      if (matrixScreen === 'exam' && selectedModelTestNumber !== null) {
        setSelectedModelTestNumber(null);
        return true;
      }
      if (matrixScreen === 'prev-bcs' && selectedPreviousBcsExamId !== null) {
        setSelectedPreviousBcsExamId(null);
        return true;
      }
      if (matrixScreen === 'p2a' && p2aSubjectId !== null) {
        setP2aSubjectId(null);
        return true;
      }
      if (matrixScreen === 'games' && selectedGame !== null) {
        setSelectedGame(null);
        return true;
      }
      if (
        matrixScreen === 'english' ||
        matrixScreen === 'bangla' ||
        matrixScreen === 'math' ||
        matrixScreen === 'mental'
      ) {
        const cur = studioFolderBySubject[matrixScreen];
        if (matrixScreen === 'mental') {
          if (cur.part !== null || cur.topic !== null) {
            setStudioFolderBySubject((prev) => ({
              ...prev,
              mental: { part: null, topic: null },
            }));
            return true;
          }
          setMatrixScreen(matrixHistoryRef.current.pop() ?? 'home');
          return true;
        }
        if (cur.topic !== null) {
          setStudioFolderBySubject((prev) => ({
            ...prev,
            [matrixScreen]: { part: cur.part, topic: null },
          }));
          return true;
        }
        if (cur.part !== null) {
          const backPart =
            matrixScreen === 'math' && (cur.part === 'math-usual' || cur.part === 'math-p2a')
              ? 'math'
              : null;
          setStudioFolderBySubject((prev) => ({
            ...prev,
            [matrixScreen]: { part: backPart, topic: null },
          }));
          return true;
        }
        setMatrixScreen(matrixHistoryRef.current.pop() ?? 'home');
        return true;
      }
      if (matrixScreen !== 'home') {
        setMatrixScreen(matrixHistoryRef.current.pop() ?? 'home');
        return true;
      }
      return false;
    }

    if (uiMode === 'nokia1100') {
      if (studioActiveViewer !== null) {
        setStudioActiveViewer(null);
        return true;
      }
      if (nokia1100Screen === 'exam' && selectedModelTestNumber !== null) {
        setSelectedModelTestNumber(null);
        return true;
      }
      if (nokia1100Screen === 'prev-bcs' && selectedPreviousBcsExamId !== null) {
        setSelectedPreviousBcsExamId(null);
        return true;
      }
      if (nokia1100Screen === 'p2a' && p2aSubjectId !== null) {
        setP2aSubjectId(null);
        return true;
      }
      if (nokia1100Screen === 'games' && selectedGame !== null) {
        setSelectedGame(null);
        return true;
      }
      if (
        nokia1100Screen === 'english' ||
        nokia1100Screen === 'bangla' ||
        nokia1100Screen === 'math' ||
        nokia1100Screen === 'mental'
      ) {
        const cur = studioFolderBySubject[nokia1100Screen];
        if (nokia1100Screen === 'mental') {
          if (cur.part !== null || cur.topic !== null) {
            setStudioFolderBySubject((prev) => ({
              ...prev,
              mental: { part: null, topic: null },
            }));
            return true;
          }
          setNokia1100Screen(nokia1100HistoryRef.current.pop() ?? 'menu');
          return true;
        }
        if (cur.topic !== null) {
          setStudioFolderBySubject((prev) => ({
            ...prev,
            [nokia1100Screen]: { part: cur.part, topic: null },
          }));
          return true;
        }
        if (cur.part !== null) {
          const backPart =
            nokia1100Screen === 'math' && (cur.part === 'math-usual' || cur.part === 'math-p2a')
              ? 'math'
              : null;
          setStudioFolderBySubject((prev) => ({
            ...prev,
            [nokia1100Screen]: { part: backPart, topic: null },
          }));
          return true;
        }
        setNokia1100Screen(nokia1100HistoryRef.current.pop() ?? 'menu');
        return true;
      }
      if (nokia1100Screen !== 'menu') {
        setNokia1100Screen(nokia1100HistoryRef.current.pop() ?? 'menu');
        return true;
      }
      return false;
    }

    if (uiMode === 'nokia2700') {
      if (studioActiveViewer !== null) {
        setStudioActiveViewer(null);
        return true;
      }
      if (nokiaScreen === 'exam' && selectedModelTestNumber !== null) {
        setSelectedModelTestNumber(null);
        return true;
      }
      if (nokiaScreen === 'prev-bcs' && selectedPreviousBcsExamId !== null) {
        setSelectedPreviousBcsExamId(null);
        return true;
      }
      if (nokiaScreen === 'p2a' && p2aSubjectId !== null) {
        setP2aSubjectId(null);
        return true;
      }
      if (nokiaScreen === 'games' && selectedGame !== null) {
        setSelectedGame(null);
        return true;
      }
      if (
        nokiaScreen === 'english' ||
        nokiaScreen === 'bangla' ||
        nokiaScreen === 'math' ||
        nokiaScreen === 'mental'
      ) {
        const cur = studioFolderBySubject[nokiaScreen];
        if (nokiaScreen === 'mental') {
          if (cur.part !== null || cur.topic !== null) {
            setStudioFolderBySubject((prev) => ({
              ...prev,
              mental: { part: null, topic: null },
            }));
            return true;
          }
          setNokiaScreen(nokiaHistoryRef.current.pop() ?? 'menu');
          return true;
        }
        if (cur.topic !== null) {
          setStudioFolderBySubject((prev) => ({
            ...prev,
            [nokiaScreen]: { part: cur.part, topic: null },
          }));
          return true;
        }
        if (cur.part !== null) {
          const backPart =
            nokiaScreen === 'math' && (cur.part === 'math-usual' || cur.part === 'math-p2a')
              ? 'math'
              : null;
          setStudioFolderBySubject((prev) => ({
            ...prev,
            [nokiaScreen]: { part: backPart, topic: null },
          }));
          return true;
        }
        setNokiaScreen(nokiaHistoryRef.current.pop() ?? 'menu');
        return true;
      }
      if (nokiaScreen !== 'menu') {
        setNokiaScreen(nokiaHistoryRef.current.pop() ?? 'menu');
        return true;
      }
      return false;
    }

    if (uiMode === 'ps5') {
      if (studioActiveViewer !== null) {
        setStudioActiveViewer(null);
        return true;
      }
      if (ps5Screen === 'exam' && selectedModelTestNumber !== null) {
        setSelectedModelTestNumber(null);
        return true;
      }
      if (ps5Screen === 'prev-bcs' && selectedPreviousBcsExamId !== null) {
        setSelectedPreviousBcsExamId(null);
        return true;
      }
      if (ps5Screen === 'p2a' && p2aSubjectId !== null) {
        setP2aSubjectId(null);
        return true;
      }
      if (ps5Screen === 'games' && selectedGame !== null) {
        setSelectedGame(null);
        return true;
      }
      if (ps5Screen !== 'hub') {
        setPs5Screen(ps5HistoryRef.current.pop() ?? 'hub');
        return true;
      }
      if (ps5Subject !== null) {
        setPs5Subject(null);
        return true;
      }
      return false;
    }

    if (uiMode === 'studio') {
      if (studioActiveViewer !== null) {
        setStudioActiveViewer(null);
        return true;
      }
      if (activeTab === 'exam' && selectedModelTestNumber !== null) {
        setSelectedModelTestNumber(null);
        return true;
      }
      if (activeTab === 'prev-bcs' && selectedPreviousBcsExamId !== null) {
        setSelectedPreviousBcsExamId(null);
        return true;
      }
      if (activeTab === 'p2a' && p2aSubjectId !== null) {
        setP2aSubjectId(null);
        return true;
      }
      if (activeTab === 'games' && selectedGame !== null) {
        setSelectedGame(null);
        return true;
      }
      if (
        activeTab === 'english' ||
        activeTab === 'bangla' ||
        activeTab === 'math' ||
        activeTab === 'mental'
      ) {
        const cur = studioFolderBySubject[activeTab];
        if (activeTab === 'mental') {
          if (cur.part !== null || cur.topic !== null) {
            setStudioFolderBySubject((prev) => ({
              ...prev,
              mental: { part: null, topic: null },
            }));
            return true;
          }
          setActiveTab(tabHistoryRef.current.pop() ?? 'english');
          return true;
        }
        if (cur.topic !== null) {
          setStudioFolderBySubject((prev) => ({
            ...prev,
            [activeTab]: { part: cur.part, topic: null },
          }));
          return true;
        }
        if (cur.part !== null) {
          const backPart =
            activeTab === 'math' && (cur.part === 'math-usual' || cur.part === 'math-p2a')
              ? 'math'
              : null;
          setStudioFolderBySubject((prev) => ({
            ...prev,
            [activeTab]: { part: backPart, topic: null },
          }));
          return true;
        }
        if (activeTab !== 'english') {
          setActiveTab(tabHistoryRef.current.pop() ?? 'english');
          return true;
        }
        return false;
      }
      setActiveTab(tabHistoryRef.current.pop() ?? 'english');
      return true;
    }

    // Classic mode
    if (activeTab === 'english') {
      if (englishSubView !== 'overview') {
        setEnglishSubView('overview');
        return true;
      }
      if (englishTopic !== null) {
        setEnglishTopic(null);
        return true;
      }
      if (englishPart !== null) {
        setEnglishPart(null);
        return true;
      }
      return false;
    }
    if (activeTab === 'bangla') {
      if (banglaSubView !== 'overview') {
        setBanglaSubView('overview');
        return true;
      }
      if (banglaTopic !== null) {
        setBanglaTopic(null);
        return true;
      }
      if (banglaPart !== null) {
        setBanglaPart(null);
        return true;
      }
      setActiveTab(tabHistoryRef.current.pop() ?? 'english');
      return true;
    }
    if (activeTab === 'math') {
      if (mathSubView !== 'overview') {
        setMathSubView('overview');
        return true;
      }
      if (mathTopic !== null) {
        setMathTopic(null);
        return true;
      }
      if (mathPart !== null) {
        setMathPart(mathPart === 'math-usual' || mathPart === 'math-p2a' ? 'math' : null);
        return true;
      }
      setActiveTab(tabHistoryRef.current.pop() ?? 'english');
      return true;
    }
    if (activeTab === 'mental') {
      if (mentalSubView !== 'overview') {
        setMentalSubView('overview');
        return true;
      }
      if (mentalChapter !== null) {
        setMentalChapter(null);
        return true;
      }
      setActiveTab(tabHistoryRef.current.pop() ?? 'english');
      return true;
    }
    if (activeTab === 'exam') {
      if (selectedModelTestNumber !== null) {
        setSelectedModelTestNumber(null);
        return true;
      }
      setActiveTab(tabHistoryRef.current.pop() ?? 'english');
      return true;
    }
    if (activeTab === 'prev-bcs') {
      if (selectedPreviousBcsExamId !== null) {
        setSelectedPreviousBcsExamId(null);
        return true;
      }
      setActiveTab(tabHistoryRef.current.pop() ?? 'english');
      return true;
    }
    if (activeTab === 'p2a') {
      if (p2aSubjectId !== null) {
        setP2aSubjectId(null);
        return true;
      }
      setActiveTab(tabHistoryRef.current.pop() ?? 'english');
      return true;
    }
    if (activeTab === 'games') {
      if (selectedGame !== null) {
        setSelectedGame(null);
        return true;
      }
      setActiveTab(tabHistoryRef.current.pop() ?? 'english');
      return true;
    }
    setActiveTab(tabHistoryRef.current.pop() ?? 'english');
    return true;
  }, [
    activeTab,
    auraScreen,
    banglaPart,
    banglaSubView,
    banglaTopic,
    englishPart,
    englishSubView,
    englishTopic,
    lumiaScreen,
    mathPart,
    mathSubView,
    mathTopic,
    matrixScreen,
    mentalChapter,
    mentalSubView,
    nokia1100Screen,
    nokiaScreen,
    p2aSubjectId,
    ps5Screen,
    ps5Subject,
    selectedGame,
    selectedModelTestNumber,
    selectedPreviousBcsExamId,
    studioActiveViewer,
    studioFolderBySubject,
    syncStats,
    uiMode,
  ]);

  const handleNativeBackRef = useRef<() => void>(() => {});
  const handleBrowserPopRef = useRef<() => void>(() => {});

  handleNativeBackRef.current = () => {
    const stepped = stepBackOneLevel();
    if (stepped) {
      lastRootBackPressRef.current = 0;
      setExitHintVisible(false);
      playBackSound(uiMode);
      return;
    }

    const now = Date.now();
    if (now - lastRootBackPressRef.current < 2000) {
      setExitHintVisible(false);
      void CapApp.exitApp();
      return;
    }
    lastRootBackPressRef.current = now;
    playBackSound(uiMode);
    showExitHintToast();
  };

  handleBrowserPopRef.current = () => {
    const stepped = stepBackOneLevel();
    if (stepped) {
      lastRootBackPressRef.current = 0;
      setExitHintVisible(false);
      playBackSound(uiMode);
      return;
    }

    if (isInstalledAppEnvironment()) {
      const now = Date.now();
      if (now - lastRootBackPressRef.current >= 2000) {
        lastRootBackPressRef.current = now;
        playBackSound(uiMode);
        showExitHintToast();
      }
    }
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    ensureBrowserRootState();

    const onPopState = () => {
      handleBrowserPopRef.current();
    };
    window.addEventListener('popstate', onPopState);

    // Arm single-step exit guard in installed standalone PWA on genuine user interaction at root
    const onUserInteractForGuard = () => {
      if (Capacitor.isNativePlatform() || !isInstalledAppEnvironment()) return;
      const now = Date.now();
      if (now - lastRootBackPressRef.current >= 2000) {
        pushBrowserExitGuard();
      }
    };
    window.addEventListener('pointerdown', onUserInteractForGuard, {
      capture: true,
      passive: true,
    });

    // Hardware/navigation back keys on external keyboards / Android TV / desktop browsers
    const onHardwareBackKey = (e: KeyboardEvent) => {
      if (e.key === 'BrowserBack' || e.key === 'GoBack') {
        e.preventDefault();
        if (Capacitor.isNativePlatform()) {
          handleNativeBackRef.current();
        } else {
          handleBrowserPopRef.current();
        }
      }
    };
    window.addEventListener('keydown', onHardwareBackKey);

    let disposed = false;
    let capListenerHandle: { remove: () => Promise<void> } | null = null;
    if (Capacitor.isNativePlatform()) {
      void CapApp.addListener('backButton', () => {
        handleNativeBackRef.current();
      }).then((handle) => {
        if (disposed) {
          void handle.remove();
        } else {
          capListenerHandle = handle;
        }
      });
    }

    return () => {
      disposed = true;
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('pointerdown', onUserInteractForGuard, {
        capture: true,
      });
      window.removeEventListener('keydown', onHardwareBackKey);
      if (capListenerHandle) {
        void capListenerHandle.remove();
      }
      if (exitHintTimerRef.current !== null) {
        window.clearTimeout(exitHintTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const useDark = themeMode === 'dark' || (themeMode === 'system' && media.matches);
      document.documentElement.classList.toggle('dark', useDark);
      setIsDarkActive(useDark);
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [themeMode]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(UI_MODE_STORAGE_KEY, uiMode);
    document.documentElement.setAttribute('data-ui', uiMode);
  }, [uiMode]);

  // Global PS5 selection & click UI sound effects across all UI modes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    preloadUiAudio();

    const onUnlock = () => {
      unlockUiAudio();
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest(
        'button, a[href], [role="button"], [role="tab"], [role="radio"], [role="switch"]'
      ) as HTMLElement | null;
      if (!interactive) return;
      if (interactive.dataset.noSound === 'true') return;
      if (interactive.hasAttribute('disabled') || interactive.getAttribute('aria-disabled') === 'true') {
        return;
      }

      const label = (
        interactive.getAttribute('aria-label') ||
        interactive.textContent ||
        ''
      )
        .trim()
        .toLowerCase();

      if (
        label === 'back' ||
        label.startsWith('back ') ||
        label === 'exit' ||
        label.includes('save & exit') ||
        label.startsWith('close')
      ) {
        playBackSound(uiMode);
      } else if (
        interactive.getAttribute('role') === 'tab' ||
        interactive.getAttribute('role') === 'radio' ||
        label.startsWith('open ') ||
        label.startsWith('start ') ||
        label.startsWith('resume') ||
        label.startsWith('play ') ||
        label.startsWith('submit')
      ) {
        playSelectSound(uiMode);
      } else {
        playClickSound(uiMode);
      }
    };

    window.addEventListener('pointerdown', onUnlock, { capture: true, passive: true });
    window.addEventListener('touchstart', onUnlock, { capture: true, passive: true });
    window.addEventListener('keydown', onUnlock, { capture: true, passive: true });
    window.addEventListener('click', onClick, { capture: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', onUnlock, { capture: true });
      window.removeEventListener('touchstart', onUnlock, { capture: true });
      window.removeEventListener('keydown', onUnlock, { capture: true });
      window.removeEventListener('click', onClick, { capture: true });
    };
  }, [uiMode]);

  useEffect(() => {
    const onFocus = () => syncStats();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncStats();
    };
    const onStorage = () => syncStats();

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('storage', onStorage);

    const interval = window.setInterval(syncStats, 2500);

    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('storage', onStorage);
      window.clearInterval(interval);
    };
  }, [syncStats]);

  const totalQuestions = ALL_QUIZ_MODULES.reduce(
    (acc, m) => acc + m.totalQuestions,
    0
  );
  const totalAnswered = ALL_QUIZ_MODULES.reduce(
    (acc, m) => acc + statsByQuiz[m.id].answered,
    0
  );

  const isInsideFullPage =
    uiMode === 'studio'
      ? studioActiveViewer !== null ||
        (activeTab === 'p2a' && p2aSubjectId !== null) ||
        (activeTab === 'exam' && selectedModelTestNumber !== null) ||
        (activeTab === 'prev-bcs' && selectedPreviousBcsExamId !== null) ||
        (activeTab === 'games' && selectedGame !== null)
      : uiMode === 'aura'
        ? studioActiveViewer !== null ||
          (auraScreen === 'p2a' && p2aSubjectId !== null) ||
          (auraScreen === 'exam' && selectedModelTestNumber !== null) ||
          (auraScreen === 'prev-bcs' && selectedPreviousBcsExamId !== null) ||
          (auraScreen === 'games' && selectedGame !== null)
        : uiMode === 'lumia'
          ? studioActiveViewer !== null ||
            (lumiaScreen === 'p2a' && p2aSubjectId !== null) ||
            (lumiaScreen === 'exam' && selectedModelTestNumber !== null) ||
            (lumiaScreen === 'prev-bcs' && selectedPreviousBcsExamId !== null) ||
            (lumiaScreen === 'games' && selectedGame !== null)
          : uiMode === 'matrix'
            ? studioActiveViewer !== null ||
              (matrixScreen === 'p2a' && p2aSubjectId !== null) ||
              (matrixScreen === 'exam' && selectedModelTestNumber !== null) ||
              (matrixScreen === 'prev-bcs' && selectedPreviousBcsExamId !== null) ||
              (matrixScreen === 'games' && selectedGame !== null)
            : uiMode === 'nokia2700'
            ? studioActiveViewer !== null ||
              (nokiaScreen === 'p2a' && p2aSubjectId !== null) ||
              (nokiaScreen === 'exam' && selectedModelTestNumber !== null) ||
              (nokiaScreen === 'prev-bcs' && selectedPreviousBcsExamId !== null) ||
              (nokiaScreen === 'games' && selectedGame !== null)
            : uiMode === 'nokia1100'
              ? studioActiveViewer !== null ||
                (nokia1100Screen === 'p2a' && p2aSubjectId !== null) ||
                (nokia1100Screen === 'exam' && selectedModelTestNumber !== null) ||
                (nokia1100Screen === 'prev-bcs' && selectedPreviousBcsExamId !== null) ||
                (nokia1100Screen === 'games' && selectedGame !== null)
              : uiMode === 'ps5'
            ? studioActiveViewer !== null ||
              (ps5Screen === 'p2a' && p2aSubjectId !== null) ||
              (ps5Screen === 'exam' && selectedModelTestNumber !== null) ||
              (ps5Screen === 'prev-bcs' && selectedPreviousBcsExamId !== null) ||
              (ps5Screen === 'games' && selectedGame !== null)
            : (activeTab === 'english' && englishSubView !== 'overview') ||
              (activeTab === 'bangla' && banglaSubView !== 'overview') ||
              (activeTab === 'math' && mathSubView !== 'overview') ||
              (activeTab === 'mental' && mentalSubView !== 'overview') ||
              (activeTab === 'exam' && selectedModelTestNumber !== null) ||
              (activeTab === 'prev-bcs' && selectedPreviousBcsExamId !== null) ||
              (activeTab === 'p2a' && p2aSubjectId !== null) ||
              (activeTab === 'games' && selectedGame !== null);
  const isInsideFolder =
    uiMode === 'classic' &&
    ((activeTab === 'english' && (englishTopic !== null || englishPart !== null)) ||
      (activeTab === 'bangla' && (banglaTopic !== null || banglaPart !== null)) ||
      (activeTab === 'math' && (mathTopic !== null || mathPart !== null)) ||
      (activeTab === 'mental' && mentalChapter !== null));
  const canSwipeBackOuter = !isInsideFullPage && (isInsideFolder || activeTab !== 'english');

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!canSwipeBackOuter || e.touches.length !== 1) {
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
      if (stepBackOneLevel()) {
        playBackSound(uiMode);
      }
    }
    g.active = false;
    g.progress = 0;
    setSwipeState(null);
  };

  const navTabs = [
    { id: 'english', label: 'English', mobileLabel: 'Eng', icon: BookOpen },
    { id: 'bangla', label: 'Bangla', mobileLabel: 'Ban', icon: Languages },
    { id: 'math', label: 'Math', mobileLabel: 'Math', icon: Calculator },
    { id: 'mental', label: 'Mental Ability', mobileLabel: 'IQ', icon: Brain },
    { id: 'exam', label: 'Model Test', mobileLabel: 'Exam', icon: ClipboardCheck },
    { id: 'prev-bcs', label: 'Previous BCS', mobileLabel: 'BCS', icon: Landmark },
    { id: 'p2a', label: 'P2A', mobileLabel: 'P2A', icon: ListOrdered },
    { id: 'games', label: 'Games', mobileLabel: 'Games', icon: Gamepad2 },
    { id: 'progress', label: 'Progress', mobileLabel: 'Stats', icon: BarChart3 },
    { id: 'developer', label: 'Settings', mobileLabel: 'Settings', icon: Settings },
  ] as const;

  const openStudioViewer = useCallback(
    (next: StudioActiveViewer) => {
      if (next !== null) {
        tryAutoFullscreen();
        if (studioActiveViewer === null) {
          pushBrowserNavStep(`studioViewer:${next.kind}`);
        }
      }
      setStudioActiveViewer(next);
    },
    [studioActiveViewer]
  );

  const openAuraScreen = useCallback(
    (next: AuraScreen) => {
      tryAutoFullscreen();
      setStudioActiveViewer(null);
      if (next !== auraScreen) {
        if (next === 'home') {
          auraHistoryRef.current = [];
        } else {
          const stack = auraHistoryRef.current;
          if (stack[stack.length - 1] !== auraScreen) {
            stack.push(auraScreen);
          }
          pushBrowserNavStep(`auraScreen:${next}`);
        }
      }
      setAuraScreen(next);
    },
    [auraScreen]
  );

  const openLumiaScreen = useCallback(
    (next: LumiaScreen) => {
      tryAutoFullscreen();
      setStudioActiveViewer(null);
      if (next !== lumiaScreen) {
        if (next === 'home') {
          lumiaHistoryRef.current = [];
        } else {
          const stack = lumiaHistoryRef.current;
          if (stack[stack.length - 1] !== lumiaScreen) {
            stack.push(lumiaScreen);
          }
          pushBrowserNavStep(`lumiaScreen:${next}`);
        }
      }
      setLumiaScreen(next);
    },
    [lumiaScreen]
  );

  const openMatrixScreen = useCallback(
    (next: MatrixScreen) => {
      tryAutoFullscreen();
      setStudioActiveViewer(null);
      if (next !== matrixScreen) {
        if (next === 'home') {
          matrixHistoryRef.current = [];
        } else {
          const stack = matrixHistoryRef.current;
          if (stack[stack.length - 1] !== matrixScreen) {
            stack.push(matrixScreen);
          }
          pushBrowserNavStep(`matrixScreen:${next}`);
        }
      }
      setMatrixScreen(next);
    },
    [matrixScreen]
  );

  const openNokiaScreen = useCallback(
    (next: NokiaScreen) => {
      tryAutoFullscreen();
      setStudioActiveViewer(null);
      if (next !== nokiaScreen) {
        if (next === 'menu') {
          nokiaHistoryRef.current = [];
        } else {
          const stack = nokiaHistoryRef.current;
          if (stack[stack.length - 1] !== nokiaScreen) {
            stack.push(nokiaScreen);
          }
          pushBrowserNavStep(`nokiaScreen:${next}`);
        }
      }
      setNokiaScreen(next);
    },
    [nokiaScreen]
  );

  const openNokia1100Screen = useCallback(
    (next: Nokia1100Screen) => {
      tryAutoFullscreen();
      setStudioActiveViewer(null);
      if (next !== nokia1100Screen) {
        if (next === 'menu') {
          nokia1100HistoryRef.current = [];
        } else {
          const stack = nokia1100HistoryRef.current;
          if (stack[stack.length - 1] !== nokia1100Screen) {
            stack.push(nokia1100Screen);
          }
          pushBrowserNavStep(`nokia1100Screen:${next}`);
        }
      }
      setNokia1100Screen(next);
    },
    [nokia1100Screen]
  );

  const openPs5Screen = useCallback(
    (next: PS5Screen) => {
      tryAutoFullscreen();
      setStudioActiveViewer(null);
      if (next === ps5Screen) {
        if (next === 'p2a') {
          setP2aSubjectId(null);
        } else if (next === 'prev-bcs') {
          setSelectedPreviousBcsExamId(null);
        } else if (next === 'exam') {
          setSelectedModelTestNumber(null);
        } else if (next === 'games') {
          setSelectedGame(null);
        }
        return;
      }
      if (next === 'hub') {
        ps5HistoryRef.current = [];
      } else {
        const stack = ps5HistoryRef.current;
        if (stack[stack.length - 1] !== ps5Screen) {
          stack.push(ps5Screen);
        }
        pushBrowserNavStep(`ps5Screen:${next}`);
      }
      setPs5Screen(next);
    },
    [ps5Screen]
  );

  const folderPathForQuiz = (id: QuizId): { subject: StudioSubject; path: StudioFolderPath } => {
    if (id === 'sandhi') return { subject: 'bangla', path: { part: 'bekoron', topic: 'sandhi' } };
    if (id === 'math-exponent') {
      return { subject: 'math', path: { part: 'math-usual', topic: 'math-exponent' } };
    }
    if (id === 'bank-math-exponent') {
      return { subject: 'math', path: { part: 'bank-math', topic: 'bank-math-exponent' } };
    }
    if (id === 'math-logarithm') {
      return { subject: 'math', path: { part: 'math-usual', topic: 'math-logarithm' } };
    }
    if (id === 'math-simple-equation') {
      return { subject: 'math', path: { part: 'math-usual', topic: 'math-simple-equation' } };
    }
    if (id === 'math-percentage') {
      return { subject: 'math', path: { part: 'math-usual', topic: 'math-percentage' } };
    }
    if (id === 'math-percentage-p2a') {
      return { subject: 'math', path: { part: 'math-p2a', topic: 'math-percentage-p2a' } };
    }
    if (id === 'math-exponent-p2a') {
      return { subject: 'math', path: { part: 'math-p2a', topic: 'math-exponent-p2a' } };
    }
    if (id === 'math-logarithm-p2a') {
      return { subject: 'math', path: { part: 'math-p2a', topic: 'math-logarithm-p2a' } };
    }
    if (id === 'math-simple-equation-p2a') {
      return { subject: 'math', path: { part: 'math-p2a', topic: 'math-simple-equation-p2a' } };
    }
    if (id === 'mental-coding' || id === 'mental-blood') {
      return { subject: 'mental', path: { part: id, topic: id } };
    }
    return { subject: 'english', path: { part: 'grammar', topic: id } };
  };

  const handleStudioFolderChange = useCallback(
    (sub: StudioSubject, next: StudioFolderPath) => {
      const prevPath = studioFolderBySubject[sub];
      if (
        (next.part !== null && next.part !== prevPath.part) ||
        (next.topic !== null && prevPath.topic === null)
      ) {
        pushBrowserNavStep(`studioFolder:${sub}`);
      }
      setStudioFolderBySubject((prev) => ({ ...prev, [sub]: next }));
    },
    [studioFolderBySubject]
  );

  const openPs5Subject = useCallback(
    (next: StudioSubject | null) => {
      tryAutoFullscreen();
      if (next !== null && ps5Subject === null) {
        pushBrowserNavStep(`ps5Subject:${next}`);
      }
      setPs5Subject(next);
    },
    [ps5Subject]
  );

  const handleUiModeSwitch = useCallback((nextMode: UiMode) => {
    tabHistoryRef.current = [];
    auraHistoryRef.current = [];
    lumiaHistoryRef.current = [];
    matrixHistoryRef.current = [];
    nokiaHistoryRef.current = [];
    nokia1100HistoryRef.current = [];
    ps5HistoryRef.current = [];
    setStudioActiveViewer(null);
    setP2aSubjectId(null);
    setSelectedModelTestNumber(null);
    setSelectedPreviousBcsExamId(null);
    setSelectedGame(null);
    setAuraScreen('home');
    setLumiaScreen('home');
    setMatrixScreen('home');
    setNokiaScreen('menu');
    setNokia1100Screen('menu');
    setPs5Screen('hub');
    setPs5Subject(null);
    setUiMode(nextMode);
  }, []);

  const handleStudioQuickJump = useCallback(
    (target: StudioActionTarget) => {
      syncStats();
      tryAutoFullscreen();
      const navigateToSection = (
        section: 'english' | 'bangla' | 'math' | 'mental' | 'exam' | 'prev-bcs' | 'p2a' | 'games'
      ) => {
        if (uiMode === 'aura') openAuraScreen(section);
        else if (uiMode === 'lumia') openLumiaScreen(section);
        else if (uiMode === 'matrix') openMatrixScreen(section);
        else if (uiMode === 'nokia2700') openNokiaScreen(section);
        else if (uiMode === 'nokia1100') openNokia1100Screen(section);
        else if (uiMode === 'ps5') {
          if (section === 'exam' || section === 'prev-bcs' || section === 'p2a' || section === 'games') {
            openPs5Screen(section);
          } else {
            openPs5Screen('hub');
            openPs5Subject(section);
          }
        } else {
          openTab(section);
        }
      };

      if (target.kind === 'prev-bcs') {
        setStudioActiveViewer(null);
        setSelectedPreviousBcsExamId(null);
        navigateToSection('prev-bcs');
        return;
      }
      if (target.kind === 'games') {
        setStudioActiveViewer(null);
        navigateToSection('games');
        openGame(target.gameId ?? null);
        return;
      }
      if (target.kind === 'model-exam') {
        setStudioActiveViewer(null);
        setSelectedModelTestNumber(null);
        navigateToSection('exam');
        return;
      }
      if (target.kind === 'p2a-subject') {
        setStudioActiveViewer(null);
        navigateToSection('p2a');
        openP2ASubject(target.subjectId);
        return;
      }
      if (target.kind === 'book-2012') {
        navigateToSection('bangla');
        setStudioFolderBySubject((prev) => ({
          ...prev,
          bangla: { part: 'bekoron', topic: 'sandhi' },
        }));
        openStudioViewer({ kind: 'book-2012' });
        return;
      }
      if (target.kind === 'sahitto-shortcut') {
        navigateToSection('bangla');
        setStudioFolderBySubject((prev) => ({
          ...prev,
          bangla: { part: 'sahitto', topic: null },
        }));
        if (uiMode === 'classic') {
          handleBanglaPart('sahitto');
          openBanglaSubView('sahitto-shortcut');
        } else {
          openStudioViewer({ kind: 'sahitto-shortcut' });
        }
        return;
      }
      const { subject: sub, path } = folderPathForQuiz(target.quizId);
      navigateToSection(sub);
      setStudioFolderBySubject((prev) => ({ ...prev, [sub]: path }));
      if (target.kind === 'lecture') {
        openStudioViewer({ kind: 'lecture', quizId: target.quizId });
      } else if (target.kind === 'quiz-study') {
        openStudioViewer({ kind: 'study', quizId: target.quizId });
      } else if (target.kind === 'quiz-bcs') {
        openStudioViewer({ kind: 'bcs', quizId: target.quizId });
      } else if (target.kind === 'quiz-core') {
        openStudioViewer({ kind: 'core', quizId: target.quizId });
      } else {
        openStudioViewer({ kind: 'quiz', quizId: target.quizId });
      }
    },
    [
      openAuraScreen,
      openGame,
      openLumiaScreen,
      openMatrixScreen,
      openNokia1100Screen,
      openNokiaScreen,
      openP2ASubject,
      openPs5Screen,
      openPs5Subject,
      openStudioViewer,
      openTab,
      syncStats,
      uiMode,
    ]
  );

  const handleProgressJumpToQuiz = useCallback(
    (id: QuizId) => {
      syncStats();
      if (uiMode === 'nokia1100') {
        const { subject: sub, path } = folderPathForQuiz(id);
        openNokia1100Screen(sub);
        setStudioFolderBySubject((prev) => ({ ...prev, [sub]: path }));
        openStudioViewer({ kind: 'quiz', quizId: id });
        return;
      }
      if (uiMode === 'nokia2700') {
        const { subject: sub, path } = folderPathForQuiz(id);
        openNokiaScreen(sub);
        setStudioFolderBySubject((prev) => ({ ...prev, [sub]: path }));
        openStudioViewer({ kind: 'quiz', quizId: id });
        return;
      }
      if (uiMode === 'lumia') {
        const { subject: sub, path } = folderPathForQuiz(id);
        openLumiaScreen(sub);
        setStudioFolderBySubject((prev) => ({ ...prev, [sub]: path }));
        openStudioViewer({ kind: 'quiz', quizId: id });
        return;
      }
      if (uiMode === 'aura') {
        const { subject: sub, path } = folderPathForQuiz(id);
        openAuraScreen(sub);
        setStudioFolderBySubject((prev) => ({ ...prev, [sub]: path }));
        openStudioViewer({ kind: 'quiz', quizId: id });
        return;
      }
      if (uiMode === 'matrix') {
        const { subject: sub, path } = folderPathForQuiz(id);
        openMatrixScreen(sub);
        setStudioFolderBySubject((prev) => ({ ...prev, [sub]: path }));
        openStudioViewer({ kind: 'quiz', quizId: id });
        return;
      }
      if (uiMode === 'ps5') {
        const { subject: sub } = folderPathForQuiz(id);
        openPs5Screen('hub');
        openPs5Subject(sub);
        openStudioViewer({ kind: 'quiz', quizId: id });
        return;
      }
      if (uiMode === 'studio') {
        const { subject: sub, path } = folderPathForQuiz(id);
        openTab(sub);
        setStudioFolderBySubject((prev) => ({ ...prev, [sub]: path }));
        openStudioViewer({ kind: 'quiz', quizId: id });
        return;
      }
      if (id === 'sandhi') {
        openTab('bangla');
        handleBanglaPart('bekoron');
        handleBanglaTopic('sandhi');
        openBanglaSubView('sandhi-quiz');
      } else if (id === 'math-exponent') {
        openTab('math');
        handleMathPart('math-usual');
        handleMathTopic('math-exponent');
        openMathSubView('math-quiz');
      } else if (id === 'bank-math-exponent') {
        openTab('math');
        handleMathPart('bank-math');
        handleMathTopic('bank-math-exponent');
        openMathSubView('bank-quiz');
      } else if (id === 'math-logarithm') {
        openTab('math');
        handleMathPart('math-usual');
        handleMathTopic('math-logarithm');
        openMathSubView('log-quiz');
      } else if (id === 'math-simple-equation') {
        openTab('math');
        handleMathPart('math-usual');
        handleMathTopic('math-simple-equation');
        openMathSubView('se-quiz');
      } else if (id === 'math-percentage') {
        openTab('math');
        handleMathPart('math-usual');
        handleMathTopic('math-percentage');
        openMathSubView('pct-reg-quiz');
      } else if (id === 'math-percentage-p2a') {
        openTab('math');
        handleMathPart('math-p2a');
        handleMathTopic('math-percentage-p2a');
        openMathSubView('pct-quiz');
      } else if (id === 'math-exponent-p2a') {
        openTab('math');
        handleMathPart('math-p2a');
        handleMathTopic('math-exponent-p2a');
        openMathSubView('exp-p2a-quiz');
      } else if (id === 'math-logarithm-p2a') {
        openTab('math');
        handleMathPart('math-p2a');
        handleMathTopic('math-logarithm-p2a');
        openMathSubView('log-p2a-quiz');
      } else if (id === 'math-simple-equation-p2a') {
        openTab('math');
        handleMathPart('math-p2a');
        handleMathTopic('math-simple-equation-p2a');
        openMathSubView('se-p2a-quiz');
      } else if (id === 'mental-coding') {
        openTab('mental');
        handleMentalChapter('coding');
        openMentalSubView('coding-quiz');
      } else if (id === 'mental-blood') {
        openTab('mental');
        handleMentalChapter('blood-relation');
        openMentalSubView('blood-quiz');
      } else if (id === 'gerund-participle') {
        openTab('english');
        handleEnglishPart('grammar');
        handleEnglishTopic('gerund-participle');
        openEnglishSubView('gerund-quiz');
      } else if (id === 'noun-determiner-article-number') {
        openTab('english');
        handleEnglishPart('grammar');
        handleEnglishTopic('noun-determiner-article-number');
        openEnglishSubView('noun-quiz');
      } else if (id === 'right-form-of-verb') {
        openTab('english');
        handleEnglishPart('grammar');
        handleEnglishTopic('right-form-of-verb');
        openEnglishSubView('verb-quiz');
      } else {
        openTab('english');
        handleEnglishPart('grammar');
        handleEnglishTopic(id === 'preposition' ? 'preposition' : 'sentence');
        openEnglishSubView(id);
      }
    },
    [
      handleBanglaPart,
      handleBanglaTopic,
      handleEnglishPart,
      handleEnglishTopic,
      handleMathPart,
      handleMathTopic,
      handleMentalChapter,
      openAuraScreen,
      openBanglaSubView,
      openEnglishSubView,
      openLumiaScreen,
      openMathSubView,
      openMatrixScreen,
      openMentalSubView,
      openNokia1100Screen,
      openNokiaScreen,
      openPs5Screen,
      openPs5Subject,
      openStudioViewer,
      openTab,
      syncStats,
      uiMode,
    ]
  );

  const exitToastNode = exitHintVisible ? (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 left-1/2 z-[300] -translate-x-1/2 rounded-full bg-slate-900/92 px-4 py-2 text-xs font-semibold text-white shadow-lg ring-1 ring-white/15 backdrop-blur-md dark:bg-slate-800/95"
    >
      Press back again to exit
    </div>
  ) : null;

  if (uiMode === 'nokia1100') {
    return (
      <>
        <Nokia1100Workspace
          activeScreen={nokia1100Screen}
          onChangeScreen={openNokia1100Screen}
          folderBySubject={studioFolderBySubject}
          onChangeFolder={handleStudioFolderChange}
          activeViewer={studioActiveViewer}
          onOpenViewer={openStudioViewer}
          p2aSubjectId={p2aSubjectId}
          onSelectP2ASubject={openP2ASubject}
          selectedModelTestNumber={selectedModelTestNumber}
          onSelectModelTestNumber={openModelTestNumber}
          selectedPreviousBcsExamId={selectedPreviousBcsExamId}
          onSelectPreviousBcsExamId={openPreviousBcsExamId}
          selectedGame={selectedGame}
          onSelectGame={openGame}
          statsByQuiz={statsByQuiz}
          onSyncStats={syncStats}
          onJumpToQuiz={handleProgressJumpToQuiz}
          onQuickJump={handleStudioQuickJump}
          themeMode={themeMode}
          onChangeTheme={setThemeMode}
          uiMode={uiMode}
          onChangeUiMode={handleUiModeSwitch}
          isDarkActive={isDarkActive}
          totalAnswered={totalAnswered}
          totalQuestions={totalQuestions}
        />
        <OfflineIndicator />
        {exitToastNode}
      </>
    );
  }

  if (uiMode === 'nokia2700') {
    return (
      <>
        <Nokia2700Workspace
          activeScreen={nokiaScreen}
          onChangeScreen={openNokiaScreen}
          folderBySubject={studioFolderBySubject}
          onChangeFolder={handleStudioFolderChange}
          activeViewer={studioActiveViewer}
          onOpenViewer={openStudioViewer}
          p2aSubjectId={p2aSubjectId}
          onSelectP2ASubject={openP2ASubject}
          selectedModelTestNumber={selectedModelTestNumber}
          onSelectModelTestNumber={openModelTestNumber}
          selectedPreviousBcsExamId={selectedPreviousBcsExamId}
          onSelectPreviousBcsExamId={openPreviousBcsExamId}
          selectedGame={selectedGame}
          onSelectGame={openGame}
          statsByQuiz={statsByQuiz}
          onSyncStats={syncStats}
          onJumpToQuiz={handleProgressJumpToQuiz}
          onQuickJump={handleStudioQuickJump}
          themeMode={themeMode}
          onChangeTheme={setThemeMode}
          uiMode={uiMode}
          onChangeUiMode={handleUiModeSwitch}
          isDarkActive={isDarkActive}
          totalAnswered={totalAnswered}
          totalQuestions={totalQuestions}
        />
        <OfflineIndicator />
        {exitToastNode}
      </>
    );
  }

  if (uiMode === 'lumia') {
    return (
      <>
        <LumiaWorkspace
          activeScreen={lumiaScreen}
          onChangeScreen={openLumiaScreen}
          folderBySubject={studioFolderBySubject}
          onChangeFolder={handleStudioFolderChange}
          activeViewer={studioActiveViewer}
          onOpenViewer={openStudioViewer}
          p2aSubjectId={p2aSubjectId}
          onSelectP2ASubject={openP2ASubject}
          selectedModelTestNumber={selectedModelTestNumber}
          onSelectModelTestNumber={openModelTestNumber}
          selectedPreviousBcsExamId={selectedPreviousBcsExamId}
          onSelectPreviousBcsExamId={openPreviousBcsExamId}
          selectedGame={selectedGame}
          onSelectGame={openGame}
          statsByQuiz={statsByQuiz}
          onSyncStats={syncStats}
          onJumpToQuiz={handleProgressJumpToQuiz}
          onQuickJump={handleStudioQuickJump}
          themeMode={themeMode}
          onChangeTheme={setThemeMode}
          uiMode={uiMode}
          onChangeUiMode={handleUiModeSwitch}
          isDarkActive={isDarkActive}
          totalAnswered={totalAnswered}
          totalQuestions={totalQuestions}
        />
        <OfflineIndicator />
        {exitToastNode}
      </>
    );
  }

  if (uiMode === 'matrix') {
    return (
      <>
        <MatrixWorkspace
          activeScreen={matrixScreen}
          onChangeScreen={openMatrixScreen}
          folderBySubject={studioFolderBySubject}
          onChangeFolder={handleStudioFolderChange}
          activeViewer={studioActiveViewer}
          onOpenViewer={openStudioViewer}
          p2aSubjectId={p2aSubjectId}
          onSelectP2ASubject={openP2ASubject}
          selectedModelTestNumber={selectedModelTestNumber}
          onSelectModelTestNumber={openModelTestNumber}
          selectedPreviousBcsExamId={selectedPreviousBcsExamId}
          onSelectPreviousBcsExamId={openPreviousBcsExamId}
          selectedGame={selectedGame}
          onSelectGame={openGame}
          statsByQuiz={statsByQuiz}
          onSyncStats={syncStats}
          onJumpToQuiz={handleProgressJumpToQuiz}
          onQuickJump={handleStudioQuickJump}
          themeMode={themeMode}
          onChangeTheme={setThemeMode}
          uiMode={uiMode}
          onChangeUiMode={handleUiModeSwitch}
          isDarkActive={isDarkActive}
          totalAnswered={totalAnswered}
          totalQuestions={totalQuestions}
        />
        <OfflineIndicator />
        {exitToastNode}
      </>
    );
  }

  if (uiMode === 'aura') {
    return (
      <>
        <AuraWorkspace
          activeScreen={auraScreen}
          onChangeScreen={openAuraScreen}
          folderBySubject={studioFolderBySubject}
          onChangeFolder={handleStudioFolderChange}
          activeViewer={studioActiveViewer}
          onOpenViewer={openStudioViewer}
          p2aSubjectId={p2aSubjectId}
          onSelectP2ASubject={openP2ASubject}
          selectedModelTestNumber={selectedModelTestNumber}
          onSelectModelTestNumber={openModelTestNumber}
          selectedPreviousBcsExamId={selectedPreviousBcsExamId}
          onSelectPreviousBcsExamId={openPreviousBcsExamId}
          selectedGame={selectedGame}
          onSelectGame={openGame}
          statsByQuiz={statsByQuiz}
          onSyncStats={syncStats}
          onJumpToQuiz={handleProgressJumpToQuiz}
          onQuickJump={handleStudioQuickJump}
          themeMode={themeMode}
          onChangeTheme={setThemeMode}
          uiMode={uiMode}
          onChangeUiMode={handleUiModeSwitch}
          isDarkActive={isDarkActive}
          totalAnswered={totalAnswered}
          totalQuestions={totalQuestions}
        />
        <OfflineIndicator />
        {exitToastNode}
      </>
    );
  }

  if (uiMode === 'ps5') {
    return (
      <>
        <PS5Workspace
          activeScreen={ps5Screen}
          onChangeScreen={openPs5Screen}
          selectedSubject={ps5Subject}
          onSelectSubject={openPs5Subject}
          activeViewer={studioActiveViewer}
          onOpenViewer={openStudioViewer}
          p2aSubjectId={p2aSubjectId}
          onSelectP2ASubject={openP2ASubject}
          selectedModelTestNumber={selectedModelTestNumber}
          onSelectModelTestNumber={openModelTestNumber}
          selectedPreviousBcsExamId={selectedPreviousBcsExamId}
          onSelectPreviousBcsExamId={openPreviousBcsExamId}
          selectedGame={selectedGame}
          onSelectGame={openGame}
          statsByQuiz={statsByQuiz}
          onSyncStats={syncStats}
          onJumpToQuiz={handleProgressJumpToQuiz}
          onQuickJump={handleStudioQuickJump}
          themeMode={themeMode}
          onChangeTheme={setThemeMode}
          uiMode={uiMode}
          onChangeUiMode={handleUiModeSwitch}
          isDarkActive={isDarkActive}
          totalAnswered={totalAnswered}
          totalQuestions={totalQuestions}
        />
        <OfflineIndicator />
        {exitToastNode}
      </>
    );
  }

  if (uiMode === 'studio') {
    const isSubjectTab =
      activeTab === 'english' ||
      activeTab === 'bangla' ||
      activeTab === 'math' ||
      activeTab === 'mental';

    return (
      <>
        <StudioShell
          activeTab={activeTab}
          onSelectTab={(tab) => {
            syncStats();
            setStudioActiveViewer(null);
            if (tab === 'exam' && activeTab === 'exam') {
              setSelectedModelTestNumber(null);
            } else if (tab === 'prev-bcs' && activeTab === 'prev-bcs') {
              setSelectedPreviousBcsExamId(null);
            } else if (tab === 'p2a' && activeTab === 'p2a') {
              setP2aSubjectId(null);
            } else if (tab === 'games' && activeTab === 'games') {
              setSelectedGame(null);
            } else if (
              tab === activeTab &&
              (tab === 'english' || tab === 'bangla' || tab === 'math' || tab === 'mental')
            ) {
              setStudioFolderBySubject((prev) => ({
                ...prev,
                [tab]: { part: null, topic: null },
              }));
            }
            openTab(tab);
          }}
          statsByQuiz={statsByQuiz}
          totalAnswered={totalAnswered}
          totalQuestions={totalQuestions}
          isDarkActive={isDarkActive}
          onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
          isInsideFullPage={isInsideFullPage}
          onQuickJump={handleStudioQuickJump}
        >
          {isSubjectTab ? (
            <StudioWorkspace
              subject={activeTab}
              folderPath={studioFolderBySubject[activeTab]}
              onChangeFolder={(next) => handleStudioFolderChange(activeTab, next)}
              activeViewer={studioActiveViewer}
              onOpenViewer={openStudioViewer}
              statsByQuiz={statsByQuiz}
              onSyncStats={syncStats}
              isDarkActive={isDarkActive}
              onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
            />
          ) : activeTab === 'exam' ? (
            <ModelTestSection
              selectedTestNumber={selectedModelTestNumber}
              onSelectTestNumber={openModelTestNumber}
              onSyncStats={syncStats}
              isDarkActive={isDarkActive}
              onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
            />
          ) : activeTab === 'prev-bcs' ? (
            <PreviousBcsSection
              selectedExamId={selectedPreviousBcsExamId}
              onSelectExamId={openPreviousBcsExamId}
              onSyncStats={syncStats}
              isDarkActive={isDarkActive}
              onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
            />
          ) : activeTab === 'p2a' ? (
            <P2ASuggestionSection
              selectedSubjectId={p2aSubjectId}
              onSelectSubject={openP2ASubject}
              isDarkActive={isDarkActive}
              onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
            />
          ) : activeTab === 'games' ? (
            <NokiaGamesSection
              selectedGame={selectedGame}
              onSelectGame={openGame}
              isDarkActive={isDarkActive}
              onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
            />
          ) : activeTab === 'progress' ? (
            <ProgressView statsByQuiz={statsByQuiz} onJumpToQuiz={handleProgressJumpToQuiz} />
          ) : (
            <DeveloperView
              themeMode={themeMode}
              onChangeTheme={setThemeMode}
              uiMode={uiMode}
              onChangeUiMode={handleUiModeSwitch}
              totalAnswered={totalAnswered}
              totalQuestions={totalQuestions}
            />
          )}
        </StudioShell>
        <OfflineIndicator />
        {exitToastNode}
      </>
    );
  }

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
      className="flex min-h-dvh w-full flex-col bg-[#f5f6fa] pt-safe px-safe text-slate-900 dark:bg-[#111318] dark:text-slate-100"
    >
      {/* QQ Top Navigation Bar (hidden inside full-page quiz/lecture) */}
      {!isInsideFullPage && (
        <header className="border-b border-slate-200/80 bg-white dark:border-[#262a34] dark:bg-[#1b1e24] md:sticky md:top-0 md:z-30">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6">
            {/* Zone 1: Brand wordmark */}
            <button
              type="button"
              onClick={() => {
                syncStats();
                setActiveTab('english');
                setEnglishPart(null);
                setEnglishTopic(null);
                setEnglishSubView('overview');
                setBanglaPart(null);
                setBanglaTopic(null);
                setBanglaSubView('overview');
                setMathPart(null);
                setMathTopic(null);
                setMathSubView('overview');
                setMentalChapter(null);
                setMentalSubView('overview');
                setSelectedModelTestNumber(null);
                setSelectedPreviousBcsExamId(null);
                setP2aSubjectId(null);
                setSelectedGame(null);
              }}
              className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
            >
              <img
                src="/logo.png"
                alt="Study logo"
                referrerPolicy="no-referrer"
                className="h-8 w-8 shrink-0 rounded-lg object-cover shadow-xs ring-1 ring-slate-900/5 dark:ring-white/10"
              />
              <span>Study</span>
            </button>

            {/* Zone 2: Clean single-line text links */}
            <nav className="hidden md:flex items-center gap-5 overflow-x-auto no-scrollbar text-sm font-medium text-slate-600 dark:text-slate-400">
              {navTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    syncStats();
                    openTab(tab.id);
                  }}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 ${
                    activeTab === tab.id
                      ? 'text-[#0099FF] underline decoration-[#0099FF] decoration-2 underline-offset-8 dark:text-[#38BDF8] dark:decoration-[#38BDF8]'
                      : 'hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            {/* Zone 3: Theme Toggle */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
                aria-label={isDarkActive ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#f5f6fa] px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-200/70 dark:bg-[#262a34] dark:text-slate-100 dark:hover:bg-[#313644] whitespace-nowrap shrink-0"
              >
                {isDarkActive ? (
                  <>
                    <Sun className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4 shrink-0 text-[#0099FF]" />
                    <span>Dark</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className={`flex flex-1 flex-col ${isInsideFullPage ? '' : 'pb-16 md:pb-0'}`}>
        {activeTab === 'english' ? (
          <EnglishSection
            part={englishPart}
            onChangePart={handleEnglishPart}
            topic={englishTopic}
            onChangeTopic={handleEnglishTopic}
            subView={englishSubView}
            onChangeSubView={openEnglishSubView}
            statsByQuiz={statsByQuiz}
            onSyncStats={syncStats}
            isDarkActive={isDarkActive}
            onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
          />
        ) : activeTab === 'bangla' ? (
          <BanglaSection
            part={banglaPart}
            onChangePart={handleBanglaPart}
            topic={banglaTopic}
            onChangeTopic={handleBanglaTopic}
            subView={banglaSubView}
            onChangeSubView={openBanglaSubView}
            statsByQuiz={statsByQuiz}
            onSyncStats={syncStats}
            isDarkActive={isDarkActive}
            onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
          />
        ) : activeTab === 'math' ? (
          <MathSection
            part={mathPart}
            onChangePart={handleMathPart}
            topic={mathTopic}
            onChangeTopic={handleMathTopic}
            subView={mathSubView}
            onChangeSubView={openMathSubView}
            statsByQuiz={statsByQuiz}
            onSyncStats={syncStats}
            isDarkActive={isDarkActive}
            onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
          />
        ) : activeTab === 'mental' ? (
          <MentalAbilitySection
            selectedChapter={mentalChapter}
            onSelectChapter={handleMentalChapter}
            subView={mentalSubView}
            onChangeSubView={openMentalSubView}
            statsByQuiz={statsByQuiz}
            onSyncStats={syncStats}
            isDarkActive={isDarkActive}
            onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
          />
        ) : activeTab === 'exam' ? (
          <ModelTestSection
            selectedTestNumber={selectedModelTestNumber}
            onSelectTestNumber={openModelTestNumber}
            onSyncStats={syncStats}
            isDarkActive={isDarkActive}
            onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
          />
        ) : activeTab === 'prev-bcs' ? (
          <PreviousBcsSection
            selectedExamId={selectedPreviousBcsExamId}
            onSelectExamId={openPreviousBcsExamId}
            onSyncStats={syncStats}
            isDarkActive={isDarkActive}
            onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
          />
        ) : activeTab === 'p2a' ? (
          <P2ASuggestionSection
            selectedSubjectId={p2aSubjectId}
            onSelectSubject={openP2ASubject}
            isDarkActive={isDarkActive}
            onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
          />
        ) : activeTab === 'games' ? (
          <NokiaGamesSection
            selectedGame={selectedGame}
            onSelectGame={openGame}
            isDarkActive={isDarkActive}
            onToggleTheme={() => setThemeMode(isDarkActive ? 'light' : 'dark')}
          />
        ) : activeTab === 'progress' ? (
          <ProgressView
            statsByQuiz={statsByQuiz}
            onJumpToQuiz={handleProgressJumpToQuiz}
          />
        ) : (
          <DeveloperView
            themeMode={themeMode}
            onChangeTheme={setThemeMode}
            uiMode={uiMode}
            onChangeUiMode={handleUiModeSwitch}
            totalAnswered={totalAnswered}
            totalQuestions={totalQuestions}
          />
        )}
      </main>

      <OfflineIndicator />
      {exitToastNode}

      {/* Android Edge-Swipe Back Indicator for secondary tabs */}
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

      {/* QQ Mobile Bottom Tab Bar (hidden inside full-page quiz/lecture) */}
      {!isInsideFullPage && (
        <nav
          aria-label="Mobile navigation"
          className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200/80 bg-white/95 backdrop-blur-md pb-safe dark:border-[#262a34] dark:bg-[#1b1e24]/95 md:hidden"
        >
          <div className="no-scrollbar flex h-16 items-center gap-1 overflow-x-auto overscroll-x-contain touch-pan-x snap-x px-2">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    syncStats();
                    openTab(tab.id);
                  }}
                  className={`flex min-h-[48px] min-w-[66px] shrink-0 snap-center flex-col items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-medium tracking-tight transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#0099FF]/10 text-[#0099FF] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-[19px] w-[19px] shrink-0" strokeWidth={active ? 2.25 : 1.75} />
                  <span>{tab.mobileLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
