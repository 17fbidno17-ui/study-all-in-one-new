import { GERUND_PARTICIPLE_MCQS } from './gerundParticipleMcqs';
import { NOUN_DETERMINER_ARTICLE_NUMBER_MCQS } from './nounDeterminerArticleNumberMcqs';
import { RIGHT_FORM_OF_VERB_MCQS } from './rightFormOfVerbMcqs';
import {
  BANK_MATH_EXPONENT_MCQS,
  MATH_EXPONENT_MCQS,
  MATH_LOGARITHM_MCQS,
} from './mathMcqs';
import { MATH_SIMPLE_EQUATION_MCQS } from './simpleEquationMcqs';
import { MATH_PERCENTAGE_MCQS } from './percentageMcqs';
import { MATH_PERCENTAGE_P2A_MCQS } from './percentageP2aMcqs';
import { MATH_EXPONENT_P2A_MCQS } from './exponentP2aMcqs';
import { MATH_LOGARITHM_P2A_MCQS } from './logarithmP2aMcqs';
import { MATH_SIMPLE_EQUATION_P2A_MCQS } from './simpleEquationP2aMcqs';
import { BLOOD_RELATION_MCQS, CODING_DECODING_MCQS } from './mentalAbilityMcqs';
import { BCS_ADDITIONAL_MCQS } from './bcsAdditionalMcqs';
import { PREVIOUS_BCS_CHAPTERWISE_MCQS } from './previousBcsChapterwise';
import { RECENT_2026_MCQS } from './recent2026Mcqs';

const bcsExtraFor = (topic: QuizId) => [
  ...BCS_ADDITIONAL_MCQS.filter((q) => q.topic === topic),
  ...PREVIOUS_BCS_CHAPTERWISE_MCQS.filter((q) => q.topic === topic),
  ...RECENT_2026_MCQS.filter((q) => q.topic === topic),
];

export type SubjectId = 'english' | 'bangla' | 'math' | 'mental-ability';
export type QuizId =
  | 'preposition'
  | 'sentence'
  | 'gerund-participle'
  | 'noun-determiner-article-number'
  | 'right-form-of-verb'
  | 'sandhi'
  | 'math-exponent'
  | 'bank-math-exponent'
  | 'math-logarithm'
  | 'math-simple-equation'
  | 'math-percentage'
  | 'math-percentage-p2a'
  | 'math-exponent-p2a'
  | 'math-logarithm-p2a'
  | 'math-simple-equation-p2a'
  | 'mental-coding'
  | 'mental-blood';

export interface QuizSessionRecord {
  date: string;
  total: number;
  correct: number;
  label?: string;
}

export interface QuizModuleMeta {
  id: QuizId;
  subject: SubjectId;
  subSection: 'grammar' | 'bekoron' | 'math' | 'math-p2a' | 'bank-math' | 'coding' | 'blood-relation';
  kicker: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  source: string;
  htmlPath: string;
  storageKey: string;
  totalQuestions: number;
  hasLecture?: boolean;
  answerKey: number[];
}

export interface QuizProgressStats {
  answered: number;
  correct: number;
  wrong: number;
  remaining: number;
  hardCount: number;
  accuracy: number;
  completion: number;
  hasActiveBatch: boolean;
  activeBatchPos: number;
  activeBatchTotal: number;
  history: QuizSessionRecord[];
}

