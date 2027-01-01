import type { McqTopic } from '../mcqBank';
import { BCS52_BANGLA_LANGUAGE } from './banglaLanguage';
import { BCS52_BANGLA_LITERATURE } from './banglaLiterature';
import { BCS52_BD_ECONOMY_STATE } from './bangladeshEconomyState';
import { BCS52_BD_HISTORY_SOCIETY } from './bangladeshHistorySociety';
import { BCS52_ENGLISH_GRAMMAR_1 } from './englishGrammar1';
import { BCS52_ENGLISH_GRAMMAR_2 } from './englishGrammar2';
import { BCS52_ENGLISH_LITERATURE } from './englishLiterature';
import { BCS52_INTL_AFFAIRS_1 } from './internationalAffairs1';
import { BCS52_INTL_AFFAIRS_2 } from './internationalAffairs2';
import { BCS52_MATH_1 } from './math1';
import { BCS52_MATH_2 } from './math2';
import { BCS52_MATH_EXPLANATIONS_1 } from './mathExplanations1';
import { BCS52_MATH_EXPLANATIONS_2 } from './mathExplanations2';
import { BCS52_MENTAL_1 } from './mentalAbility1';
import { BCS52_MENTAL_2 } from './mentalAbility2';
import type {
  Bcs52ChapterMeta,
  Bcs52PartId,
  Bcs52Question,
  Bcs52SubjectId,
  Bcs52SubjectMeta,
} from './types';

export * from './types';
export {
  BCS52_BANGLA_LANGUAGE,
  BCS52_BANGLA_LITERATURE,
  BCS52_ENGLISH_GRAMMAR_1,
  BCS52_ENGLISH_GRAMMAR_2,
  BCS52_ENGLISH_LITERATURE,
  BCS52_BD_ECONOMY_STATE,
  BCS52_BD_HISTORY_SOCIETY,
  BCS52_INTL_AFFAIRS_1,
  BCS52_INTL_AFFAIRS_2,
  BCS52_MATH_1,
  BCS52_MATH_2,
  BCS52_MATH_EXPLANATIONS_1,
  BCS52_MATH_EXPLANATIONS_2,
  BCS52_MENTAL_1,
  BCS52_MENTAL_2,
};

export const BCS52_MATH_EXPLANATIONS: Record<string, string> = {
  ...BCS52_MATH_EXPLANATIONS_1,
  ...BCS52_MATH_EXPLANATIONS_2,
};

export const BCS52_TOTAL_QUESTIONS = 2194;
export const BCS52_EDITION_RANGE = '৩৫তম – ৫০তম বিসিএস';

export const BCS52_SUBJECTS: Bcs52SubjectMeta[] = [
  {
    id: 'bangla',
    titleBn: 'বাংলা',
    titleEn: 'Bangla',
    marks: 30,
    totalQuestions: 500,
    accent: '#0EA5E9',
    parts: [
      { id: 'bangla-language', titleBn: 'বাংলা ভাষা', titleEn: 'Bangla Language & Grammar' },
      { id: 'bangla-literature', titleBn: 'বাংলা সাহিত্য', titleEn: 'Bangla Literature' },
    ],
  },
  {
    id: 'english',
    titleBn: 'ইংরেজি',
    titleEn: 'English',
    marks: 30,
    totalQuestions: 498,
    accent: '#6366F1',
    parts: [
      { id: 'english-grammar', titleBn: 'English Grammar', titleEn: 'Grammar & Vocabulary' },
      { id: 'english-literature', titleBn: 'English Literature', titleEn: 'Literary Periods & Terms' },
    ],
  },
  {
    id: 'bangladesh',
    titleBn: 'বাংলাদেশ বিষয়াবলি',
    titleEn: 'Bangladesh Affairs',
    marks: 30,
    totalQuestions: 433,
    accent: '#10B981',
    parts: [
      { id: 'bd-economy-state', titleBn: 'বাংলাদেশ: রাষ্ট্র ও অর্থনীতি', titleEn: 'Economy, Constitution & State' },
      { id: 'bd-history-society', titleBn: 'বাংলাদেশ: ইতিহাস ও সমাজ', titleEn: 'History, Liberation War & Society' },
    ],
  },
  {
    id: 'international',
    titleBn: 'আন্তর্জাতিক বিষয়াবলি',
    titleEn: 'International Affairs',
    marks: 30,
    totalQuestions: 325,
    accent: '#F59E0B',
    parts: [
      { id: 'intl-affairs', titleBn: 'আন্তর্জাতিক বিষয়াবলি', titleEn: 'Geopolitics, Organizations & Treaties' },
    ],
  },
  {
    id: 'math',
    titleBn: 'গাণিতিক যুক্তি',
    titleEn: 'Mathematical Reasoning',
    marks: 30,
    totalQuestions: 246,
    accent: '#EC4899',
    parts: [
      { id: 'math-logic', titleBn: 'গাণিতিক যুক্তি', titleEn: 'Algebra, Arithmetic & Geometry' },
    ],
  },
  {
    id: 'mental',
    titleBn: 'বুদ্ধিমত্তা টেস্ট',
    titleEn: 'Mental Ability',
    marks: 50,
    totalQuestions: 192,
    accent: '#8B5CF6',
    parts: [
      { id: 'mental-ability', titleBn: 'বুদ্ধিমত্তা টেস্ট', titleEn: 'Reasoning, Series & Puzzles' },
    ],
  },
];

