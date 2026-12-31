import type { StudyMcqItem } from './mcqBank';
import { MATH_PERCENTAGE_PART_1 } from './percentageMcqsPart1';
import { MATH_PERCENTAGE_PART_2 } from './percentageMcqsPart2';

/**
 * Complete Khairul's Basic Math — শতকরা (Percentage) chapter:
 * All 173 numbered maths (Q.1–Q.173, pp. 274–313) for General Math → Regular Chapters.
 */
export const MATH_PERCENTAGE_MCQS: StudyMcqItem[] = [
  ...MATH_PERCENTAGE_PART_1,
  ...MATH_PERCENTAGE_PART_2,
];