export const ENGLISH_GRAMMAR_MODULES: QuizModuleMeta[] = [
  {
    id: 'preposition',
    subject: 'english',
    subSection: 'grammar',
    kicker: 'English Grammar · Topic 01',
    title: 'Preposition Quiz',
    shortTitle: 'Preposition',
    subtitle:
      'Practice appropriate prepositions, fixed collocations, and contextual usage with exam tags, most repeated markers, and importance 1–3.',
    source: 'Eminent 7 in 1',
    htmlPath: '/assets/aistudio/preposition_34c1530b.html',
    storageKey: 'prepQuiz_v2',
    totalQuestions: 130,
    answerKey: [
      3, 2, 0, 1, 2, 0, 2, 3, 1, 1, 1, 3, 1, 1, 0, 0, 1, 1, 0, 1, 2, 2, 3, 1, 2, 0,
      1, 0, 2, 2, 0, 0, 1, 0, 1, 3, 3, 2, 3, 1, 1, 2, 2, 1, 3, 0, 2, 1, 1, 0, 3, 2,
      1, 3, 1, 0, 0, 0, 0, 3, 0, 3, 3, 3, 4, 1, 1, 0, 2, 2, 3, 0, 0, 3, 1, 0, 1, 0,
      0, 0, 2, 3, 2, 3, 2, 2, 1, 2, 0, 1, 0, 1, 1, 1, 2, 3, 0, 2, 2, 2, 1, 0, 1, 3,
      0, 1, 2, 3, 0, 2, 0, 1, 2, 1, 0, 0, 3, 1, 2, 3, 0, 2, 0, 2, 2, 1, 0, 1, 3, 4,
    ],
  },
  {
    id: 'sentence',
    subject: 'english',
    subSection: 'grammar',
    kicker: 'English Grammar · Topic 02',
    title: 'Sentence Transformation',
    shortTitle: 'Sentences',
    subtitle:
      'Transform Simple, Complex, Compound, Affirmative, and Negative sentences with university/BCS/bank exam citations, repeat counts, and importance 1–3.',
    source: 'MASTER',
    htmlPath: '/assets/aistudio/_simple_complex_compound_sentence_quiz_13701a3c.html',
    storageKey: 'sentQuiz_v1',
    totalQuestions: 161,
    answerKey: [
      1, 0, 2, 3, 0, 0, 3, 2, 1, 2, 0, 0, 0, 2, 1, 3, 0, 2, 3, 0, 1, 2, 3, 3, 0, 3,
      0, 1, 2, 3, 3, 3, 2, 1, 1, 3, 1, 3, 1, 0, 2, 1, 0, 0, 0, 1, 1, 0, 3, 2, 2, 2,
      3, 0, 2, 1, 0, 2, 3, 1, 1, 0, 0, 0, 2, 1, 0, 2, 1, 2, 1, 1, 0, 1, 0, 2, 0, 2,
      0, 0, 0, 3, 3, 0, 0, 1, 1, 1, 2, 3, 1, 1, 1, 1, 1, 2, 2, 3, 2, 0, 1, 0, 1, 2,
      1, 1, 1, 2, 3, 0, 0, 3, 1, 0, 3, 1, 3, 2, 0, 2, 1, 2, 0, 2, 1, 0, 3, 2, 3, 1,
      1, 1, 1, 2, 2, 2, 3, 0, 1, 0, 2, 1, 3, 0, 0, 1, 0, 0, 1, 2, 3, 3, 2, 3, 2, 1,
      0, 1, 2, 1, 3,
    ],
  },
  {
    id: 'gerund-participle',
    subject: 'english',
    subSection: 'grammar',
    kicker: 'English Grammar · Topic 03',
    title: 'Gerund and Participle',
    shortTitle: 'Gerund & Participle',
    subtitle:
      'Verbals / Non-finite Verbs, 7 positions of Gerund, Infinitive, Present vs Past Participle, Verbal Noun, Participial Prepositions, identification tricks & 122 unique MCQs.',
    source: 'MASTER & English Magic',
    htmlPath: '',
    storageKey: 'gerundParticipleQuiz_v1',
    totalQuestions: GERUND_PARTICIPLE_MCQS.length + bcsExtraFor('gerund-participle').length,
    hasLecture: true,
    answerKey: [
      ...GERUND_PARTICIPLE_MCQS,
      ...bcsExtraFor('gerund-participle'),
    ].map((q) => q.correctIndex),
  },
  {
    id: 'noun-determiner-article-number',
    subject: 'english',
    subSection: 'grammar',
    kicker: 'English Grammar · Topic 04',
    title: 'Noun, Determiner, Article & Number',
    shortTitle: 'Noun · Det · Art · Num',
    subtitle:
      '5 Noun kinds, Collectives & Transformations, Countable/Uncountable & Determiners, A/An/The & Omissions, Number Plurals + 100 deduplicated PYQs.',
    source: 'MASTER, English Magic & Preceptors’ Digest',
    htmlPath: '',
    storageKey: 'nounDeterminerArticleNumberQuiz_v1',
    totalQuestions:
      NOUN_DETERMINER_ARTICLE_NUMBER_MCQS.length +
      bcsExtraFor('noun-determiner-article-number').length,
    hasLecture: true,
    answerKey: [
      ...NOUN_DETERMINER_ARTICLE_NUMBER_MCQS,
      ...bcsExtraFor('noun-determiner-article-number'),
    ].map((q) => q.correctIndex),
  },
  {
    id: 'right-form-of-verb',
    subject: 'english',
    subSection: 'grammar',
    kicker: 'English Grammar · Topic 05',
    title: 'Right Form of Verb',
    shortTitle: 'Right Form of Verb',
    subtitle:
      'Tense Sequence, Subject-Verb Agreement, Verb Forms, Conditionals, Subjunctive, Causatives, Gerund vs Infinitive & Modals + 240 deduplicated PYQs.',
    source: 'MASTER, Eminent 7 in 1 & Preceptors’ Digest',
    htmlPath: '',
    storageKey: 'rightFormOfVerbQuiz_v1',
    totalQuestions:
      RIGHT_FORM_OF_VERB_MCQS.length + bcsExtraFor('right-form-of-verb').length,
    hasLecture: true,
    answerKey: [
      ...RIGHT_FORM_OF_VERB_MCQS,
      ...bcsExtraFor('right-form-of-verb'),
    ].map((q) => q.correctIndex),
  },
];

