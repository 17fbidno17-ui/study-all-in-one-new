import React, { useMemo, useState } from 'react';
import {
  Award,
  BookText,
  CheckSquare,
  Eye,
  Folder,
  Layers,
  Search,
  X,
} from 'lucide-react';
import { getTopicConceptSummary } from '../data/coreConceptGroups';
import {
  BANK_MATH_MODULES,
  MATH_MODULES,
  MATH_P2A_MODULES,
  QuizId,
  QuizProgressStats,
} from '../data/quizzes';
import { countBcsQuestions } from '../lib/bcsFilter';
import { ExplorerBreadcrumb, ExplorerList, ExplorerRow } from './ExplorerList';
import { MathLectureViewer } from './MathLectureViewer';
import { McqStudyViewer } from './McqStudyViewer';
import { NativeQuizViewer } from './NativeQuizViewer';
import { ProgressRing } from './ProgressRing';
import { TopicCoreRulesViewer } from './TopicCoreRulesViewer';
import {
  countBcs52QuestionsByPart,
  countBcs52QuestionsForTopic,
  getBcs52QuestionsByMappedTopic,
  getBcs52QuestionsByPart,
  readBcs52Progress,
  summarizeBcs52Questions,
} from '../data/bcs52';
import type { McqTopic } from '../data/mcqBank';
import { Bcs52Browser } from './Bcs52Browser';
import { Bcs52ChapterViewer } from './Bcs52ChapterViewer';

export type MathPart = 'math' | 'math-usual' | 'math-p2a' | 'bank-math' | null;
export type MathTopicId =
  | 'math-exponent'
  | 'bank-math-exponent'
  | 'math-logarithm'
  | 'math-simple-equation'
  | 'math-percentage'
  | 'math-percentage-p2a'
  | 'math-exponent-p2a'
  | 'math-logarithm-p2a'
  | 'math-simple-equation-p2a'
  | null;
export type MathSubView =
  | 'overview'
  | 'math-lecture'
  | 'math-study'
  | 'math-core'
  | 'math-quiz'
  | 'bank-lecture'
  | 'bank-study'
  | 'bank-core'
  | 'bank-quiz'
  | 'log-lecture'
  | 'log-study'
  | 'log-core'
  | 'log-quiz'
  | 'se-lecture'
  | 'se-study'
  | 'se-core'
  | 'se-quiz'
  | 'pct-reg-lecture'
  | 'pct-reg-study'
  | 'pct-reg-core'
  | 'pct-reg-quiz'
  | 'pct-lecture'
  | 'pct-study'
  | 'pct-core'
  | 'pct-quiz'
  | 'exp-p2a-lecture'
  | 'exp-p2a-study'
  | 'exp-p2a-core'
  | 'exp-p2a-quiz'
  | 'log-p2a-lecture'
  | 'log-p2a-study'
  | 'log-p2a-core'
  | 'log-p2a-quiz'
  | 'se-p2a-lecture'
  | 'se-p2a-study'
  | 'se-p2a-core'
  | 'se-p2a-quiz'
  | 'bcs-study'
  | 'bcs-quiz';

interface MathSectionProps {
  part: MathPart;
  onChangePart: (part: MathPart) => void;
  topic: MathTopicId;
  onChangeTopic: (topic: MathTopicId) => void;
  subView: MathSubView;
  onChangeSubView: (view: MathSubView) => void;
  statsByQuiz: Record<QuizId, QuizProgressStats>;
  onSyncStats: () => void;
  isDarkActive?: boolean;
  onToggleTheme?: () => void;
}

