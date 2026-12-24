import { MCQ_STUDY_BANK, McqTopic, StudyMcqItem } from '../data/mcqBank';

const BCS_TAG_RE = /\bbcs\b|বিসিএস|বি\.\s*সি\.\s*এস/i;
const ANALYSIS_BOOK_RE = /analysis/i;

/**
 * Returns true when an MCQ cites an actual BCS exam (Preliminary or Written),
 * excluding generic book-source citations such as "BCS Analysis".
 */
export function isBcsQuestion(item: StudyMcqItem): boolean {
  const tags = item.exams ?? [];
  return tags.some((tag) => !ANALYSIS_BOOK_RE.test(tag) && BCS_TAG_RE.test(tag));
}

const BN_DIGIT_MAP: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

function normalizeDigits(text: string): string {
  return text.replace(/[০-৯]/g, (ch) => BN_DIGIT_MAP[ch] ?? ch);
}

/**
 * Extracts the earliest numeric BCS edition referenced in an MCQ's exam tags
 * (e.g., "10th BCS" -> 10, "৪৬তম বিসিএস" -> 46). Unnumbered tags return Infinity
 * so they appear after numbered editions.
 */
function getEarliestBcsNumber(item: StudyMcqItem): number {
  let minNum = Number.POSITIVE_INFINITY;
  for (const rawTag of item.exams ?? []) {
    if (ANALYSIS_BOOK_RE.test(rawTag) || !BCS_TAG_RE.test(rawTag)) continue;
    const normalized = normalizeDigits(rawTag);
    for (const match of normalized.matchAll(/(?:^|\D)([1-9]\d)(?=\D|$)/g)) {
      const n = Number(match[1]);
      if (n >= 10 && n <= 60 && n < minNum) {
        minNum = n;
      }
    }
  }
  return minNum;
}

const bcsCountCache = new Map<McqTopic, number>();

export function getBcsQuestions(topic: McqTopic): StudyMcqItem[] {
  return MCQ_STUDY_BANK.filter((item) => item.topic === topic && isBcsQuestion(item))
    .map((item, idx) => ({ item, idx, order: getEarliestBcsNumber(item) }))
    .sort((a, b) => (a.order !== b.order ? a.order - b.order : a.idx - b.idx))
    .map((entry) => entry.item);
}

export function countBcsQuestions(topic: McqTopic): number {
  const cached = bcsCountCache.get(topic);
  if (cached !== undefined) return cached;
  const count = getBcsQuestions(topic).length;
  bcsCountCache.set(topic, count);
  return count;
}
