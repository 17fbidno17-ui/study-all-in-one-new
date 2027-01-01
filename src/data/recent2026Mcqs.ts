import type { StudyMcqItem } from './mcqBank';
import { RECENT_2026_ENGLISH_MCQS } from './recent2026EnglishMcqs';
import { RECENT_2026_MATH_MCQS } from './recent2026MathMcqs';
import { RECENT_2026_EXTRA_MCQS } from './recent2026ExtraMcqs';

export const RECENT_2026_MCQS: StudyMcqItem[] = [
  ...RECENT_2026_ENGLISH_MCQS,
  ...RECENT_2026_MATH_MCQS,
  ...RECENT_2026_EXTRA_MCQS,
];