export const BANGLA_BEKORON_MODULES: QuizModuleMeta[] = [
  {
    id: 'sandhi',
    subject: 'bangla',
    subSection: 'bekoron',
    kicker: 'বাংলা ব্যাকরণ · অধ্যায় ০১',
    title: 'সন্ধি (Sandhi)',
    shortTitle: 'সন্ধি',
    subtitle:
      'তিনটি বই ও পিএসসি নন-ক্যাডার পরীক্ষার সব তথ্য পুনরাবৃত্তিহীনভাবে সংকলিত—লেকচার, গল্প, গুরুত্ব ১–৩, সর্বাধিক কমন চিহ্ন এবং 216টি একক ব্যাংক, বিসিএস ও পিএসসি কুইজ।',
    source: 'Eminent, Preceptors’, BCS & PSC',
    htmlPath: '/assets/aistudio/sandhi_quiz.html',
    storageKey: 'sandhiQuiz_v2',
    totalQuestions: 216,
    hasLecture: true,
    answerKey: [
      3, 2, 2, 1, 1, 1, 3, 3, 3, 0, 2, 1, 0, 0, 1, 0, 0, 1, 1, 0, 2, 0, 2, 3, 2, 1,
      3, 1, 0, 3, 1, 3, 0, 2, 3, 0, 3, 1, 2, 2, 1, 3, 0, 0, 3, 2, 1, 1, 0, 3, 1, 3,
      0, 0, 2, 2, 3, 1, 1, 1, 3, 2, 0, 1, 1, 1, 2, 1, 2, 1, 1, 0, 2, 1, 2, 0, 1, 1,
      2, 0, 1, 0, 1, 2, 1, 2, 2, 0, 1, 1, 0, 2, 1, 1, 1, 0, 1, 1, 1, 2, 1, 2, 1, 1,
      1, 2, 1, 1, 1, 1, 1, 0, 0, 1, 2, 2, 1, 2, 1, 1, 0, 0, 1, 2, 1, 0, 1, 1, 0, 1,
      2, 1, 2, 2, 2, 3, 1, 1, 0, 1, 1, 2, 2, 1, 2, 0, 1, 1, 0, 2, 1, 1, 1, 1, 0, 2,
      0, 1, 1, 2, 1, 0, 1, 1, 1, 1, 2, 2, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 0, 2, 1, 2,
      1, 1, 1, 0, 2, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1,
      1, 2, 0, 1, 2, 1, 0, 3,
    ],
  },
];