export const BCS52_CHAPTERS: Bcs52ChapterMeta[] = [
  // ── বাংলা ভাষা (15 chapters, 243 Qs) ──────────────────────────────────────
  { id: 'bn-lang-banan', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'বানান ও বাক্যশুদ্ধি', titleEn: 'Spelling & Sentence Correction', pdfCount: 34, editionSpan: '১৫টি বিসিএস', pages: '২–৩' },
  { id: 'bn-lang-dhoni', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'ধ্বনি, বর্ণ ও অক্ষর', titleEn: 'Phonetics, Letters & Syllables', pdfCount: 32, editionSpan: '১৪টি বিসিএস', pages: '৩–৫' },
  { id: 'bn-lang-samarthak', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'সমার্থক ও বিপরীত শব্দ', titleEn: 'Synonyms & Antonyms', pdfCount: 21, editionSpan: '১২টি বিসিএস', pages: '৫' },
  { id: 'bn-lang-protyoy', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'প্রত্যয়, ধাতু ও উপসর্গ', titleEn: 'Suffix, Root & Prefix', pdfCount: 20, editionSpan: '১৩টি বিসিএস', pages: '৫–৬' },
  { id: 'bn-lang-shobdartho', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'শব্দার্থ ও এককথায় প্রকাশ', titleEn: 'Word Meaning & One-word Substitution', pdfCount: 19, editionSpan: '১১টি বিসিএস', pages: '৬–৭' },
  { id: 'bn-lang-utso', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'শব্দের উৎস ও শ্রেণি', titleEn: 'Word Origin & Classification', pdfCount: 17, editionSpan: '১২টি বিসিএস', pages: '৭–৮' },
  { id: 'bn-lang-samas', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'সমাস', titleEn: 'Compound Words (Samas)', pdfCount: 15, editionSpan: '১৩টি বিসিএস', pages: '৮' },
  { id: 'bn-lang-bakyo', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'বাক্য, বাচ্য ও উক্তি', titleEn: 'Sentence, Voice & Speech', pdfCount: 15, editionSpan: '১১টি বিসিএস', pages: '৮–৯' },
  { id: 'bn-lang-paribhashik', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'পারিভাষিক শব্দ', titleEn: 'Terminology', pdfCount: 14, editionSpan: '১৩টি বিসিএস', pages: '৯–১০' },
  { id: 'bn-lang-pod', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'পদ ও দ্বিরুক্ত শব্দ', titleEn: 'Parts of Speech & Reduplication', pdfCount: 13, editionSpan: '৯টি বিসিএস', pages: '১০' },
  { id: 'bn-lang-itihas', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'ভাষা ও ব্যাকরণের ইতিহাস', titleEn: 'History of Bangla Language & Grammar', pdfCount: 13, editionSpan: '৯টি বিসিএস', pages: '১০–১১' },
  { id: 'bn-lang-bagdhara', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'বাগধারা ও প্রবাদ', titleEn: 'Idioms & Proverbs', pdfCount: 9, editionSpan: '৬টি বিসিএস', pages: '১১' },
  { id: 'bn-lang-sandhi', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'সন্ধি', titleEn: 'Sandhi (Phonetic Junction)', pdfCount: 8, editionSpan: '৮টি বিসিএস', mappedTopic: 'sandhi', isCoreExisting: true, pages: '১১–১২' },
  { id: 'bn-lang-karok', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'কারক ও বিভক্তি', titleEn: 'Case & Inflection', pdfCount: 8, editionSpan: '৬টি বিসিএস', pages: '১২' },
  { id: 'bn-lang-chhondo', subjectId: 'bangla', partId: 'bangla-language', titleBn: 'ছন্দ ও অলংকার', titleEn: 'Prosody & Rhetoric', pdfCount: 5, editionSpan: '৪টি বিসিএস', pages: '১২' },

  // ── বাংলা সাহিত্য (15 chapters, 257 Qs) ───────────────────────────────────
  { id: 'bn-lit-uponnyas', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'আধুনিক উপন্যাস, গল্প ও নাটক', titleEn: 'Modern Novel, Story & Drama', pdfCount: 32, editionSpan: '১২টি বিসিএস', pages: '১৩–১৪' },
  { id: 'bn-lit-kobi', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'আধুনিক কবি ও কবিতা', titleEn: 'Modern Poets & Poetry', pdfCount: 30, editionSpan: '১৫টি বিসিএস', pages: '১৪–১৫' },
  { id: 'bn-lit-muktijuddho', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'মুক্তিযুদ্ধ ও ভাষা আন্দোলনের সাহিত্য', titleEn: 'Liberation War & Language Movement Literature', pdfCount: 21, editionSpan: '১২টি বিসিএস', pages: '১৫–১৬' },
  { id: 'bn-lit-rabindranath', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'রবীন্দ্রনাথ ঠাকুর', titleEn: 'Rabindranath Tagore', pdfCount: 20, editionSpan: '১২টি বিসিএস', pages: '১৬–১৭' },
  { id: 'bn-lit-nazrul', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'কাজী নজরুল ইসলাম', titleEn: 'Kazi Nazrul Islam', pdfCount: 16, editionSpan: '১৪টি বিসিএস', pages: '১৭–১৮' },
  { id: 'bn-lit-charyapada', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'চর্যাপদ', titleEn: 'Charyapada', pdfCount: 16, editionSpan: '১২টি বিসিএস', pages: '১৮–১৯' },
  { id: 'bn-lit-vaishnav', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'শ্রীকৃষ্ণকীর্তন ও বৈষ্ণব পদাবলি', titleEn: 'Srikrishnakirtan & Vaishnav Padabali', pdfCount: 16, editionSpan: '১১টি বিসিএস', pages: '১৯' },
  { id: 'bn-lit-muslim', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'মধ্যযুগের মুসলিম কবি ও পুঁথি', titleEn: 'Medieval Muslim Poets & Punthi', pdfCount: 16, editionSpan: '১১টি বিসিএস', pages: '১৯–২০' },
  { id: 'bn-lit-potrika', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'পত্রিকা ও সাহিত্য সংগঠন', titleEn: 'Periodicals & Literary Societies', pdfCount: 16, editionSpan: '১০টি বিসিএস', pages: '২০–২১' },
  { id: 'bn-lit-bankim', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'বঙ্কিমচন্দ্র ও মীর মশাররফ', titleEn: 'Bankimchandra & Mir Mosharraf', pdfCount: 15, editionSpan: '১০টি বিসিএস', pages: '২১–২২' },
  { id: 'bn-lit-vidyasagar', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'বাংলা গদ্যের শুরু ও বিদ্যাসাগর', titleEn: 'Early Bangla Prose & Vidyasagar', pdfCount: 13, editionSpan: '৮টি বিসিএস', pages: '২২' },
  { id: 'bn-lit-loko', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'লোকসাহিত্য, কবিগান ও বাউল গান', titleEn: 'Folk Literature, Kobigan & Baul', pdfCount: 11, editionSpan: '৮টি বিসিএস', pages: '২২–২৩' },
  { id: 'bn-lit-mangal', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'মঙ্গলকাব্য ও নাথসাহিত্য', titleEn: 'Mangalkavya & Nath Literature', pdfCount: 8, editionSpan: '৭টি বিসিএস', pages: '২৩' },
  { id: 'bn-lit-modhusudon', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'মধুসূদন ও দীনবন্ধু', titleEn: 'Madhusudan & Dinabandhu', pdfCount: 6, editionSpan: '৫টি বিসিএস', pages: '২৩–২৪' },
  { id: 'bn-lit-bibidho', subjectId: 'bangla', partId: 'bangla-literature', titleBn: 'বিবিধ: প্রবন্ধ, স্মৃতিকথা ও চলচ্চিত্র', titleEn: 'Misc: Essay, Memoir & Cinema', pdfCount: 21, editionSpan: '১১টি বিসিএস', pages: '২৪–২৫' },

  // ── English Grammar (15 chapters, 320 Qs) ─────────────────────────────────
  { id: 'en-gr-word-meaning', subjectId: 'english', partId: 'english-grammar', titleBn: 'Word Meaning', titleEn: 'One-word & Contextual Meaning', pdfCount: 50, editionSpan: '১৪টি বিসিএস', pages: '২৬–২৮' },
  { id: 'en-gr-pos-det-art', subjectId: 'english', partId: 'english-grammar', titleBn: 'Parts of Speech, Determiner & Article', titleEn: 'POS, Determiner & Article', pdfCount: 46, editionSpan: '১৪টি বিসিএস', mappedTopic: 'noun-determiner-article-number', isCoreExisting: true, pages: '২৮–৩০' },
  { id: 'en-gr-syn-ant', subjectId: 'english', partId: 'english-grammar', titleBn: 'Synonym, Antonym & Analogy', titleEn: 'Vocabulary & Analogy', pdfCount: 30, editionSpan: '১৫টি বিসিএস', pages: '৩০–৩১' },
  { id: 'en-gr-preposition', subjectId: 'english', partId: 'english-grammar', titleBn: 'Preposition', titleEn: 'Appropriate & Contextual Prepositions', pdfCount: 28, editionSpan: '১৪টি বিসিএস', mappedTopic: 'preposition', isCoreExisting: true, pages: '৩১–৩৩' },
  { id: 'en-gr-idioms', subjectId: 'english', partId: 'english-grammar', titleBn: 'Idioms and Phrases', titleEn: 'Idioms, Phrases & Proverbs', pdfCount: 24, editionSpan: '১৫টি বিসিএস', pages: '৩৩–৩৪' },
  { id: 'en-gr-tense-rfv', subjectId: 'english', partId: 'english-grammar', titleBn: 'Tense, Right Form & Conditional', titleEn: 'Right Form of Verbs & Conditionals', pdfCount: 22, editionSpan: '১১টি বিসিএস', mappedTopic: 'right-form-of-verb', isCoreExisting: true, pages: '৩৪–৩৫' },
  { id: 'en-gr-noun-gender', subjectId: 'english', partId: 'english-grammar', titleBn: 'Number, Gender & Kinds of Noun', titleEn: 'Noun, Number & Gender', pdfCount: 19, editionSpan: '১১টি বিসিএস', mappedTopic: 'noun-determiner-article-number', isCoreExisting: true, pages: '৩৫–৩৬' },
  { id: 'en-gr-correction', subjectId: 'english', partId: 'english-grammar', titleBn: 'Sentence Correction', titleEn: 'Error Detection & Correct Usage', pdfCount: 17, editionSpan: '১১টি বিসিএস', pages: '৩৬–৩৭' },
  { id: 'en-gr-spelling', subjectId: 'english', partId: 'english-grammar', titleBn: 'Spelling', titleEn: 'Correct & Incorrect Spelling', pdfCount: 16, editionSpan: '১২টি বিসিএস', pages: '৩৭' },
  { id: 'en-gr-voice', subjectId: 'english', partId: 'english-grammar', titleBn: 'Voice', titleEn: 'Active & Passive Voice', pdfCount: 15, editionSpan: '১৩টি বিসিএস', pages: '৩৮–৩৯' },
  { id: 'en-gr-gerund', subjectId: 'english', partId: 'english-grammar', titleBn: 'Gerund, Participle & Infinitive', titleEn: 'Non-Finite Verbs', pdfCount: 15, editionSpan: '১২টি বিসিএস', mappedTopic: 'gerund-participle', isCoreExisting: true, pages: '৩৯' },
  { id: 'en-gr-transformation', subjectId: 'english', partId: 'english-grammar', titleBn: 'Transformation & Degree', titleEn: 'Sentence Types & Comparison', pdfCount: 13, editionSpan: '১০টি বিসিএস', mappedTopic: 'sentence', isCoreExisting: true, pages: '৩৯–৪০' },
  { id: 'en-gr-phrase-clause', subjectId: 'english', partId: 'english-grammar', titleBn: 'Phrase and Clause', titleEn: 'Noun, Adjective & Adverb Clauses', pdfCount: 12, editionSpan: '৯টি বিসিএস', pages: '৪০–৪১' },
  { id: 'en-gr-word-formation', subjectId: 'english', partId: 'english-grammar', titleBn: 'Word Formation & Paragraph', titleEn: 'Prefix, Suffix & Writing Basics', pdfCount: 10, editionSpan: '৮টি বিসিএস', pages: '৪১' },
  { id: 'en-gr-narration', subjectId: 'english', partId: 'english-grammar', titleBn: 'Narration', titleEn: 'Direct & Indirect Speech', pdfCount: 3, editionSpan: '৩টি বিসিএস', pages: '৪১–৪২' },

  // ── English Literature (8 chapters, 178 Qs) ───────────────────────────────
  { id: 'en-lit-modern', subjectId: 'english', partId: 'english-literature', titleBn: 'Modern Period', titleEn: '20th Century English Literature', pdfCount: 36, editionSpan: '১৩টি বিসিএস', pages: '৪৩–৪৪' },
  { id: 'en-lit-romantic', subjectId: 'english', partId: 'english-literature', titleBn: 'Romantic Period', titleEn: 'Wordsworth, Coleridge, Shelley, Keats & Byron', pdfCount: 30, editionSpan: '১৩টি বিসিএস', pages: '৪৪–৪৬' },
  { id: 'en-lit-shakespeare', subjectId: 'english', partId: 'english-literature', titleBn: 'William Shakespeare', titleEn: 'Plays, Sonnets & Quotes', pdfCount: 27, editionSpan: '১২টি বিসিএস', pages: '৪৬–৪৭' },
  { id: 'en-lit-victorian', subjectId: 'english', partId: 'english-literature', titleBn: 'Victorian Period', titleEn: 'Tennyson, Browning, Dickens & Arnold', pdfCount: 26, editionSpan: '১৪টি বিসিএস', pages: '৪৭–৪৮' },
  { id: 'en-lit-elizabethan', subjectId: 'english', partId: 'english-literature', titleBn: 'Elizabethan to Milton', titleEn: 'Renaissance, Metaphysical & Milton', pdfCount: 22, editionSpan: '১৪টি বিসিএস', pages: '৪৯–৫০' },
  { id: 'en-lit-american', subjectId: 'english', partId: 'english-literature', titleBn: 'American & World Literature', titleEn: 'American, Indian & Global Classics', pdfCount: 15, editionSpan: '১০টি বিসিএস', pages: '৫০' },
  { id: 'en-lit-restoration', subjectId: 'english', partId: 'english-literature', titleBn: 'Restoration & 18th Century', titleEn: 'Neoclassical & Augustan Age', pdfCount: 14, editionSpan: '৯টি বিসিএস', pages: '৫০–৫১' },
  { id: 'en-lit-terms', subjectId: 'english', partId: 'english-literature', titleBn: 'Literary Terms', titleEn: 'Figures of Speech & Poetic Devices', pdfCount: 8, editionSpan: '৫টি বিসিএস', pages: '৫১' },

  // ── বাংলাদেশ: রাষ্ট্র ও অর্থনীতি (9 chapters, 247 Qs) ──────────────────────
  { id: 'bd-econ-budget', subjectId: 'bangladesh', partId: 'bd-economy-state', titleBn: 'অর্থনীতি, বাজেট ও ব্যাংক', titleEn: 'Economy, Budget & Banking', pdfCount: 46, editionSpan: '১৪টি বিসিএস', pages: '৫২–৫৪' },
  { id: 'bd-constitution', subjectId: 'bangladesh', partId: 'bd-economy-state', titleBn: 'সংবিধান', titleEn: 'Constitution of Bangladesh', pdfCount: 44, editionSpan: '১৬টি বিসিএস', pages: '৫৪–৫৬' },
  { id: 'bd-geography', subjectId: 'bangladesh', partId: 'bd-economy-state', titleBn: 'ভূগোল, নদী, বন ও সীমান্ত', titleEn: 'Geography, Rivers, Forests & Borders', pdfCount: 32, editionSpan: '১৩টি বিসিএস', pages: '৫৬–৫৭' },
  { id: 'bd-industry', subjectId: 'bangladesh', partId: 'bd-economy-state', titleBn: 'শিল্প, বাণিজ্য, জ্বালানি ও জনশক্তি', titleEn: 'Industry, Trade, Energy & Manpower', pdfCount: 28, editionSpan: '১২টি বিসিএস', pages: '৫৭–৫৯' },
  { id: 'bd-govt-parliament', subjectId: 'bangladesh', partId: 'bd-economy-state', titleBn: 'সরকার, সংসদ, নির্বাচন ও আদালত', titleEn: 'Government, Parliament, Election & Judiciary', pdfCount: 25, editionSpan: '১৩টি বিসিএস', pages: '৫৯–৬০' },
  { id: 'bd-agriculture', subjectId: 'bangladesh', partId: 'bd-economy-state', titleBn: 'কৃষি', titleEn: 'Agriculture & Crops', pdfCount: 24, editionSpan: '১৩টি বিসিএস', pages: '৬০–৬১' },
  { id: 'bd-admin-local', subjectId: 'bangladesh', partId: 'bd-economy-state', titleBn: 'প্রশাসন, স্থানীয় সরকার ও প্রতিষ্ঠান', titleEn: 'Administration & Local Government', pdfCount: 24, editionSpan: '১২টি বিসিএস', pages: '৬১–৬২' },
  { id: 'bd-population', subjectId: 'bangladesh', partId: 'bd-economy-state', titleBn: 'জনসংখ্যা ও জনশুমারি', titleEn: 'Population & Census', pdfCount: 15, editionSpan: '১১টি বিসিএস', pages: '৬২' },
  { id: 'bd-foreign', subjectId: 'bangladesh', partId: 'bd-economy-state', titleBn: 'বৈদেশিক সম্পর্ক ও স্বীকৃতি', titleEn: 'Foreign Relations & Recognition', pdfCount: 9, editionSpan: '৮টি বিসিএস', pages: '৬৩' },

  // ── বাংলাদেশ: ইতিহাস ও সমাজ (9 chapters, 186 Qs) ──────────────────────────
  { id: 'bd-muktijuddho', subjectId: 'bangladesh', partId: 'bd-history-society', titleBn: 'মুক্তিযুদ্ধ ও মুজিবনগর সরকার', titleEn: 'Liberation War & Mujibnagar Government', pdfCount: 26, editionSpan: '১৫টি বিসিএস', pages: '৬৪–৬৫' },
  { id: 'bd-ancient', subjectId: 'bangladesh', partId: 'bd-history-society', titleBn: 'প্রাচীন বাংলা ও জনপদ', titleEn: 'Ancient Bengal & Janapadas', pdfCount: 24, editionSpan: '১২টি বিসিএস', pages: '৬৫–৬৬' },
  { id: 'bd-british', subjectId: 'bangladesh', partId: 'bd-history-society', titleBn: 'ব্রিটিশ আমল ও বঙ্গভঙ্গ', titleEn: 'British Period & Partition of Bengal', pdfCount: 18, editionSpan: '১২টি বিসিএস', pages: '৬৬–৬৭' },
  { id: 'bd-1947-1970', subjectId: 'bangladesh', partId: 'bd-history-society', titleBn: '১৯৪৭ থেকে ১৯৭০', titleEn: 'Pakistan Period (1947–1970)', pdfCount: 17, editionSpan: '১১টি বিসিএস', pages: '৬৭–৬৮' },
  { id: 'bd-language-movement', subjectId: 'bangladesh', partId: 'bd-history-society', titleBn: 'ভাষা আন্দোলন', titleEn: 'Language Movement (1952)', pdfCount: 16, editionSpan: '১১টি বিসিএস', pages: '৬৮' },
  { id: 'bd-ethnic', subjectId: 'bangladesh', partId: 'bd-history-society', titleBn: 'ক্ষুদ্র নৃগোষ্ঠী', titleEn: 'Ethnic Minorities & Culture', pdfCount: 14, editionSpan: '১২টি বিসিএস', pages: '৬৮–৬৯' },
  { id: 'bd-sultani-mughal', subjectId: 'bangladesh', partId: 'bd-history-society', titleBn: 'সুলতানি, মুঘল ও নবাবী আমল', titleEn: 'Sultanate, Mughal & Nawabi Era', pdfCount: 11, editionSpan: '৯টি বিসিএস', pages: '৬৯–৭০' },
  { id: 'bd-july-uprising', subjectId: 'bangladesh', partId: 'bd-history-society', titleBn: 'জুলাই গণঅভ্যুত্থান ও সংস্কার', titleEn: 'July Uprising & Reform', pdfCount: 7, editionSpan: '৪টি বিসিএস', pages: '৭০' },
  { id: 'bd-bibidho', subjectId: 'bangladesh', partId: 'bd-history-society', titleBn: 'বিবিধ: খেলা, বই, চলচ্চিত্র, পুরস্কার', titleEn: 'Misc: Sports, Books, Film & Awards', pdfCount: 53, editionSpan: '১৬টি বিসিএস', pages: '৭০–৭২' },

  // ── আন্তর্জাতিক বিষয়াবলি (13 chapters, 325 Qs) ────────────────────────────
  { id: 'intl-conflict', subjectId: 'international', partId: 'intl-affairs', titleBn: 'সংঘাত ও ভূরাজনীতি', titleEn: 'Conflicts & Geopolitics', pdfCount: 40, editionSpan: '১৫টি বিসিএস', pages: '৭৩–৭৫' },
  { id: 'intl-orgs', subjectId: 'international', partId: 'intl-affairs', titleBn: 'আন্তর্জাতিক সংগঠন ও জোট', titleEn: 'International Organizations & Blocs', pdfCount: 36, editionSpan: '১৬টি বিসিএস', pages: '৭৫–৭৬' },
  { id: 'intl-un-icj', subjectId: 'international', partId: 'intl-affairs', titleBn: 'জাতিসংঘ, ICJ ও ICC', titleEn: 'UN, ICJ & ICC', pdfCount: 35, editionSpan: '১৫টি বিসিএস', pages: '৭৬–৭৮' },
  { id: 'intl-env', subjectId: 'international', partId: 'intl-affairs', titleBn: 'পরিবেশ চুক্তি ও জলবায়ু', titleEn: 'Environment Treaties & Climate', pdfCount: 34, editionSpan: '১৪টি বিসিএস', pages: '৭৮–৭৯' },
  { id: 'intl-history', subjectId: 'international', partId: 'intl-affairs', titleBn: 'বিশ্ব ইতিহাস ও সভ্যতা', titleEn: 'World History & Civilizations', pdfCount: 31, editionSpan: '১৫টি বিসিএস', pages: '৮০–৮১' },
  { id: 'intl-countries', subjectId: 'international', partId: 'intl-affairs', titleBn: 'দেশ, সীমান্ত ও প্রণালী', titleEn: 'Countries, Borders & Straits', pdfCount: 26, editionSpan: '১১টি বিসিএস', pages: '৮১–৮২' },
  { id: 'intl-treaties', subjectId: 'international', partId: 'intl-affairs', titleBn: 'চুক্তি, সমুদ্র আইন ও মানবাধিকার', titleEn: 'Treaties, Sea Law & Human Rights', pdfCount: 24, editionSpan: '১২টি বিসিএস', pages: '৮২–৮৩' },
  { id: 'intl-wb-imf-wto', subjectId: 'international', partId: 'intl-affairs', titleBn: 'বিশ্বব্যাংক, IMF, WTO ও বাণিজ্য', titleEn: 'World Bank, IMF, WTO & Trade', pdfCount: 19, editionSpan: '৯টি বিসিএস', pages: '৮৩–৮৪' },
  { id: 'intl-govt-leaders', subjectId: 'international', partId: 'intl-affairs', titleBn: 'সরকার, আইনসভা ও নেতা', titleEn: 'Governments, Parliaments & Leaders', pdfCount: 19, editionSpan: '৮টি বিসিএস', pages: '৮৪–৮৫' },
  { id: 'intl-theories', subjectId: 'international', partId: 'intl-affairs', titleBn: 'আন্তর্জাতিক সম্পর্কের তত্ত্ব', titleEn: 'IR Theories & Diplomacy', pdfCount: 12, editionSpan: '৮টি বিসিএস', pages: '৮৫–৮৬' },
  { id: 'intl-nato', subjectId: 'international', partId: 'intl-affairs', titleBn: 'NATO ও সামরিক জোট', titleEn: 'NATO & Military Alliances', pdfCount: 10, editionSpan: '৭টি বিসিএস', pages: '৮৬' },
  { id: 'intl-sdg', subjectId: 'international', partId: 'intl-affairs', titleBn: 'টেকসই উন্নয়ন লক্ষ্য (SDG)', titleEn: 'Sustainable Development Goals', pdfCount: 7, editionSpan: '৬টি বিসিএস', pages: '৮৬' },
  { id: 'intl-bibidho', subjectId: 'international', partId: 'intl-affairs', titleBn: 'বিবিধ: সূচক, দিবস, বই ও ব্যক্তি', titleEn: 'Misc: Indices, Days, Books & People', pdfCount: 32, editionSpan: '১৩টি বিসিএস', pages: '৮৬–৮৮' },

  // ── গাণিতিক যুক্তি (16 chapters, 246 Qs) ──────────────────────────────────
  { id: 'math-exp-log', subjectId: 'math', partId: 'math-logic', titleBn: 'সূচক ও লগারিদম', titleEn: 'Exponents & Logarithms', pdfCount: 27, editionSpan: '১৬টি বিসিএস', mappedTopic: 'math-exponent', isCoreExisting: true, pages: '৮৯' },
  { id: 'math-algebra', subjectId: 'math', partId: 'math-logic', titleBn: 'বীজগাণিতিক সূত্র ও মান নির্ণয়', titleEn: 'Algebraic Formulas & Identities', pdfCount: 25, editionSpan: '১৪টি বিসিএস', pages: '৯০' },
  { id: 'math-series', subjectId: 'math', partId: 'math-logic', titleBn: 'সমান্তর ও গুণোত্তর ধারা', titleEn: 'AP & GP Series', pdfCount: 22, editionSpan: '১৪টি বিসিএস', pages: '৯০–৯১' },
  { id: 'math-number-frac', subjectId: 'math', partId: 'math-logic', titleBn: 'সংখ্যা, ভগ্নাংশ, ল.সা.গু ও গ.সা.গু', titleEn: 'Numbers, Fractions, LCM & HCF', pdfCount: 18, editionSpan: '১০টি বিসিএস', pages: '৯১–৯২' },
  { id: 'math-angle-tri', subjectId: 'math', partId: 'math-logic', titleBn: 'কোণ ও ত্রিভুজ', titleEn: 'Angles & Triangles', pdfCount: 18, editionSpan: '১১টি বিসিএস', pages: '৯২–৯৩' },
  { id: 'math-pct-profit', subjectId: 'math', partId: 'math-logic', titleBn: 'শতকরা, লাভ ও ক্ষতি', titleEn: 'Percentage, Profit & Loss', pdfCount: 17, editionSpan: '১২টি বিসিএস', mappedTopic: 'math-percentage', isCoreExisting: true, pages: '৯৩–৯৪' },
  { id: 'math-circle-quad', subjectId: 'math', partId: 'math-logic', titleBn: 'বৃত্ত, চতুর্ভুজ ও ঘনবস্তু', titleEn: 'Circles, Quadrilaterals & Solids', pdfCount: 17, editionSpan: '১২টি বিসিএস', pages: '৯৪' },
  { id: 'math-inequality', subjectId: 'math', partId: 'math-logic', titleBn: 'অসমতা', titleEn: 'Inequalities', pdfCount: 16, editionSpan: '১৪টি বিসিএস', pages: '৯৪–৯৫' },
  { id: 'math-set', subjectId: 'math', partId: 'math-logic', titleBn: 'সেট', titleEn: 'Set Theory', pdfCount: 15, editionSpan: '১৩টি বিসিএস', pages: '৯৫–৯৬' },
  { id: 'math-perm-comb', subjectId: 'math', partId: 'math-logic', titleBn: 'বিন্যাস ও সমাবেশ', titleEn: 'Permutation & Combination', pdfCount: 12, editionSpan: '১১টি বিসিএস', pages: '৯৬' },
  { id: 'math-probability', subjectId: 'math', partId: 'math-logic', titleBn: 'সম্ভাবনা', titleEn: 'Probability', pdfCount: 12, editionSpan: '১২টি বিসিএস', pages: '৯৬–৯৭' },
  { id: 'math-ratio-avg', subjectId: 'math', partId: 'math-logic', titleBn: 'অনুপাত, মিশ্রণ ও গড়', titleEn: 'Ratio, Mixture & Average', pdfCount: 10, editionSpan: '৯টি বিসিএস', pages: '৯৭' },
  { id: 'math-equation', subjectId: 'math', partId: 'math-logic', titleBn: 'সমীকরণ', titleEn: 'Equations', pdfCount: 9, editionSpan: '৯টি বিসিএস', mappedTopic: 'math-simple-equation', isCoreExisting: true, pages: '৯৭–৯৮' },
  { id: 'math-interest', subjectId: 'math', partId: 'math-logic', titleBn: 'সরল ও চক্রবৃদ্ধি মুনাফা', titleEn: 'Simple & Compound Interest', pdfCount: 9, editionSpan: '৯টি বিসিএস', pages: '৯৮' },
  { id: 'math-trig-line', subjectId: 'math', partId: 'math-logic', titleBn: 'ত্রিকোণমিতি ও সরলরেখা', titleEn: 'Trigonometry & Coordinate Geometry', pdfCount: 9, editionSpan: '৬টি বিসিএস', pages: '৯৮' },
  { id: 'math-other', subjectId: 'math', partId: 'math-logic', titleBn: 'অন্যান্য', titleEn: 'Miscellaneous Quantitative Problems', pdfCount: 10, editionSpan: '৬টি বিসিএস', pages: '৯৮–৯৯' },

  // ── বুদ্ধিমত্তা টেস্ট (14 chapters, 192 Qs) ────────────────────────────────
  { id: 'mental-calc', subjectId: 'mental', partId: 'mental-ability', titleBn: 'দ্রুত হিসাব', titleEn: 'Quick Calculation & Arithmetic', pdfCount: 33, editionSpan: '১১টি বিসিএস', pages: '১০০–১০১' },
  { id: 'mental-series', subjectId: 'mental', partId: 'mental-ability', titleBn: 'সংখ্যা ও বর্ণের সিরিজ', titleEn: 'Number & Letter Series', pdfCount: 29, editionSpan: '১৪টি বিসিএস', pages: '১০১–১০২' },
  { id: 'mental-mech', subjectId: 'mental', partId: 'mental-ability', titleBn: 'যান্ত্রিক দক্ষতা', titleEn: 'Mechanical Reasoning', pdfCount: 19, editionSpan: '১১টি বিসিএস', pages: '১০২–১০৩' },
  { id: 'mental-figure', subjectId: 'mental', partId: 'mental-ability', titleBn: 'চিত্র ও ত্রিভুজ গণনা', titleEn: 'Figure & Triangle Counting', pdfCount: 15, editionSpan: '৯টি বিসিএস', pages: '১০৩–১০৪' },
  { id: 'mental-coding', subjectId: 'mental', partId: 'mental-ability', titleBn: 'কোডিং ও ডিকোডিং', titleEn: 'Coding & Decoding', pdfCount: 13, editionSpan: '৯টি বিসিএস', mappedTopic: 'mental-coding', isCoreExisting: true, pages: '১০৪' },
  { id: 'mental-mirror', subjectId: 'mental', partId: 'mental-ability', titleBn: 'আয়না ও পানিতে প্রতিবিম্ব', titleEn: 'Mirror & Water Images', pdfCount: 12, editionSpan: '৯টি বিসিএস', pages: '১০৪–১০৫' },
  { id: 'mental-spelling', subjectId: 'mental', partId: 'mental-ability', titleBn: 'বানান', titleEn: 'Spelling Accuracy', pdfCount: 12, editionSpan: '৮টি বিসিএস', pages: '১০৫' },
  { id: 'mental-time', subjectId: 'mental', partId: 'mental-ability', titleBn: 'সময়, ঘড়ি ও পঞ্জিকা', titleEn: 'Time, Clock & Calendar', pdfCount: 11, editionSpan: '৬টি বিসিএস', pages: '১০৫–১০৬' },
  { id: 'mental-analogy', subjectId: 'mental', partId: 'mental-ability', titleBn: 'সাদৃশ্য', titleEn: 'Verbal & Logical Analogy', pdfCount: 10, editionSpan: '৮টি বিসিএস', pages: '১০৬' },
  { id: 'mental-arrange', subjectId: 'mental', partId: 'mental-ability', titleBn: 'শব্দ সাজানো ও শূন্যস্থান', titleEn: 'Word Arrangement & Fill-in', pdfCount: 9, editionSpan: '৮টি বিসিএস', pages: '১০৬–১০৭' },
  { id: 'mental-odd-syn', subjectId: 'mental', partId: 'mental-ability', titleBn: 'আলাদা শব্দ ও সমার্থক', titleEn: 'Odd One Out & Synonyms', pdfCount: 9, editionSpan: '৫টি বিসিএস', pages: '১০৭' },
  { id: 'mental-direction', subjectId: 'mental', partId: 'mental-ability', titleBn: 'দিক ও দূরত্ব', titleEn: 'Direction & Distance', pdfCount: 8, editionSpan: '৮টি বিসিএস', pages: '১০৭–১০৮' },
  { id: 'mental-logic', subjectId: 'mental', partId: 'mental-ability', titleBn: 'যুক্তি ও বিচারবোধ', titleEn: 'Logic & Reasoning', pdfCount: 7, editionSpan: '৪টি বিসিএস', pages: '১০৮' },
  { id: 'mental-blood', subjectId: 'mental', partId: 'mental-ability', titleBn: 'রক্তের সম্পর্ক ও বসার ক্রম', titleEn: 'Blood Relation & Seating Order', pdfCount: 5, editionSpan: '৫টি বিসিএস', mappedTopic: 'mental-blood', isCoreExisting: true, pages: '১০৮' },
];