export const MathSection: React.FC<MathSectionProps> = ({
  part,
  onChangePart,
  topic,
  onChangeTopic,
  subView,
  onChangeSubView,
  statsByQuiz,
  onSyncStats,
  isDarkActive,
  onToggleTheme,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [bcs52View, setBcs52View] = useState<
    | null
    | { kind: 'part' }
    | { kind: 'topic'; topic: McqTopic; title: string }
  >(null);
  const [bcs52Tick, setBcs52Tick] = useState(0);

  const bcs52PartStats = useMemo(() => {
    void bcs52Tick;
    return summarizeBcs52Questions(
      getBcs52QuestionsByPart('math-logic'),
      readBcs52Progress()
    );
  }, [bcs52Tick]);

  const mathMeta = MATH_MODULES[0];
  const mathStats = statsByQuiz['math-exponent'];

  const logMeta = MATH_MODULES[1];
  const logStats = statsByQuiz['math-logarithm'];

  const seMeta = MATH_MODULES[2];
  const seStats = statsByQuiz['math-simple-equation'];

  const pctRegMeta = MATH_MODULES[3];
  const pctRegStats = statsByQuiz['math-percentage'];

  const pctMeta = MATH_P2A_MODULES[0];
  const pctStats = statsByQuiz['math-percentage-p2a'];

  const expP2aMeta = MATH_P2A_MODULES[1];
  const expP2aStats = statsByQuiz['math-exponent-p2a'];

  const logP2aMeta = MATH_P2A_MODULES[2];
  const logP2aStats = statsByQuiz['math-logarithm-p2a'];

  const seP2aMeta = MATH_P2A_MODULES[3];
  const seP2aStats = statsByQuiz['math-simple-equation-p2a'];

  const bankMeta = BANK_MATH_MODULES[0];
  const bankStats = statsByQuiz['bank-math-exponent'];

  const isMathPart = part === 'math' || part === 'math-usual' || part === 'math-p2a';
  const isLogTopic = topic === 'math-logarithm';
  const isSeTopic = topic === 'math-simple-equation';
  const isPctRegTopic = topic === 'math-percentage';
  const isPctTopic = topic === 'math-percentage-p2a';
  const isExpP2aTopic = topic === 'math-exponent-p2a';
  const isLogP2aTopic = topic === 'math-logarithm-p2a';
  const isSeP2aTopic = topic === 'math-simple-equation-p2a';
  const activeMeta =
    topic === 'bank-math-exponent' || part === 'bank-math'
      ? bankMeta
      : isSeP2aTopic
        ? seP2aMeta
        : isLogP2aTopic
          ? logP2aMeta
          : isExpP2aTopic
            ? expP2aMeta
            : isPctTopic || part === 'math-p2a'
              ? pctMeta
              : isPctRegTopic
                ? pctRegMeta
                : isLogTopic
                  ? logMeta
                  : isSeTopic
                    ? seMeta
                    : mathMeta;
  const activeStats =
    topic === 'bank-math-exponent' || part === 'bank-math'
      ? bankStats
      : isSeP2aTopic
        ? seP2aStats
        : isLogP2aTopic
          ? logP2aStats
          : isExpP2aTopic
            ? expP2aStats
            : isPctTopic || part === 'math-p2a'
              ? pctStats
              : isPctRegTopic
                ? pctRegStats
                : isLogTopic
                  ? logStats
                  : isSeTopic
                    ? seStats
                    : mathStats;
  const partTitle =
    part === 'bank-math'
      ? 'Bank Math'
      : part === 'math-usual'
        ? 'Regular Chapters (নিয়মিত অধ্যায়)'
        : part === 'math-p2a'
          ? 'P2A Topic-Wise (P2A টপিকভিত্তিক)'
          : 'Math (সাধারণ গণিত)';

  const usualTotalQ =
    mathMeta.totalQuestions +
    logMeta.totalQuestions +
    seMeta.totalQuestions +
    pctRegMeta.totalQuestions;
  const usualAnswered =
    mathStats.answered +
    logStats.answered +
    seStats.answered +
    pctRegStats.answered;
  const usualCompletion =
    usualTotalQ > 0 ? Math.round((usualAnswered / usualTotalQ) * 100) : 0;

  const p2aMathTotalQ =
    pctMeta.totalQuestions +
    expP2aMeta.totalQuestions +
    logP2aMeta.totalQuestions +
    seP2aMeta.totalQuestions;
  const p2aMathAnswered =
    pctStats.answered +
    expP2aStats.answered +
    logP2aStats.answered +
    seP2aStats.answered;
  const p2aMathCompletion =
    p2aMathTotalQ > 0 ? Math.round((p2aMathAnswered / p2aMathTotalQ) * 100) : 0;

  const generalTotalQ = usualTotalQ + p2aMathTotalQ;
  const generalAnswered = usualAnswered + p2aMathAnswered;
  const generalCompletion =
    generalTotalQ > 0 ? Math.round((generalAnswered / generalTotalQ) * 100) : 0;

  const filteredPartModules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list =
      part === 'math-p2a'
        ? MATH_P2A_MODULES
        : part === 'math-usual'
          ? MATH_MODULES
          : BANK_MATH_MODULES;
    if (!q || part === null || part === 'math') return list;
    return list.filter((m) => {
      const keywords =
        m.id === 'math-exponent'
          ? 'exponent সূচক পাওয়ার ভিত্তি বর্গমূল khairul bcs'
          : m.id === 'math-logarithm'
            ? 'logarithm log লগারিদম ভিত্তি khairul preceptors digest'
            : m.id === 'math-simple-equation'
              ? 'simple equation সরল সমীকরণ ভগ্নাংশ আড়গুণন লিখিত khairul'
              : m.id === 'math-percentage'
                ? 'percentage shotkora শতকরা ভ্যাট ক্ষেত্রফল মূল্য ব্যবহার ভেনচিত্র khairul bcs'
                : m.id === 'math-percentage-p2a'
                  ? 'percentage shotkora শতকরা p2a ভ্যাট ক্ষেত্রফল মূল্য ব্যবহার ভেনচিত্র khairul'
                  : m.id === 'math-exponent-p2a'
                    ? 'exponent সূচক chuchok p2a mr-25 সমীকরণ দ্বিঘাত ঋণাত্মক ঘাত bcs khairul'
                    : m.id === 'math-logarithm-p2a'
                      ? 'logarithm log লগারিদম p2a mr-26 mr-27 ভিত্তি মান সূত্র ধারা bcs khairul'
                      : m.id === 'math-simple-equation-p2a'
                        ? 'simple equation সরল সমীকরণ সহসমীকরণ p2a mr-28 mr-29 mr-30 অঙ্ক বয়স ভগ্নাংশ bcs khairul'
                        : 'exponent bank math working tools bcs ibps bibm iba fbs eminent';
      return (
        m.title.toLowerCase().includes(q) ||
        m.subtitle.toLowerCase().includes(q) ||
        m.source.toLowerCase().includes(q) ||
        keywords.includes(q)
      );
    });
  }, [part, searchQuery]);

  if (bcs52View?.kind === 'topic') {
    const questions = getBcs52QuestionsByMappedTopic(bcs52View.topic);
    return (
      <Bcs52ChapterViewer
        title={bcs52View.title}
        subtitle={`৩৫তম–৫০তম বিসিএস · BCS 52 প্রশ্নব্যাংক · ${questions.length}টি প্রশ্ন`}
        questions={questions}
        onBack={() => {
          setBcs52View(null);
          setBcs52Tick((t) => t + 1);
        }}
        onProgressChange={() => setBcs52Tick((t) => t + 1)}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (bcs52View?.kind === 'part') {
    return (
      <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-4 sm:px-6 lg:py-6">
        <Bcs52Browser
          lockedPartId="math-logic"
          rootLabel="BCS 52 · গাণিতিক যুক্তি"
          backLabel="Math"
          onBack={() => {
            setBcs52View(null);
            setBcs52Tick((t) => t + 1);
          }}
          isDarkActive={isDarkActive}
          onToggleTheme={onToggleTheme}
        />
      </section>
    );
  }

  if (subView === 'bcs-study') {
    const bcsCount = countBcsQuestions(activeMeta.id);
    return (
      <McqStudyViewer
        topic={activeMeta.id}
        title={activeMeta.title}
        subtitle={`BCS Exam Questions · ${bcsCount} Qs`}
        onlyBcs
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('bcs-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'bcs-quiz') {
    return (
      <NativeQuizViewer
        activeModule={activeMeta}
        topic={activeMeta.id}
        onlyBcs
        onBack={() => onChangeSubView('overview')}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'math-lecture') {
    return (
      <MathLectureViewer
        variant="math"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('math-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'math-study') {
    return (
      <McqStudyViewer
        topic="math-exponent"
        title={mathMeta.title}
        subtitle={`${mathMeta.source} · ${mathMeta.totalQuestions} MCQs`}
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('math-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'math-quiz') {
    return (
      <NativeQuizViewer
        activeModule={mathMeta}
        topic="math-exponent"
        onBack={() => onChangeSubView('overview')}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'bank-lecture') {
    return (
      <MathLectureViewer
        variant="bank-math"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('bank-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'bank-study') {
    return (
      <McqStudyViewer
        topic="bank-math-exponent"
        title={bankMeta.title}
        subtitle={`${bankMeta.source} · ${bankMeta.totalQuestions} MCQs`}
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('bank-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'math-core') {
    return (
      <TopicCoreRulesViewer
        topic="math-exponent"
        title={mathMeta.title}
        subtitle={`${mathMeta.source} · ${mathMeta.totalQuestions} Qs → Core Formulas`}
        modeLabel="Core Formulas"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('math-quiz');
        }}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'bank-core') {
    return (
      <TopicCoreRulesViewer
        topic="bank-math-exponent"
        title={bankMeta.title}
        subtitle={`${bankMeta.source} · ${bankMeta.totalQuestions} Qs → Core Formulas`}
        modeLabel="Core Formulas"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('bank-quiz');
        }}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'bank-quiz') {
    return (
      <NativeQuizViewer
        activeModule={bankMeta}
        topic="bank-math-exponent"
        onBack={() => onChangeSubView('overview')}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'log-lecture') {
    return (
      <MathLectureViewer
        variant="logarithm"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('log-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'log-study') {
    return (
      <McqStudyViewer
        topic="math-logarithm"
        title={logMeta.title}
        subtitle={`${logMeta.source} · ${logMeta.totalQuestions} MCQs`}
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('log-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'log-core') {
    return (
      <TopicCoreRulesViewer
        topic="math-logarithm"
        title={logMeta.title}
        subtitle={`${logMeta.source} · ${logMeta.totalQuestions} Qs → Core Formulas`}
        modeLabel="Core Formulas"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('log-quiz');
        }}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'log-quiz') {
    return (
      <NativeQuizViewer
        activeModule={logMeta}
        topic="math-logarithm"
        onBack={() => onChangeSubView('overview')}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'se-lecture') {
    return (
      <MathLectureViewer
        variant="simple-equation"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('se-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'se-study') {
    return (
      <McqStudyViewer
        topic="math-simple-equation"
        title={seMeta.title}
        subtitle={`${seMeta.source} · ${seMeta.totalQuestions} MCQs`}
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('se-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'se-core') {
    return (
      <TopicCoreRulesViewer
        topic="math-simple-equation"
        title={seMeta.title}
        subtitle={`${seMeta.source} · ${seMeta.totalQuestions} Qs → Core Formulas`}
        modeLabel="Core Formulas"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('se-quiz');
        }}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'se-quiz') {
    return (
      <NativeQuizViewer
        activeModule={seMeta}
        topic="math-simple-equation"
        onBack={() => onChangeSubView('overview')}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'pct-lecture') {
    return (
      <MathLectureViewer
        variant="percentage-p2a"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('pct-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'pct-study') {
    return (
      <McqStudyViewer
        topic="math-percentage-p2a"
        title={pctMeta.title}
        subtitle={`${pctMeta.source} · ${pctMeta.totalQuestions} MCQs`}
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('pct-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'pct-core') {
    return (
      <TopicCoreRulesViewer
        topic="math-percentage-p2a"
        title={pctMeta.title}
        subtitle={`${pctMeta.source} · ${pctMeta.totalQuestions} Qs → Core Formulas`}
        modeLabel="Core Formulas"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('pct-quiz');
        }}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'pct-quiz') {
    return (
      <NativeQuizViewer
        activeModule={pctMeta}
        topic="math-percentage-p2a"
        onBack={() => onChangeSubView('overview')}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'exp-p2a-lecture') {
    return (
      <MathLectureViewer
        variant="exponent-p2a"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('exp-p2a-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'exp-p2a-study') {
    return (
      <McqStudyViewer
        topic="math-exponent-p2a"
        title={expP2aMeta.title}
        subtitle={`${expP2aMeta.source} · ${expP2aMeta.totalQuestions} MCQs`}
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('exp-p2a-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'exp-p2a-core') {
    return (
      <TopicCoreRulesViewer
        topic="math-exponent-p2a"
        title={expP2aMeta.title}
        subtitle={`${expP2aMeta.source} · ${expP2aMeta.totalQuestions} Qs → Core Formulas`}
        modeLabel="Core Formulas"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('exp-p2a-quiz');
        }}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'exp-p2a-quiz') {
    return (
      <NativeQuizViewer
        activeModule={expP2aMeta}
        topic="math-exponent-p2a"
        onBack={() => onChangeSubView('overview')}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'pct-reg-lecture') {
    return (
      <MathLectureViewer
        variant="percentage"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('pct-reg-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'pct-reg-study') {
    return (
      <McqStudyViewer
        topic="math-percentage"
        title={pctRegMeta.title}
        subtitle={`${pctRegMeta.source} · ${pctRegMeta.totalQuestions} MCQs`}
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('pct-reg-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'pct-reg-core') {
    return (
      <TopicCoreRulesViewer
        topic="math-percentage"
        title={pctRegMeta.title}
        subtitle={`${pctRegMeta.source} · ${pctRegMeta.totalQuestions} Qs → Core Formulas`}
        modeLabel="Core Formulas"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('pct-reg-quiz');
        }}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'pct-reg-quiz') {
    return (
      <NativeQuizViewer
        activeModule={pctRegMeta}
        topic="math-percentage"
        onBack={() => onChangeSubView('overview')}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'log-p2a-lecture') {
    return (
      <MathLectureViewer
        variant="logarithm-p2a"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('log-p2a-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'log-p2a-study') {
    return (
      <McqStudyViewer
        topic="math-logarithm-p2a"
        title={logP2aMeta.title}
        subtitle={`${logP2aMeta.source} · ${logP2aMeta.totalQuestions} MCQs`}
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('log-p2a-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'log-p2a-core') {
    return (
      <TopicCoreRulesViewer
        topic="math-logarithm-p2a"
        title={logP2aMeta.title}
        subtitle={`${logP2aMeta.source} · ${logP2aMeta.totalQuestions} Qs → Core Formulas`}
        modeLabel="Core Formulas"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('log-p2a-quiz');
        }}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'log-p2a-quiz') {
    return (
      <NativeQuizViewer
        activeModule={logP2aMeta}
        topic="math-logarithm-p2a"
        onBack={() => onChangeSubView('overview')}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'se-p2a-lecture') {
    return (
      <MathLectureViewer
        variant="simple-equation-p2a"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('se-p2a-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'se-p2a-study') {
    return (
      <McqStudyViewer
        topic="math-simple-equation-p2a"
        title={seP2aMeta.title}
        subtitle={`${seP2aMeta.source} · ${seP2aMeta.totalQuestions} MCQs`}
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('se-p2a-quiz');
        }}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'se-p2a-core') {
    return (
      <TopicCoreRulesViewer
        topic="math-simple-equation-p2a"
        title={seP2aMeta.title}
        subtitle={`${seP2aMeta.source} · ${seP2aMeta.totalQuestions} Qs → Core Formulas`}
        modeLabel="Core Formulas"
        onBack={() => onChangeSubView('overview')}
        onStartQuiz={() => {
          onSyncStats();
          onChangeSubView('se-p2a-quiz');
        }}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  if (subView === 'se-p2a-quiz') {
    return (
      <NativeQuizViewer
        activeModule={seP2aMeta}
        topic="math-simple-equation-p2a"
        onBack={() => onChangeSubView('overview')}
        onSyncStats={onSyncStats}
        isDarkActive={isDarkActive}
        onToggleTheme={onToggleTheme}
      />
    );
  }

  const totalMathAll = generalTotalQ + bankMeta.totalQuestions;
  const mathCoreCount = getTopicConceptSummary('math-exponent').totalConcepts;
  const bankCoreCount = getTopicConceptSummary('bank-math-exponent').totalConcepts;
  const logCoreCount = getTopicConceptSummary('math-logarithm').totalConcepts;
  const seCoreCount = getTopicConceptSummary('math-simple-equation').totalConcepts;
  const pctRegCoreCount = getTopicConceptSummary('math-percentage').totalConcepts;
  const pctCoreCount = getTopicConceptSummary('math-percentage-p2a').totalConcepts;
  const expP2aCoreCount = getTopicConceptSummary('math-exponent-p2a').totalConcepts;
  const logP2aCoreCount = getTopicConceptSummary('math-logarithm-p2a').totalConcepts;
  const seP2aCoreCount = getTopicConceptSummary('math-simple-equation-p2a').totalConcepts;
  const activeCoreCount =
    activeMeta.id === 'math-exponent'
      ? mathCoreCount
      : activeMeta.id === 'math-logarithm'
        ? logCoreCount
        : activeMeta.id === 'math-simple-equation'
          ? seCoreCount
          : activeMeta.id === 'math-percentage'
            ? pctRegCoreCount
            : activeMeta.id === 'math-percentage-p2a'
              ? pctCoreCount
              : activeMeta.id === 'math-exponent-p2a'
                ? expP2aCoreCount
                : activeMeta.id === 'math-logarithm-p2a'
                  ? logP2aCoreCount
                  : activeMeta.id === 'math-simple-equation-p2a'
                    ? seP2aCoreCount
                    : bankCoreCount;

  const activeBcs52Count = countBcs52QuestionsForTopic(activeMeta.id as McqTopic);

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-4 sm:px-6 lg:py-6">
      {/* Header */}
      <div className="pb-4">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Math · 3 parts · Math ({generalTotalQ} Qs), Bank Math ({bankMeta.totalQuestions} Qs) &amp; BCS 52 ({bcs52PartStats.total} Qs) · {totalMathAll} Unique Qs
        </p>
        <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100 [text-wrap:balance]">
          Math
        </h1>
      </div>

      {/* Level 1: Root folder list (2 parts in list order) */}
      {part === null ? (
        <ExplorerList>
          <ExplorerRow
            index={1}
            kind="folder"
            icon={<Folder className="h-4 w-4" />}
            title="Math (সাধারণ গণিত)"
            subtitle={`2 parts · নিয়মিত অধ্যায় (${usualTotalQ} Qs) ও P2A টপিকভিত্তিক (${p2aMathTotalQ} Qs)`}
            rightLabel={`${generalTotalQ} Qs`}
            progressPercent={generalCompletion}
            onClick={() => {
              onSyncStats();
              onChangeTopic(null);
              onChangePart('math');
            }}
          />
          <ExplorerRow
            index={2}
            kind="folder"
            icon={<Folder className="h-4 w-4" />}
            title="Bank Math"
            subtitle={`1 topic · ${bankMeta.title} · ${bankMeta.totalQuestions} Qs · Eminent 7 in 1, IBA & BIBM`}
            rightLabel={`${bankMeta.totalQuestions} Qs`}
            progressPercent={bankStats.completion}
            onClick={() => {
              onSyncStats();
              onChangeTopic(null);
              onChangePart('bank-math');
            }}
          />
          <ExplorerRow
            index={3}
            kind="folder"
            icon={<Folder className="h-4 w-4" />}
            title="BCS 52 · গাণিতিক যুক্তি"
            subtitle={`১৬টি অধ্যায় · ${countBcs52QuestionsByPart('math-logic')} Qs · ৩৫তম–৫০তম বিসিএস`}
            rightLabel={`${bcs52PartStats.total} Qs`}
            progressPercent={bcs52PartStats.percent}
            onClick={() => setBcs52View({ kind: 'part' })}
          />
        </ExplorerList>
      ) : topic !== null ? (
        /* Level 3: Inside selected Math/Bank Math topic */
        <div>
          <ExplorerBreadcrumb
            segments={[
              {
                label: 'Math',
                onClick: () => {
                  onChangeTopic(null);
                  onChangePart(null);
                },
              },
              ...(part === 'math-usual' || part === 'math-p2a'
                ? [
                    {
                      label: 'সাধারণ গণিত',
                      onClick: () => {
                        onChangeTopic(null);
                        onChangePart('math');
                      },
                    },
                  ]
                : []),
              {
                label: partTitle,
                onClick: () => onChangeTopic(null),
              },
              { label: activeMeta.title },
            ]}
            onBack={() => onChangeTopic(null)}
          />

          <div className="mb-3 flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 sm:px-5 dark:border-[#262a34] dark:bg-[#1b1e24]">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {activeMeta.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {activeMeta.source} ·{' '}
                {activeStats.answered > 0
                  ? `${activeStats.answered}/${activeMeta.totalQuestions} done · ${activeStats.accuracy}% accuracy`
                  : `${activeMeta.totalQuestions} unique MCQs + full lecture notes`}
                {activeStats.hardCount > 0 ? ` · ${activeStats.hardCount} hard` : ''}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span className="text-xs font-semibold tabular-nums text-[#0077CC] dark:text-[#38BDF8]">
                {activeStats.remaining} left
              </span>
              <ProgressRing percent={activeStats.completion} size={40} strokeWidth={3.5} />
            </div>
          </div>

          <ExplorerList>
            <ExplorerRow
              index={1}
              kind="file"
              icon={<BookText className="h-4 w-4" />}
              title={
                isMathPart ? 'Lecture · লেকচার' : 'Lecture · Working Tools'
              }
              subtitle={
                activeMeta.id === 'math-exponent'
                  ? '১৫টি সূত্র, পাওয়ার চার্ট ও সমাধান কৌশল'
                  : activeMeta.id === 'math-logarithm'
                    ? '৯টি মূল সূত্র, প্রয়োজনীয় শর্তাবলি ও সমাধান কৌশল'
                    : activeMeta.id === 'math-simple-equation'
                      ? 'আড়গুণন শর্টকাট, ভগ্নাংশের সমীকরণ, Practice ও লিখিত সমাধান'
                      : activeMeta.id === 'math-percentage'
                        ? 'শতকরার সব সূত্র, ভগ্নাংশ চার্ট, ক্ষেত্রফল, মূল্য ও ভেনচিত্র সমাধান'
                        : activeMeta.id === 'math-percentage-p2a'
                          ? 'P2A mr-1 থেকে mr-5 ও পাস-ফেল ভেনচিত্রের নির্বাচিত সূত্র ও উদাহরণ'
                          : activeMeta.id === 'math-exponent-p2a'
                            ? 'P2A mr-25: সম-ভিত্তি, দ্বিঘাত রূপান্তর, ঋণাত্মক ঘাত ও বিসিএস সমাধান'
                            : activeMeta.id === 'math-logarithm-p2a'
                              ? 'P2A mr-26, mr-27: ভিত্তি নির্ণয়, মান ও সূত্র প্রয়োগ ও বিসিএস সমাধান'
                              : activeMeta.id === 'math-simple-equation-p2a'
                                ? 'P2A mr-28–30: সহসমীকরণ, অঙ্ক-বয়স, ভগ্নাংশ ও বিসিএস সমাধান'
                                : 'Index laws, K-method, IBA & BIBM patterns'
              }
              rightLabel="Lecture"
              onClick={() =>
                onChangeSubView(
                  activeMeta.id === 'math-exponent'
                    ? 'math-lecture'
                    : activeMeta.id === 'math-logarithm'
                      ? 'log-lecture'
                      : activeMeta.id === 'math-simple-equation'
                        ? 'se-lecture'
                        : activeMeta.id === 'math-percentage'
                          ? 'pct-reg-lecture'
                          : activeMeta.id === 'math-percentage-p2a'
                            ? 'pct-lecture'
                            : activeMeta.id === 'math-exponent-p2a'
                              ? 'exp-p2a-lecture'
                              : activeMeta.id === 'math-logarithm-p2a'
                                ? 'log-p2a-lecture'
                                : activeMeta.id === 'math-simple-equation-p2a'
                                  ? 'se-p2a-lecture'
                                  : 'bank-lecture'
                )
              }
            />
            <ExplorerRow
              index={2}
              kind="file"
              icon={<Eye className="h-4 w-4" />}
              title={`MCQ Practice (${activeMeta.totalQuestions} Qs)`}
              subtitle={
                isMathPart
                  ? 'উত্তর দেখুন ও ধাপে ধাপে সমাধান পড়ুন'
                  : 'Reveal answers & step-by-step solutions'
              }
              rightLabel="Study"
              onClick={() =>
                onChangeSubView(
                  activeMeta.id === 'math-exponent'
                    ? 'math-study'
                    : activeMeta.id === 'math-logarithm'
                      ? 'log-study'
                      : activeMeta.id === 'math-simple-equation'
                        ? 'se-study'
                        : activeMeta.id === 'math-percentage'
                          ? 'pct-reg-study'
                          : activeMeta.id === 'math-percentage-p2a'
                            ? 'pct-study'
                            : activeMeta.id === 'math-exponent-p2a'
                              ? 'exp-p2a-study'
                              : activeMeta.id === 'math-logarithm-p2a'
                                ? 'log-p2a-study'
                                : activeMeta.id === 'math-simple-equation-p2a'
                                  ? 'se-p2a-study'
                                  : 'bank-study'
                )
              }
            />
            <ExplorerRow
              index={3}
              kind="file"
              icon={<Layers className="h-4 w-4" />}
              title={`Core Formulas (${activeCoreCount})`}
              subtitle={`${activeMeta.totalQuestions} Qs → ${activeCoreCount} formulas + examples`}
              rightLabel={`${activeCoreCount} formulas`}
              onClick={() =>
                onChangeSubView(
                  activeMeta.id === 'math-exponent'
                    ? 'math-core'
                    : activeMeta.id === 'math-logarithm'
                      ? 'log-core'
                      : activeMeta.id === 'math-simple-equation'
                        ? 'se-core'
                        : activeMeta.id === 'math-percentage'
                          ? 'pct-reg-core'
                          : activeMeta.id === 'math-percentage-p2a'
                            ? 'pct-core'
                            : activeMeta.id === 'math-exponent-p2a'
                              ? 'exp-p2a-core'
                              : activeMeta.id === 'math-logarithm-p2a'
                                ? 'log-p2a-core'
                                : activeMeta.id === 'math-simple-equation-p2a'
                                  ? 'se-p2a-core'
                                  : 'bank-core'
                )
              }
            />
            <ExplorerRow
              index={4}
              kind="file"
              icon={<Award className="h-4 w-4" />}
              title={`BCS Questions (${countBcsQuestions(activeMeta.id)} Qs)`}
              subtitle="কেবল বিসিএস প্রিলিমিনারি ও লিখিত পরীক্ষার প্রশ্ন"
              rightLabel="BCS Only"
              onClick={() => onChangeSubView('bcs-study')}
            />
            {activeBcs52Count > 0 && (
              <ExplorerRow
                index={5}
                kind="file"
                icon={<Award className="h-4 w-4" />}
                title={`BCS 52 Questions (${activeBcs52Count} Qs)`}
                subtitle="৩৫তম–৫০তম বিসিএস · BCS 52 প্রশ্নব্যাংক (অধ্যায়ভিত্তিক)"
                rightLabel="BCS 52"
                onClick={() =>
                  setBcs52View({
                    kind: 'topic',
                    topic: activeMeta.id as McqTopic,
                    title: `${activeMeta.title} · BCS 52`,
                  })
                }
              />
            )}
            <ExplorerRow
              index={activeBcs52Count > 0 ? 6 : 5}
              kind="file"
              icon={<CheckSquare className="h-4 w-4" />}
              title={
                isMathPart
                  ? `Quiz · অনুশীলন (${activeMeta.totalQuestions} Qs)`
                  : `Quiz · Test Mode (${activeMeta.totalQuestions} Qs)`
              }
              subtitle={
                activeStats.hasActiveBatch
                  ? `Resume batch (${activeStats.activeBatchPos}/${activeStats.activeBatchTotal})`
                  : activeMeta.id === 'math-exponent'
                    ? "Khairul's Basic Math & BCS MCQs"
                    : activeMeta.id === 'math-logarithm'
                      ? "Khairul's Basic Math & Preceptors' Digest MCQs"
                      : activeMeta.id === 'math-simple-equation'
                        ? "Khairul's Basic Math (পৃষ্ঠা ৬১৬–৬৩৯) MCQs"
                        : activeMeta.id === 'math-percentage'
                          ? "Khairul's Basic Math (পৃষ্ঠা ২৭৪–৩২১) ও বিসিএস শতকরা MCQs"
                          : activeMeta.id === 'math-percentage-p2a'
                            ? "Khairul's Basic Math · P2A নির্বাচিত শতকরা MCQs"
                            : activeMeta.id === 'math-exponent-p2a'
                              ? "P2A mr-25 · নির্বাচিত সূচকীয় সমীকরণ ও বিসিএস MCQs"
                              : activeMeta.id === 'math-logarithm-p2a'
                                ? "P2A mr-26, mr-27 · নির্বাচিত লগারিদম ও বিসিএস MCQs"
                                : activeMeta.id === 'math-simple-equation-p2a'
                                  ? "P2A mr-28–30 · নির্বাচিত সরল সমীকরণ ও বিসিএস MCQs"
                                  : 'Eminent Bank, Arts, FBS, BIBM & IBA MCQs'
              }
              rightLabel={activeStats.hasActiveBatch ? 'Resume' : 'Start Quiz'}
              highlight
              onClick={() => {
                onSyncStats();
                onChangeSubView(
                  activeMeta.id === 'math-exponent'
                    ? 'math-quiz'
                    : activeMeta.id === 'math-logarithm'
                      ? 'log-quiz'
                      : activeMeta.id === 'math-simple-equation'
                        ? 'se-quiz'
                        : activeMeta.id === 'math-percentage'
                          ? 'pct-reg-quiz'
                          : activeMeta.id === 'math-percentage-p2a'
                            ? 'pct-quiz'
                            : activeMeta.id === 'math-exponent-p2a'
                              ? 'exp-p2a-quiz'
                              : activeMeta.id === 'math-logarithm-p2a'
                                ? 'log-p2a-quiz'
                                : activeMeta.id === 'math-simple-equation-p2a'
                                  ? 'se-p2a-quiz'
                                  : 'bank-quiz'
                );
              }}
            />
          </ExplorerList>
        </div>
      ) : part === 'math' ? (
        /* Level 2A: Inside General Math -> Choose between Regular Chapters & P2A Topic-Wise */
        <div>
          <ExplorerBreadcrumb
            segments={[
              { label: 'Math', onClick: () => onChangePart(null) },
              { label: 'Math (সাধারণ গণিত)' },
            ]}
            onBack={() => onChangePart(null)}
          />
          <ExplorerList>
            <ExplorerRow
              index={1}
              kind="folder"
              icon={<Folder className="h-4 w-4" />}
              title="Regular Chapters (নিয়মিত অধ্যায়)"
              subtitle={`4 chapters · ${mathMeta.shortTitle}, ${logMeta.shortTitle}, ${seMeta.shortTitle} ও ${pctRegMeta.shortTitle} · ${usualTotalQ} Qs`}
              rightLabel={`${usualTotalQ} Qs`}
              progressPercent={usualCompletion}
              onClick={() => {
                onSyncStats();
                onChangeTopic(null);
                onChangePart('math-usual');
              }}
            />
            <ExplorerRow
              index={2}
              kind="folder"
              icon={<Folder className="h-4 w-4" />}
              title="P2A Topic-Wise (P2A টপিকভিত্তিক গণিত)"
              subtitle={`4 topics · ${pctMeta.shortTitle}, ${expP2aMeta.shortTitle}, ${logP2aMeta.shortTitle} ও ${seP2aMeta.shortTitle} · P2A নির্বাচিত অঙ্ক (${p2aMathTotalQ} Qs)`}
              rightLabel={`${p2aMathTotalQ} Qs`}
              progressPercent={p2aMathCompletion}
              onClick={() => {
                onSyncStats();
                onChangeTopic(null);
                onChangePart('math-p2a');
              }}
            />
          </ExplorerList>
        </div>
      ) : (
        /* Level 2: Inside Math-Usual, Math-P2A, or Bank Math (topic folder list) */
        <div>
          <ExplorerBreadcrumb
            segments={[
              { label: 'Math', onClick: () => onChangePart(null) },
              ...(part === 'math-usual' || part === 'math-p2a'
                ? [
                    {
                      label: 'সাধারণ গণিত',
                      onClick: () => onChangePart('math'),
                    },
                  ]
                : []),
              { label: partTitle },
            ]}
            onBack={() =>
              onChangePart(
                part === 'math-usual' || part === 'math-p2a' ? 'math' : null
              )
            }
          />

          <div className="relative mb-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                part === 'math-p2a'
                  ? 'Search শতকরা, সূচক, লগারিদম, সরল সমীকরণ, P2A, mr-1, mr-25–30...'
                  : isMathPart
                    ? 'Search সূচক, লগারিদম, সরল সমীকরণ, শতকরা, সূত্র, খাইরুলস...'
                    : 'Search Exponent, Bank Math, Eminent 7 in 1, BIBM, IBA...'
              }
              aria-label="Search Math topics"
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

          {filteredPartModules.length === 0 ? (
            <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-8 text-center text-sm text-slate-500 dark:border-[#262a34] dark:bg-[#1b1e24] dark:text-slate-400">
              No {partTitle} topics match &ldquo;{searchQuery}&rdquo;.
            </div>
          ) : (
            <ExplorerList>
              {filteredPartModules.map((mod, idx) => {
                const modStats = statsByQuiz[mod.id];
                const coreCount = getTopicConceptSummary(mod.id).totalConcepts;
                const modBcs52Count = countBcs52QuestionsForTopic(mod.id as McqTopic);
                return (
                  <ExplorerRow
                    key={mod.id}
                    index={idx + 1}
                    kind="folder"
                    icon={<Folder className="h-4 w-4" />}
                    title={mod.title}
                    subtitle={`${mod.source} · ${mod.totalQuestions} Qs · ${coreCount} core formulas · ${modBcs52Count > 0 ? 6 : 5} items inside`}
                    rightLabel={`${modStats.remaining} left`}
                    progressPercent={modStats.completion}
                    onClick={() => {
                      onSyncStats();
                      onChangeTopic(mod.id as MathTopicId);
                    }}
                  />
                );
              })}
            </ExplorerList>
          )}
        </div>
      )}
    </section>
  );
};