export const MATH_MODULES: QuizModuleMeta[] = [
  {
    id: 'math-exponent',
    subject: 'math',
    subSection: 'math',
    kicker: 'Math · অধ্যায় ০১',
    title: 'সূচক (Exponent)',
    shortTitle: 'সূচক',
    subtitle:
      "Khairul's Basic Math ও BCS Preliminary Analysis থেকে পুনরাবৃত্তিহীনভাবে সংকলিত—মৌলিক সূত্র, পাওয়ার মান চার্ট, সমাধান কৌশল ও ৯৭টি একক MCQ ও কুইজ।",
    source: "Khairul's Basic Math & BCS Analysis",
    htmlPath: '',
    storageKey: 'mathExponentQuiz_v1',
    totalQuestions: MATH_EXPONENT_MCQS.length + bcsExtraFor('math-exponent').length,
    hasLecture: true,
    answerKey: [
      ...MATH_EXPONENT_MCQS,
      ...bcsExtraFor('math-exponent'),
    ].map((q) => q.correctIndex),
  },
  {
    id: 'math-logarithm',
    subject: 'math',
    subSection: 'math',
    kicker: 'Math · অধ্যায় ০২',
    title: 'লগারিদম (Logarithm)',
    shortTitle: 'লগারিদম',
    subtitle:
      "Khairul's Basic Math ও Preceptors' Digest থেকে পুনরাবৃত্তিহীনভাবে সংকলিত—৯টি মূল সূত্র, প্রয়োজনীয় শর্তাবলি, সমাধান কৌশল ও ৬১টি একক MCQ ও কুইজ।",
    source: "Khairul's Basic Math & Preceptors' Digest",
    htmlPath: '',
    storageKey: 'mathLogarithmQuiz_v1',
    totalQuestions: MATH_LOGARITHM_MCQS.length + bcsExtraFor('math-logarithm').length,
    hasLecture: true,
    answerKey: [
      ...MATH_LOGARITHM_MCQS,
      ...bcsExtraFor('math-logarithm'),
    ].map((q) => q.correctIndex),
  },
  {
    id: 'math-simple-equation',
    subject: 'math',
    subSection: 'math',
    kicker: 'Math · অধ্যায় ০৩',
    title: 'সরল সমীকরণ (Simple Equations)',
    shortTitle: 'সরল সমীকরণ',
    subtitle:
      "Khairul's Basic Math (পৃষ্ঠা ৬১৬–৬৩৯) থেকে সংকলিত—আড়গুণন শর্টকাট, ভগ্নাংশের সমীকরণ, লিখিত সমাধান, Practice ও ৯০টি একক MCQ ও কুইজ।",
    source: "Khairul's Basic Math",
    htmlPath: '',
    storageKey: 'mathSimpleEquationQuiz_v1',
    totalQuestions:
      MATH_SIMPLE_EQUATION_MCQS.length + bcsExtraFor('math-simple-equation').length,
    hasLecture: true,
    answerKey: [
      ...MATH_SIMPLE_EQUATION_MCQS,
      ...bcsExtraFor('math-simple-equation'),
    ].map((q) => q.correctIndex),
  },
  {
    id: 'math-percentage',
    subject: 'math',
    subSection: 'math',
    kicker: 'Math · Chapter 04',
    title: 'শতকরা (Percentage)',
    shortTitle: 'শতকরা',
    subtitle:
      "Khairul's Basic Math (পৃষ্ঠা ২৭৪–৩১৩)-এর পূর্ণাঙ্গ ১৭৩টি অঙ্ক, সব সূত্র, ভগ্নাংশ চার্ট, লেকচার ও কুইজ (বিগত বিসিএসসহ)।",
    source: "Khairul's Basic Math & BCS",
    htmlPath: '',
    storageKey: 'mathPercentageQuiz_v1',
    totalQuestions:
      MATH_PERCENTAGE_MCQS.length + bcsExtraFor('math-percentage').length,
    hasLecture: true,
    answerKey: [
      ...MATH_PERCENTAGE_MCQS,
      ...bcsExtraFor('math-percentage'),
    ].map((q) => q.correctIndex),
  },
];

