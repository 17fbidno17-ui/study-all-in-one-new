import { MATH_LOGARITHM_MCQS } from './mathMcqs';
import type { StudyMcqItem } from './mcqBank';
import { PREVIOUS_BCS_48 } from './previousBcs48';
import { PREVIOUS_BCS_49 } from './previousBcs49';
import { PREVIOUS_BCS_50 } from './previousBcs50';

type LogP2aTag =
  | '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]'
  | '[P2A mr-27 · মান ও সূত্র প্রয়োগ]'
  | '[P2A লগ · উচ্চতর ও ধারা]';

const BASE_LOG_P2A_SPEC: Array<{
  source: 'log' | 'bcs48' | 'bcs49' | 'bcs50';
  key: string | number;
  tag: LogP2aTag;
}> = [
  // ── 1. [P2A mr-26] ভিত্তি বা অজ্ঞাত রাশি নির্ণয় (log_x a = b) ─────────
  { source: 'bcs50', key: 199, tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' }, // ৫০তম বিসিএস (log_x 324 = 4)
  { source: 'bcs49', key: 14, tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' }, // ৪৯তম বিসিএস (log_x 4 = 2)
  { source: 'bcs48', key: 90, tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' }, // ৪৮তম বিসিএস (log_10 x = -3)
  { source: 'log', key: 'math-log-35', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' }, // ৪৭তম বিসিএস
  { source: 'log', key: 'math-log-11', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' }, // ৩৮তম বিসিএস
  { source: 'log', key: 'math-log-25', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' }, // ৩৭তম বিসিএস প্রিলি
  { source: 'log', key: 'math-log-29', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' }, // ৩৭তম বিসিএস লিখিত
  { source: 'log', key: 'math-log-22', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' }, // ৩১তম বিসিএস
  { source: 'log', key: 'math-log-10', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' },
  { source: 'log', key: 'math-log-12', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' },
  { source: 'log', key: 'math-log-15', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' },
  { source: 'log', key: 'math-log-16', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' },
  { source: 'log', key: 'math-log-26', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' },
  { source: 'log', key: 'math-log-28', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' },
  { source: 'log', key: 'math-log-36', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' },
  { source: 'log', key: 'math-log-37', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' },
  { source: 'log', key: 'math-log-40', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' },
  { source: 'log', key: 'math-log-41', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' },
  { source: 'log', key: 'math-log-43', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' },
  { source: 'log', key: 'math-log-47', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' },
  { source: 'log', key: 'math-log-53', tag: '[P2A mr-26 · ভিত্তি ও অজ্ঞাত রাশি]' },

  // ── 2. [P2A mr-27] লগারিদমের মান ও সূত্র প্রয়োগ ──────────────────────
  { source: 'log', key: 'math-log-59', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' }, // ৪৫তম বিসিএস
  { source: 'log', key: 'math-log-55', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' }, // ৪৪তম বিসিএস
  { source: 'log', key: 'math-log-50', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' }, // ৪৩তম বিসিএস
  { source: 'log', key: 'math-log-58', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' }, // ৪১তম বিসিএস
  { source: 'log', key: 'math-log-45', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' }, // ৪০তম বিসিএস
  { source: 'log', key: 'math-log-48', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' }, // ৩৬তম বিসিএস
  { source: 'log', key: 'math-log-21', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' }, // ৩৫তম বিসিএস
  { source: 'log', key: 'math-log-24', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' }, // ৩৫তম বিসিএস
  { source: 'log', key: 'math-log-31', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' }, // ১৩তম বিসিএস
  { source: 'log', key: 'math-log-2', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-3', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-4', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-5', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-6', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-7', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-8', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-9', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-13', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-14', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-17', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-18', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-19', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-20', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-23', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-27', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-32', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-33', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-34', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-38', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-39', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-42', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-49', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },
  { source: 'log', key: 'math-log-54', tag: '[P2A mr-27 · মান ও সূত্র প্রয়োগ]' },

  // ── 3. [P2A লগ] উচ্চতর, ভিত্তি পরিবর্তন ও ধারা ───────────────────────
  { source: 'bcs48', key: 97, tag: '[P2A লগ · উচ্চতর ও ধারা]' }, // ৪৮তম বিসিএস (লগ ধারা)
  { source: 'log', key: 'math-log-51', tag: '[P2A লগ · উচ্চতর ও ধারা]' },
  { source: 'log', key: 'math-log-52', tag: '[P2A লগ · উচ্চতর ও ধারা]' },
  { source: 'log', key: 'math-log-56', tag: '[P2A লগ · উচ্চতর ও ধারা]' },
  { source: 'log', key: 'math-log-57', tag: '[P2A লগ · উচ্চতর ও ধারা]' },
  { source: 'log', key: 'math-log-60', tag: '[P2A লগ · উচ্চতর ও ধারা]' },
  { source: 'log', key: 'math-log-61', tag: '[P2A লগ · উচ্চতর ও ধারা]' },
];

function buildLogarithmP2aMcqs(): StudyMcqItem[] {
  const logMap = new Map(MATH_LOGARITHM_MCQS.map((m) => [m.id, m]));
  const bcs48Map = new Map(PREVIOUS_BCS_48.questions.map((q) => [q.number, q]));
  const bcs49Map = new Map(PREVIOUS_BCS_49.questions.map((q) => [q.number, q]));
  const bcs50Map = new Map(PREVIOUS_BCS_50.questions.map((q) => [q.number, q]));

  const out: StudyMcqItem[] = [];
  let num = 1;

  for (const spec of BASE_LOG_P2A_SPEC) {
    if (spec.source !== 'log') {
      const exam =
        spec.source === 'bcs48'
          ? PREVIOUS_BCS_48
          : spec.source === 'bcs49'
            ? PREVIOUS_BCS_49
            : PREVIOUS_BCS_50;
      const map =
        spec.source === 'bcs48'
          ? bcs48Map
          : spec.source === 'bcs49'
            ? bcs49Map
            : bcs50Map;
      const q = map.get(spec.key as number);
      if (!q || q.correctIndex === null) continue;
      out.push({
        id: `math-log-p2a-${num}`,
        topic: 'math-logarithm-p2a',
        language: 'bangla',
        number: num,
        question: `${spec.tag} ${q.question}`,
        options: [...q.options],
        correctIndex: q.correctIndex,
        exams: [exam.edition],
        repeatCount: 1,
        importance: 3,
        explanation: q.explanation,
      });
      num++;
      continue;
    }

    const src = logMap.get(spec.key as string);
    if (!src) continue;
    out.push({
      ...src,
      id: `math-log-p2a-${num}`,
      topic: 'math-logarithm-p2a',
      language: 'bangla',
      number: num,
      question: `${spec.tag} ${src.question}`,
      options: [...src.options],
      exams: src.exams ? [...src.exams] : undefined,
    });
    num++;
  }

  return out;
}

export const MATH_LOGARITHM_P2A_MCQS: StudyMcqItem[] = buildLogarithmP2aMcqs();