export const BCS52_ALL_QUESTIONS: Bcs52Question[] = [
  ...BCS52_BANGLA_LANGUAGE,
  ...BCS52_BANGLA_LITERATURE,
  ...BCS52_ENGLISH_GRAMMAR_1,
  ...BCS52_ENGLISH_GRAMMAR_2,
  ...BCS52_ENGLISH_LITERATURE,
  ...BCS52_BD_ECONOMY_STATE,
  ...BCS52_BD_HISTORY_SOCIETY,
  ...BCS52_INTL_AFFAIRS_1,
  ...BCS52_INTL_AFFAIRS_2,
  ...BCS52_MATH_1,
  ...BCS52_MATH_2,
  ...BCS52_MENTAL_1,
  ...BCS52_MENTAL_2,
].map((q) => {
  const explanation = BCS52_MATH_EXPLANATIONS[q.id];
  return explanation ? { ...q, explanation } : q;
});

const TOPIC_ALIAS_MAP: Partial<Record<McqTopic, McqTopic>> = {
  'math-percentage-p2a': 'math-percentage',
  'math-exponent-p2a': 'math-exponent',
  'math-logarithm-p2a': 'math-logarithm',
  'math-simple-equation-p2a': 'math-simple-equation',
  'bank-math-exponent': 'math-exponent',
};