export const MATH_P2A_MODULES: QuizModuleMeta[] = [
  {
    id: 'math-percentage-p2a',
    subject: 'math',
    subSection: 'math-p2a',
    kicker: 'P2A টপিকভিত্তিক গণিত · টপিক ০১',
    title: 'শতকরা (Percentage · P2A)',
    shortTitle: 'শতকরা (P2A)',
    subtitle:
      "Khairul's Basic Math (পৃ. ২৭৪–৩২১) এবং ৫১তম, ৪৫তম, ৪১তম ও ৩৫তমসহ বিগত বিসিএস থেকে P2A সিলেবাসভুক্ত শতকরা অংশ (mr-1 থেকে mr-5 ও ভেনচিত্র) — সূত্র, লেকচার, নির্বাচিত MCQ ও কুইজ।",
    source: "Khairul's Basic Math & BCS (P2A Selected)",
    htmlPath: '',
    storageKey: 'mathPercentageP2aQuiz_v1',
    totalQuestions:
      MATH_PERCENTAGE_P2A_MCQS.length + bcsExtraFor('math-percentage-p2a').length,
    hasLecture: true,
    answerKey: [
      ...MATH_PERCENTAGE_P2A_MCQS,
      ...bcsExtraFor('math-percentage-p2a'),
    ].map((q) => q.correctIndex),
  },
  {
    id: 'math-exponent-p2a',
    subject: 'math',
    subSection: 'math-p2a',
    kicker: 'P2A টপিকভিত্তিক গণিত · টপিক ০২',
    title: 'সূচক (Exponent · P2A)',
    shortTitle: 'সূচক (P2A)',
    subtitle:
      "P2A সাজেশন (mr-25: সূচকীয় সমীকরণের সমাধান) এবং ৫১তম, ৪৬তম লিখিত, ৪৫তম, ৪৩তম, ৪১তম, ৪০তম, ৩৯তম, ৩৮তম, ৩৬তম, ৩৫তমসহ বিগত বিসিএস ও Khairul's Basic Math থেকে বাছাইকৃত সূচকের ৫৮টি MCQ, ৫টি কোর সূত্র, লেকচার ও কুইজ।",
    source: "P2A mr-25 · Khairul's Basic Math & BCS",
    htmlPath: '',
    storageKey: 'mathExponentP2aQuiz_v1',
    totalQuestions:
      MATH_EXPONENT_P2A_MCQS.length + bcsExtraFor('math-exponent-p2a').length,
    hasLecture: true,
    answerKey: [
      ...MATH_EXPONENT_P2A_MCQS,
      ...bcsExtraFor('math-exponent-p2a'),
    ].map((q) => q.correctIndex),
  },
  {
    id: 'math-logarithm-p2a',
    subject: 'math',
    subSection: 'math-p2a',
    kicker: 'P2A টপিকভিত্তিক গণিত · টপিক ০৩',
    title: 'লগারিদম (Logarithm · P2A)',
    shortTitle: 'লগারিদম (P2A)',
    subtitle:
      "P2A সাজেশন (mr-26: ভিত্তি ও অজ্ঞাত রাশি, mr-27: মান ও সূত্র প্রয়োগ) এবং ৫০তম, ৪৯তম, ৪৮তম, ৪৭তম, ৪৫তম, ৪৪তম, ৪৩তম, ৪১তম, ৪০তম, ৩৮তম, ৩৭তম, ৩৬তম, ৩৫তম বিসিএস ও Khairul's Basic Math থেকে বাছাইকৃত লগের MCQ, লেকচার ও কুইজ।",
    source: "P2A mr-26, mr-27 · Khairul's Basic Math & BCS",
    htmlPath: '',
    storageKey: 'mathLogarithmP2aQuiz_v1',
    totalQuestions:
      MATH_LOGARITHM_P2A_MCQS.length + bcsExtraFor('math-logarithm-p2a').length,
    hasLecture: true,
    answerKey: [
      ...MATH_LOGARITHM_P2A_MCQS,
      ...bcsExtraFor('math-logarithm-p2a'),
    ].map((q) => q.correctIndex),
  },
  {
    id: 'math-simple-equation-p2a',
    subject: 'math',
    subSection: 'math-p2a',
    kicker: 'P2A টপিকভিত্তিক গণিত · টপিক ০৪',
    title: 'সরল সমীকরণ (Simple Equation · P2A)',
    shortTitle: 'সরল সমীকরণ (P2A)',
    subtitle:
      "P2A সাজেশন (mr-28: দুই চলকের সহসমীকরণ, mr-29: অঙ্ক ও বয়স, mr-30: ভগ্নাংশযুক্ত সমীকরণ) এবং ৫১তম–১১তম বিসিএস ও Khairul's Basic Math থেকে বাছাইকৃত সমীকরণের MCQ, লেকচার ও কুইজ।",
    source: "P2A mr-28–30 · Khairul's Basic Math & BCS",
    htmlPath: '',
    storageKey: 'mathSimpleEquationP2aQuiz_v1',
    totalQuestions:
      MATH_SIMPLE_EQUATION_P2A_MCQS.length + bcsExtraFor('math-simple-equation-p2a').length,
    hasLecture: true,
    answerKey: [
      ...MATH_SIMPLE_EQUATION_P2A_MCQS,
      ...bcsExtraFor('math-simple-equation-p2a'),
    ].map((q) => q.correctIndex),
  },
];

