import type { McqTopic } from '../mcqBank';

export type Bcs52SubjectId =
  | 'bangla'
  | 'english'
  | 'bangladesh'
  | 'international'
  | 'math'
  | 'mental';

export type Bcs52PartId =
  | 'bangla-language'
  | 'bangla-literature'
  | 'english-grammar'
  | 'english-literature'
  | 'bd-economy-state'
  | 'bd-history-society'
  | 'intl-affairs'
  | 'math-logic'
  | 'mental-ability';

export interface Bcs52SubjectMeta {
  id: Bcs52SubjectId;
  titleBn: string;
  titleEn: string;
  marks: number;
  totalQuestions: number;
  accent: string;
  parts: {
    id: Bcs52PartId;
    titleBn: string;
    titleEn: string;
  }[];
}

export interface Bcs52ChapterMeta {
  id: string;
  subjectId: Bcs52SubjectId;
  partId: Bcs52PartId;
  titleBn: string;
  titleEn: string;
  pdfCount: number;
  editionSpan: string;
  /** Mapped existing McqTopic if this chapter already exists in the app */
  mappedTopic?: McqTopic;
  /** Optional split mapping for chapters covering two existing topics (e.g. সূচক ও লগারিদম) */
  isCoreExisting?: boolean;
  /** PDF source page range for reference */
  pages: string;
}

export interface Bcs52Question {
  id: string;
  chapterId: string;
  subjectId: Bcs52SubjectId;
  partId: Bcs52PartId;
  number: number;
  question: string;
  options: [string, string, string, string];
  /** 0-based index (ক=0, খ=1, গ=2, ঘ=3). null for PSC-cancelled questions. */
  correctIndex: number | null;
  edition: string;
  cancelled?: boolean;
  figureNote?: string;
  mappedTopic?: McqTopic;
  explanation?: string;
}