const chapterQuestionsCache = new Map<string, Bcs52Question[]>();
const mappedTopicCache = new Map<McqTopic, Bcs52Question[]>();

export function getBcs52Subject(subjectId: Bcs52SubjectId): Bcs52SubjectMeta | undefined {
  return BCS52_SUBJECTS.find((s) => s.id === subjectId);
}

export function getBcs52Chapter(chapterId: string): Bcs52ChapterMeta | undefined {
  return BCS52_CHAPTERS.find((c) => c.id === chapterId);
}

export function getBcs52ChaptersBySubject(subjectId: Bcs52SubjectId): Bcs52ChapterMeta[] {
  return BCS52_CHAPTERS.filter((c) => c.subjectId === subjectId);
}

export function getBcs52ChaptersByPart(partId: Bcs52PartId): Bcs52ChapterMeta[] {
  return BCS52_CHAPTERS.filter((c) => c.partId === partId);
}

export function getBcs52QuestionsByChapter(chapterId: string): Bcs52Question[] {
  const cached = chapterQuestionsCache.get(chapterId);
  if (cached) return cached;
  const list = BCS52_ALL_QUESTIONS.filter((q) => q.chapterId === chapterId);
  chapterQuestionsCache.set(chapterId, list);
  return list;
}

export function getBcs52QuestionsBySubject(subjectId: Bcs52SubjectId): Bcs52Question[] {
  return BCS52_ALL_QUESTIONS.filter((q) => q.subjectId === subjectId);
}