export const BANK_MATH_MODULES: QuizModuleMeta[] = [
  {
    id: 'bank-math-exponent',
    subject: 'math',
    subSection: 'bank-math',
    kicker: 'Bank Math · Chapter 01',
    title: 'Exponent (Bank Math)',
    shortTitle: 'Exponent',
    subtitle:
      "Deduplicated English bank-exam math from Eminent 7 in 1 Bank Job Solution & Khairul's Basic Math—Working Tools, Arts/FBS/BIBM/IBA patterns, MCQ Practice & Quiz.",
    source: 'Eminent 7 in 1 Bank Solution & Khairul',
    htmlPath: '',
    storageKey: 'bankMathExponentQuiz_v1',
    totalQuestions: BANK_MATH_EXPONENT_MCQS.length,
    hasLecture: true,
    answerKey: BANK_MATH_EXPONENT_MCQS.map((q) => q.correctIndex),
  },
];

export const MENTAL_ABILITY_MODULES: QuizModuleMeta[] = [
  {
    id: 'mental-coding',
    subject: 'mental-ability',
    subSection: 'coding',
    kicker: 'Mental Ability · Chapter 01',
    title: 'Coding & Decoding',
    shortTitle: 'Coding & Decoding',
    subtitle:
      "Khairul's Mental Ability থেকে Coding & Decoding-এর সব ধাঁধা, বর্ণক্রম, লেটার-টু-নাম্বার, বাংলা বর্ণমালা ও Easy Part অনুশীলনসহ মোট ৮৯টি MCQ ও কুইজ।",
    source: "Khairul's Mental Ability",
    htmlPath: '',
    storageKey: 'mentalCodingQuiz_v1',
    totalQuestions: CODING_DECODING_MCQS.length + bcsExtraFor('mental-coding').length,
    answerKey: [
      ...CODING_DECODING_MCQS,
      ...bcsExtraFor('mental-coding'),
    ].map((q) => q.correctIndex),
  },
  {
    id: 'mental-blood',
    subject: 'mental-ability',
    subSection: 'blood-relation',
    kicker: 'Mental Ability · Chapter 02',
    title: 'Blood Relation (রক্তের সম্পর্ক)',
    shortTitle: 'Blood Relation',
    subtitle:
      "Khairul's Mental Ability থেকে প্রজন্ম ও পারিবারিক সম্পর্ক নির্ণয়, একদিক ও দুই দিক থেকে সম্পর্ক এবং পরিবারের সদস্য সংখ্যা গণনাসহ মোট ৩৯টি MCQ ও কুইজ।",
    source: "Khairul's Mental Ability",
    htmlPath: '',
    storageKey: 'mentalBloodQuiz_v1',
    totalQuestions: BLOOD_RELATION_MCQS.length + bcsExtraFor('mental-blood').length,
    answerKey: [
      ...BLOOD_RELATION_MCQS,
      ...bcsExtraFor('mental-blood'),
    ].map((q) => q.correctIndex),
  },
];

