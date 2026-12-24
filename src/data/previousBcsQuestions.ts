import { PREVIOUS_BCS_48 } from './previousBcs48';
import { PREVIOUS_BCS_49 } from './previousBcs49';
import { PREVIOUS_BCS_50 } from './previousBcs50';
import { PREVIOUS_BCS_51 } from './previousBcs51';
import { PreviousBcsExam, PreviousBcsQuestion, PreviousBcsSubject } from './previousBcsTypes';

export type { PreviousBcsExam, PreviousBcsQuestion, PreviousBcsSubject };

export const PREVIOUS_BCS_EXAMS: PreviousBcsExam[] = [
  PREVIOUS_BCS_48,
  PREVIOUS_BCS_49,
  PREVIOUS_BCS_50,
  PREVIOUS_BCS_51,
];

export const PREVIOUS_BCS_TOTAL_QUESTIONS = PREVIOUS_BCS_EXAMS.reduce(
  (sum, exam) => sum + exam.questions.length,
  0
);

export interface PreviousBcsExamProgress {
  /** Question number (as string) -> chosen option index (0..3) */
  answers: Record<string, number>;
  /** Question number (as string) -> bookmarked flag */
  bookmarks: Record<string, boolean>;
}

const STORAGE_PREFIX = 'prev_bcs_progress_v1_';

export function readPreviousBcsProgress(examId: PreviousBcsExam['id']): PreviousBcsExamProgress {
  if (typeof window === 'undefined') return { answers: {}, bookmarks: {} };
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${examId}`);
    if (!raw) return { answers: {}, bookmarks: {} };
    const parsed = JSON.parse(raw) as Partial<PreviousBcsExamProgress>;
    return {
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      bookmarks: parsed.bookmarks && typeof parsed.bookmarks === 'object' ? parsed.bookmarks : {},
    };
  } catch {
    return { answers: {}, bookmarks: {} };
  }
}

export function writePreviousBcsProgress(
  examId: PreviousBcsExam['id'],
  progress: PreviousBcsExamProgress
): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${examId}`, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function summarizePreviousBcsExam(exam: PreviousBcsExam) {
  const progress = readPreviousBcsProgress(exam.id);
  let answered = 0;
  let correct = 0;
  let bookmarked = 0;

  for (const q of exam.questions) {
    const key = String(q.number);
    if (progress.bookmarks[key]) bookmarked++;
    const chosen = progress.answers[key];
    if (typeof chosen === 'number') {
      answered++;
      if (q.correctIndex !== null && chosen === q.correctIndex) {
        correct++;
      }
    }
  }

  const total = exam.questions.length;
  const percent = total > 0 ? Math.round((answered / total) * 100) : 0;
  return { answered, correct, bookmarked, total, percent };
}

export function summarizeAllPreviousBcs() {
  let answered = 0;
  let correct = 0;
  let total = 0;
  for (const exam of PREVIOUS_BCS_EXAMS) {
    const s = summarizePreviousBcsExam(exam);
    answered += s.answered;
    correct += s.correct;
    total += s.total;
  }
  return {
    answered,
    correct,
    total,
    percent: total > 0 ? Math.round((answered / total) * 100) : 0,
  };
}
