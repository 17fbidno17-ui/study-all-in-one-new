import type { StudyMcqItem } from './mcqBank';
import { RECENT_2026_ENGLISH_MCQS } from './recent2026EnglishMcqs';
import { RECENT_2026_MATH_MCQS } from './recent2026MathMcqs';

export const RECENT_2026_MCQS: StudyMcqItem[] = [
  ...RECENT_2026_ENGLISH_MCQS,
  ...RECENT_2026_MATH_MCQS,
];
