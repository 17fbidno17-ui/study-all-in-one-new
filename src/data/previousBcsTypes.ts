import type { McqTopic } from './mcqBank';

export type PreviousBcsSubject =
  | 'Bangla'
  | 'English'
  | 'Bangladesh'
  | 'International'
  | 'Math'
  | 'Mental Ability'
  | 'Science'
  | 'ICT'
  | 'Ethics'
  | 'Geography'
  | 'Medical Science';

export interface PreviousBcsQuestion {
  number: number;
  question: string;
  options: [string, string, string, string];
  /** 0..3 for the correct option, or null if the source paper notes no exact matching option. */
  correctIndex: number | null;
  subject: PreviousBcsSubject;
  /** Optional chapter topic id when this question maps directly to an existing chapter. */
  chapterTopic?: McqTopic;
  /** Explanation text (for math, every = / ⇒ / ∴ step is stacked top to bottom). */
  explanation?: string;
  /** Optional note for disputed/special-key questions in the official paper. */
  note?: string;
}

export interface PreviousBcsExam {
  id: '48th' | '49th' | '50th' | '51st';
  edition: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  date: string;
  duration: string;
  fullMarks: number;
  pdfPath: string;
  answerSourceNote: string;
  questions: PreviousBcsQuestion[];
}