export function getBcs52QuestionsByPart(partId: Bcs52PartId): Bcs52Question[] {
  return BCS52_ALL_QUESTIONS.filter((q) => q.partId === partId);
}

export function getBcs52QuestionsByMappedTopic(topic: McqTopic): Bcs52Question[] {
  const resolved = TOPIC_ALIAS_MAP[topic] ?? topic;
  const cached = mappedTopicCache.get(resolved);
  if (cached) return cached;
  const list = BCS52_ALL_QUESTIONS.filter((q) => q.mappedTopic === resolved);
  mappedTopicCache.set(resolved, list);
  return list;
}

export function countBcs52QuestionsForTopic(topic: McqTopic): number {
  return getBcs52QuestionsByMappedTopic(topic).length;
}

export function countBcs52QuestionsByPart(partId: Bcs52PartId): number {
  return BCS52_CHAPTERS.filter((c) => c.partId === partId).reduce((sum, c) => sum + c.pdfCount, 0);
}

export const BCS52_PROGRESS_STORAGE_KEY = 'bcs52_progress_v1';

export interface Bcs52ProgressMap {
  answers: Record<string, number>;
  bookmarks: Record<string, boolean>;
}

export function readBcs52Progress(): Bcs52ProgressMap {
  if (typeof window === 'undefined') return { answers: {}, bookmarks: {} };
  try {
    const raw = window.localStorage.getItem(BCS52_PROGRESS_STORAGE_KEY);
    if (!raw) return { answers: {}, bookmarks: {} };
    const parsed = JSON.parse(raw) as Partial<Bcs52ProgressMap>;
    return {
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      bookmarks: parsed.bookmarks && typeof parsed.bookmarks === 'object' ? parsed.bookmarks : {},
    };
  } catch {
    return { answers: {}, bookmarks: {} };
  }
}

export function writeBcs52Progress(progress: Bcs52ProgressMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BCS52_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage quota errors
  }
}

export function summarizeBcs52Questions(
  questions: Bcs52Question[],
  progress?: Bcs52ProgressMap
): { total: number; answered: number; correct: number; percent: number; cancelled: number } {
  const p = progress ?? readBcs52Progress();
  let answered = 0;
  let correct = 0;
  let cancelled = 0;
  for (const q of questions) {
    if (q.cancelled) {
      cancelled++;
      continue;
    }
    const chosen = p.answers[q.id];
    if (typeof chosen === 'number') {
      answered++;
      if (chosen === q.correctIndex) correct++;
    }
  }
  const gradable = Math.max(0, questions.length - cancelled);
  const percent = gradable > 0 ? Math.round((answered / gradable) * 100) : 0;
  return { total: questions.length, answered, correct, percent, cancelled };
}