export const ALL_QUIZ_MODULES: QuizModuleMeta[] = [
  ...ENGLISH_GRAMMAR_MODULES,
  ...BANGLA_BEKORON_MODULES,
  ...MATH_MODULES,
  ...MATH_P2A_MODULES,
  ...BANK_MATH_MODULES,
  ...MENTAL_ABILITY_MODULES,
];

export function getQuizStorageKey(id: QuizId): string {
  return ALL_QUIZ_MODULES.find((m) => m.id === id)?.storageKey ?? '';
}

export function readQuizStats(meta: QuizModuleMeta): QuizProgressStats {
  const empty: QuizProgressStats = {
    answered: 0,
    correct: 0,
    wrong: 0,
    remaining: meta.totalQuestions,
    hardCount: 0,
    accuracy: 0,
    completion: 0,
    hasActiveBatch: false,
    activeBatchPos: 0,
    activeBatchTotal: 0,
    history: [],
  };

  if (typeof window === 'undefined') return empty;

  try {
    const raw = window.localStorage.getItem(meta.storageKey);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as {
      answers?: Record<string, number>;
      hard?: Record<string, boolean>;
      batch?: { ids?: number[]; pos?: number } | null;
      history?: QuizSessionRecord[];
    };

    const answers = parsed.answers ?? {};
    const hard = parsed.hard ?? {};
    let answered = 0;
    let correct = 0;
    let hardCount = 0;

    for (let i = 0; i < meta.answerKey.length; i++) {
      const chosen = answers[String(i)];
      if (typeof chosen === 'number') {
        answered++;
        if (chosen === meta.answerKey[i]) {
          correct++;
        }
      }
      if (hard[String(i)]) {
        hardCount++;
      }
    }

    const wrong = Math.max(0, answered - correct);
    const remaining = Math.max(0, meta.totalQuestions - answered);
    const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    const completion =
      meta.totalQuestions > 0 ? Math.round((answered / meta.totalQuestions) * 100) : 0;

    const batchIds = parsed.batch?.ids;
    const batchPos = parsed.batch?.pos ?? 0;
    const hasActiveBatch =
      Array.isArray(batchIds) && batchIds.length > 0 && batchPos < batchIds.length;

    return {
      answered,
      correct,
      wrong,
      remaining,
      hardCount,
      accuracy,
      completion,
      hasActiveBatch,
      activeBatchPos: batchPos,
      activeBatchTotal: Array.isArray(batchIds) ? batchIds.length : 0,
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return empty;
  }
}
