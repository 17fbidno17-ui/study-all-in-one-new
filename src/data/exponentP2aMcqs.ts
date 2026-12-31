import { BCS_ADDITIONAL_MCQS } from './bcsAdditionalMcqs';
import { MATH_EXPONENT_MCQS } from './mathMcqs';
import type { StudyMcqItem } from './mcqBank';
import { PREVIOUS_BCS_51 } from './previousBcs51';

type P2aTag =
  | '[P2A mr-25 · সম-ভিত্তি সমীকরণ]'
  | '[P2A mr-25 · দ্বিঘাত রূপান্তর]'
  | '[P2A mr-25 · ঋণাত্মক ঘাত ও বিপরীত]'
  | '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]'
  | '[P2A mr-25 · ঘাত ও মূল সরলীকরণ]';

const BASE_EXPONENT_P2A_SPEC: Array<{
  source: 'math' | 'bcsAdd' | 'bcs51';
  key: string | number;
  tag: P2aTag;
}> = [
  // ── 1. সম-ভিত্তি সূচকীয় সমীকরণ (a^x = a^y ⇒ x = y) ──────────────────
  { source: 'math', key: 'math-exp-28', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' }, // ৩৬তম বিসিএস
  { source: 'math', key: 'math-exp-29', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' }, // ৩৯তম বিসিএস
  { source: 'math', key: 'math-exp-66', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' }, // ৪৫তম বিসিএস
  { source: 'bcs51', key: 13, tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' }, // ৫১তম বিসিএস
  { source: 'math', key: 'math-exp-78', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' }, // ১৭তম বিসিএস লিখিত
  { source: 'math', key: 'math-exp-27', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' }, // Khairul's
  { source: 'math', key: 'math-exp-30', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' },
  { source: 'math', key: 'math-exp-31', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' },
  { source: 'math', key: 'math-exp-34', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' },
  { source: 'math', key: 'math-exp-37', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' },
  { source: 'math', key: 'math-exp-39', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' },
  { source: 'math', key: 'math-exp-49', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' },
  { source: 'math', key: 'math-exp-50', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' },
  { source: 'math', key: 'math-exp-53', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' },
  { source: 'math', key: 'math-exp-61', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' },
  { source: 'math', key: 'math-exp-67', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' },
  { source: 'math', key: 'math-exp-26', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' },
  { source: 'math', key: 'math-exp-18', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' },
  { source: 'math', key: 'math-exp-71', tag: '[P2A mr-25 · সম-ভিত্তি সমীকরণ]' },

  // ── 2. দ্বিঘাত ও রূপান্তর (a^x + a^{1-x} = k, a^x = y) ──────────────
  { source: 'math', key: 'math-exp-83', tag: '[P2A mr-25 · দ্বিঘাত রূপান্তর]' }, // ৪৩তম বিসিএস
  { source: 'math', key: 'math-exp-42', tag: '[P2A mr-25 · দ্বিঘাত রূপান্তর]' }, // ৩৮তম বিসিএস ও ৩৬তম লিখিত
  { source: 'math', key: 'math-exp-77', tag: '[P2A mr-25 · দ্বিঘাত রূপান্তর]' }, // ৩৫তম বিসিএস লিখিত
  { source: 'math', key: 'math-exp-43', tag: '[P2A mr-25 · দ্বিঘাত রূপান্তর]' },
  { source: 'math', key: 'math-exp-47', tag: '[P2A mr-25 · দ্বিঘাত রূপান্তর]' },
  { source: 'math', key: 'math-exp-65', tag: '[P2A mr-25 · দ্বিঘাত রূপান্তর]' },

  // ── 3. ঋণাত্মক ঘাত ও বিপরীত সমীকরণ (x^{-n} = 1/x^n) ─────────────────
  { source: 'math', key: 'math-exp-41', tag: '[P2A mr-25 · ঋণাত্মক ঘাত ও বিপরীত]' }, // ৩৫তম বিসিএস
  { source: 'math', key: 'math-exp-62', tag: '[P2A mr-25 · ঋণাত্মক ঘাত ও বিপরীত]' },
  { source: 'math', key: 'math-exp-38', tag: '[P2A mr-25 · ঋণাত্মক ঘাত ও বিপরীত]' }, // ৩৩তম বিসিএস
  { source: 'bcsAdd', key: 'math-exp-bcs-1', tag: '[P2A mr-25 · ঋণাত্মক ঘাত ও বিপরীত]' }, // ৪৬তম বিসিএস লিখিত
  { source: 'bcs51', key: 109, tag: '[P2A mr-25 · ঋণাত্মক ঘাত ও বিপরীত]' }, // ৫১তম বিসিএস
  { source: 'math', key: 'math-exp-33', tag: '[P2A mr-25 · ঋণাত্মক ঘাত ও বিপরীত]' },
  { source: 'math', key: 'math-exp-60', tag: '[P2A mr-25 · ঋণাত্মক ঘাত ও বিপরীত]' },
  { source: 'math', key: 'math-exp-12', tag: '[P2A mr-25 · ঋণাত্মক ঘাত ও বিপরীত]' },
  { source: 'math', key: 'math-exp-13', tag: '[P2A mr-25 · ঋণাত্মক ঘাত ও বিপরীত]' },
  { source: 'math', key: 'math-exp-52', tag: '[P2A mr-25 · ঋণাত্মক ঘাত ও বিপরীত]' },

  // ── 4. বিশেষ ও কমন সমীকরণ (কমন নেওয়া, a^f = b^f ⇒ f = 0) ────────────
  { source: 'math', key: 'math-exp-84', tag: '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]' }, // ৪১তম বিসিএস
  { source: 'math', key: 'math-exp-85', tag: '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]' }, // ৪০তম বিসিএস
  { source: 'math', key: 'math-exp-44', tag: '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]' }, // ৩৪তম বিসিএস
  { source: 'math', key: 'math-exp-32', tag: '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]' },
  { source: 'math', key: 'math-exp-23', tag: '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]' },
  { source: 'math', key: 'math-exp-54', tag: '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]' },
  { source: 'math', key: 'math-exp-55', tag: '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]' },
  { source: 'math', key: 'math-exp-57', tag: '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]' },
  { source: 'math', key: 'math-exp-63', tag: '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]' },
  { source: 'math', key: 'math-exp-64', tag: '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]' },
  { source: 'math', key: 'math-exp-35', tag: '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]' }, // ৩১তম বিসিএস
  { source: 'math', key: 'math-exp-20', tag: '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]' },
  { source: 'math', key: 'math-exp-25', tag: '[P2A mr-25 · বিশেষ ও কমন সমীকরণ]' },

  // ── 5. ঘাত ও মূল সরলীকরণ (সহায়ক বিসিএস ও খাইরুলস) ────────────────────
  { source: 'bcs51', key: 4, tag: '[P2A mr-25 · ঘাত ও মূল সরলীকরণ]' }, // ৫১তম বিসিএস
  { source: 'math', key: 'math-exp-45', tag: '[P2A mr-25 · ঘাত ও মূল সরলীকরণ]' }, // ৩৪তম বিসিএস
  { source: 'math', key: 'math-exp-79', tag: '[P2A mr-25 · ঘাত ও মূল সরলীকরণ]' }, // ৩২তম বিসিএস লিখিত
  { source: 'math', key: 'math-exp-82', tag: '[P2A mr-25 · ঘাত ও মূল সরলীকরণ]' }, // ১৭তম বিসিএস
  { source: 'math', key: 'math-exp-80', tag: '[P2A mr-25 · ঘাত ও মূল সরলীকরণ]' },
  { source: 'math', key: 'math-exp-81', tag: '[P2A mr-25 · ঘাত ও মূল সরলীকরণ]' },
  { source: 'math', key: 'math-exp-40', tag: '[P2A mr-25 · ঘাত ও মূল সরলীকরণ]' },
  { source: 'math', key: 'math-exp-74', tag: '[P2A mr-25 · ঘাত ও মূল সরলীকরণ]' },
  { source: 'math', key: 'math-exp-94', tag: '[P2A mr-25 · ঘাত ও মূল সরলীকরণ]' },
  { source: 'math', key: 'math-exp-95', tag: '[P2A mr-25 · ঘাত ও মূল সরলীকরণ]' },
];

function buildExponentP2aMcqs(): StudyMcqItem[] {
  const mathMap = new Map(MATH_EXPONENT_MCQS.map((m) => [m.id, m]));
  const bcsAddMap = new Map(BCS_ADDITIONAL_MCQS.map((m) => [m.id, m]));
  const bcs51Map = new Map(PREVIOUS_BCS_51.questions.map((q) => [q.number, q]));

  const out: StudyMcqItem[] = [];
  let num = 1;

  for (const spec of BASE_EXPONENT_P2A_SPEC) {
    if (spec.source === 'bcs51') {
      const q = bcs51Map.get(spec.key as number);
      if (!q || q.correctIndex === null) continue;
      out.push({
        id: `math-exp-p2a-${num}`,
        topic: 'math-exponent-p2a',
        language: 'bangla',
        number: num,
        question: `${spec.tag} ${q.question}`,
        options: [...q.options],
        correctIndex: q.correctIndex,
        exams: [PREVIOUS_BCS_51.edition],
        repeatCount: 1,
        importance: 3,
        explanation: q.explanation,
      });
      num++;
      continue;
    }

    const src =
      spec.source === 'math'
        ? mathMap.get(spec.key as string)
        : bcsAddMap.get(spec.key as string);
    if (!src) continue;

    out.push({
      ...src,
      id: `math-exp-p2a-${num}`,
      topic: 'math-exponent-p2a',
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

export const MATH_EXPONENT_P2A_MCQS: StudyMcqItem[] = buildExponentP2aMcqs();
