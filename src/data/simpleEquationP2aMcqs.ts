import { BCS_ADDITIONAL_MCQS } from './bcsAdditionalMcqs';
import type { StudyMcqItem } from './mcqBank';
import { PREVIOUS_BCS_48 } from './previousBcs48';
import { PREVIOUS_BCS_49 } from './previousBcs49';
import { PREVIOUS_BCS_50 } from './previousBcs50';
import { PREVIOUS_BCS_51 } from './previousBcs51';
import { MATH_SIMPLE_EQUATION_MCQS } from './simpleEquationMcqs';

type SeP2aTag =
  | '[P2A mr-28 · দুই চলকের সহসমীকরণ]'
  | '[P2A mr-29 · অঙ্ক ও বয়সের সমস্যা]'
  | '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]'
  | '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]';

const EXTRA_P2A_BCS_ITEMS: Array<{ tag: SeP2aTag; item: Omit<StudyMcqItem, 'id' | 'topic' | 'language' | 'number'> }> = [
  {
    tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]',
    item: {
      question: '$3x - y = 3$ এবং $5x + y = 21$ হলে $(x, y)$-এর মান কত?',
      options: ['$(3, 6)$', '$(6, 3)$', '$(2, 3)$', '$(4, 1)$'],
      correctIndex: 0,
      exams: ['৪৬তম বিসিএস প্রিলিমিনারি'],
      repeatCount: 1,
      importance: 3,
      explanation:
        'দুটি সমীকরণ যোগ করলে পাই:\n$8x = 24 \\Rightarrow x = 3$\n১ম সমীকরণে $x = 3$ বসিয়ে:\n$3(3) - y = 3 \\Rightarrow 9 - y = 3 \\Rightarrow y = 6$\nসুতরাং $(x, y) = (3, 6)$।',
    },
  },
  {
    tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]',
    item: {
      question: '$x^2 + y^2 = 185$ এবং $x - y = 3$ এর একটি সমাধান হলো—',
      options: ['$(7, 4)$', '$(9, 6)$', '$(10, 7)$', '$(11, 8)$'],
      correctIndex: 3,
      exams: ['৩৬তম বিসিএস প্রিলিমিনারি'],
      repeatCount: 1,
      importance: 3,
      explanation:
        'অপশন $(11, 8)$ যাচাই:\n$x - y = 11 - 8 = 3$ (সঠিক)\n$x^2 + y^2 = 11^2 + 8^2 = 121 + 64 = 185$ (সঠিক)।\nবীজগাণিতিকভাবে: $2xy = (x^2+y^2)-(x-y)^2 = 185-9 = 176 \\Rightarrow (x+y)^2 = 185+176 = 361 \\Rightarrow x+y = 19$। সুতরাং $x = 11, y = 8$।',
    },
  },
  {
    tag: '[P2A mr-29 · অঙ্ক ও বয়সের সমস্যা]',
    item: {
      question:
        "একজন মহিলা বলছেন, 'আপনি যদি আমার নিজের বয়সকে উল্টে দেন তাহলে তা আমার স্বামীর বয়সকে নির্দেশ করে। তিনি আমার থেকে বয়সে বড় এবং আমাদের বয়সের পার্থক্য আমাদের মোট বয়সের যোগফলের এগারো ভাগের একভাগ।' মহিলার বয়স কত?",
      options: ['৩৪ বছর', '৪৫ বছর', '৫৪ বছর', '৪৩ বছর'],
      correctIndex: 1,
      exams: ['৪৬তম বিসিএস প্রিলিমিনারি'],
      repeatCount: 1,
      importance: 3,
      explanation:
        'ধরি মহিলার বয়স $10x + y$ এবং স্বামীর বয়স $10y + x$ (যেখানে $y > x$)।\nপার্থক্য $= 9(y - x)$ এবং যোগফল $= 11(x + y)$।\nশর্তমতে: $9(y - x) = \\frac{1}{11} \\times 11(x + y) = x + y$\n$\\Rightarrow 8y = 10x \\Rightarrow \\frac{x}{y} = \\frac{4}{5}$\nসুতরাং $x = 4, y = 5$। অতএব মহিলার বয়স $= 45$ বছর (স্বামীর বয়স $54$ বছর)।',
    },
  },
  {
    tag: '[P2A mr-29 · অঙ্ক ও বয়সের সমস্যা]',
    item: {
      question:
        'দুই অঙ্কবিশিষ্ট একটি সংখ্যা অঙ্কদ্বয়ের স্থান বিনিময়ের ফলে $54$ বৃদ্ধি পায়। অঙ্ক দুটির যোগফল $12$ হলে সংখ্যাটি কত?',
      options: ['57', '75', '39', '93'],
      correctIndex: 2,
      exams: ['৩৭তম বিসিএস প্রিলিমিনারি'],
      repeatCount: 1,
      importance: 3,
      explanation:
        'ধরি এককের অঙ্ক $y$ ও দশকের অঙ্ক $x$, সংখ্যাটি $10x + y$।\nশর্ত ১: $x + y = 12$\nশর্ত ২: $(10y + x) - (10x + y) = 54 \\Rightarrow 9(y - x) = 54 \\Rightarrow y - x = 6$\nযোগ করে পাই: $2y = 18 \\Rightarrow y = 9$, এবং $x = 3$।\nসুতরাং সংখ্যাটি $= 39$ (যাচাই: $93 - 39 = 54$)।',
    },
  },
];

const BASE_SE_P2A_SPEC: Array<{
  source: 'se' | 'bcsAdd' | 'bcs48' | 'bcs49' | 'bcs50' | 'bcs51';
  key: string | number;
  tag: SeP2aTag;
}> = [
  // ── 1. [P2A mr-28] দুই চলকের সহসমীকরণ ────────────────────────────────
  { source: 'bcs49', key: 81, tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' }, // ৪৯তম বিসিএস
  { source: 'se', key: 'math-se-9', tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' },
  { source: 'se', key: 'math-se-10', tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' },
  { source: 'se', key: 'math-se-59', tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' },
  { source: 'se', key: 'math-se-60', tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' },
  { source: 'se', key: 'math-se-64', tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' },
  { source: 'se', key: 'math-se-65', tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' },
  { source: 'se', key: 'math-se-71', tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' },
  { source: 'se', key: 'math-se-72', tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' },
  { source: 'se', key: 'math-se-73', tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' },
  { source: 'se', key: 'math-se-76', tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' },
  { source: 'se', key: 'math-se-78', tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' },
  { source: 'se', key: 'math-se-82', tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' },
  { source: 'se', key: 'math-se-84', tag: '[P2A mr-28 · দুই চলকের সহসমীকরণ]' },

  // ── 2. [P2A mr-29] অঙ্ক ও বয়সের সমস্যা ────────────────────────────────
  { source: 'bcs51', key: 120, tag: '[P2A mr-29 · অঙ্ক ও বয়সের সমস্যা]' }, // ৫১তম বিসিএস
  { source: 'se', key: 'math-se-26', tag: '[P2A mr-29 · অঙ্ক ও বয়সের সমস্যা]' }, // ২৩তম বিসিএস লিখিত
  { source: 'se', key: 'math-se-25', tag: '[P2A mr-29 · অঙ্ক ও বয়সের সমস্যা]' },
  { source: 'se', key: 'math-se-27', tag: '[P2A mr-29 · অঙ্ক ও বয়সের সমস্যা]' },
  { source: 'se', key: 'math-se-28', tag: '[P2A mr-29 · অঙ্ক ও বয়সের সমস্যা]' },
  { source: 'se', key: 'math-se-58', tag: '[P2A mr-29 · অঙ্ক ও বয়সের সমস্যা]' },

  // ── 3. [P2A mr-30] ভগ্নাংশযুক্ত এক চলকের সমীকরণ ──────────────────────
  { source: 'bcs48', key: 92, tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' }, // ৪৮তম বিসিএস
  { source: 'se', key: 'math-se-8', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' }, // ৩৫তম বিসিএস
  { source: 'bcsAdd', key: 'math-se-bcs-1', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' }, // ৩৮তম লিখিত
  { source: 'se', key: 'math-se-85', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' }, // ২৮তম লিখিত
  { source: 'se', key: 'math-se-4', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' },
  { source: 'se', key: 'math-se-7', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' },
  { source: 'se', key: 'math-se-11', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' },
  { source: 'se', key: 'math-se-13', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' },
  { source: 'se', key: 'math-se-14', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' },
  { source: 'se', key: 'math-se-15', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' },
  { source: 'se', key: 'math-se-16', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' },
  { source: 'se', key: 'math-se-17', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' },
  { source: 'se', key: 'math-se-18', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' },
  { source: 'se', key: 'math-se-86', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' },
  { source: 'se', key: 'math-se-87', tag: '[P2A mr-30 · ভগ্নাংশযুক্ত এক চলকের সমীকরণ]' },

  // ── 4. [P2A সমীকরণ] সহায়ক বিসিএস ও খাইরুলস ──────────────────────────
  { source: 'bcs51', key: 26, tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' }, // ৫১তম বিসিএস
  { source: 'bcs51', key: 51, tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' }, // ৫১তম বিসিএস
  { source: 'bcs50', key: 160, tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' }, // ৫০তম বিসিএস
  { source: 'bcsAdd', key: 'math-se-bcs-2', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' }, // ৪৭তম লিখিত
  { source: 'se', key: 'math-se-52', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' }, // ৩৪তম বিসিএস
  { source: 'se', key: 'math-se-66', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' }, // ৩৪তম বিসিএস
  { source: 'se', key: 'math-se-90', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' }, // ২৭তম বিসিএস
  { source: 'se', key: 'math-se-5', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' }, // ১৫তম বিসিএস
  { source: 'se', key: 'math-se-31', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' }, // ১১তম বিসিএস
  { source: 'se', key: 'math-se-1', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' },
  { source: 'se', key: 'math-se-2', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' },
  { source: 'se', key: 'math-se-3', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' },
  { source: 'se', key: 'math-se-6', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' },
  { source: 'se', key: 'math-se-12', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' },
  { source: 'se', key: 'math-se-19', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' },
  { source: 'se', key: 'math-se-20', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' },
  { source: 'se', key: 'math-se-21', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' },
  { source: 'se', key: 'math-se-22', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' },
  { source: 'se', key: 'math-se-23', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' },
  { source: 'se', key: 'math-se-24', tag: '[P2A সমীকরণ · সহায়ক বিসিএস ও খাইরুলস]' },
];

function buildSimpleEquationP2aMcqs(): StudyMcqItem[] {
  const seMap = new Map(MATH_SIMPLE_EQUATION_MCQS.map((m) => [m.id, m]));
  const bcsAddMap = new Map(BCS_ADDITIONAL_MCQS.map((m) => [m.id, m]));
  const bcs48Map = new Map(PREVIOUS_BCS_48.questions.map((q) => [q.number, q]));
  const bcs49Map = new Map(PREVIOUS_BCS_49.questions.map((q) => [q.number, q]));
  const bcs50Map = new Map(PREVIOUS_BCS_50.questions.map((q) => [q.number, q]));
  const bcs51Map = new Map(PREVIOUS_BCS_51.questions.map((q) => [q.number, q]));

  const out: StudyMcqItem[] = [];
  let num = 1;

  // Put the 4 exact P2A mr-28 / mr-29 BCS items first so they are immediately visible
  for (const extra of EXTRA_P2A_BCS_ITEMS) {
    out.push({
      ...extra.item,
      id: `math-se-p2a-${num}`,
      topic: 'math-simple-equation-p2a',
      language: 'bangla',
      number: num,
      question: `${extra.tag} ${extra.item.question}`,
      options: [...extra.item.options],
      exams: extra.item.exams ? [...extra.item.exams] : undefined,
    });
    num++;
  }

  for (const spec of BASE_SE_P2A_SPEC) {
    if (
      spec.source === 'bcs48' ||
      spec.source === 'bcs49' ||
      spec.source === 'bcs50' ||
      spec.source === 'bcs51'
    ) {
      const exam =
        spec.source === 'bcs48'
          ? PREVIOUS_BCS_48
          : spec.source === 'bcs49'
            ? PREVIOUS_BCS_49
            : spec.source === 'bcs50'
              ? PREVIOUS_BCS_50
              : PREVIOUS_BCS_51;
      const map =
        spec.source === 'bcs48'
          ? bcs48Map
          : spec.source === 'bcs49'
            ? bcs49Map
            : spec.source === 'bcs50'
              ? bcs50Map
              : bcs51Map;
      const q = map.get(spec.key as number);
      if (!q || q.correctIndex === null) continue;
      out.push({
        id: `math-se-p2a-${num}`,
        topic: 'math-simple-equation-p2a',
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

    const src =
      spec.source === 'se'
        ? seMap.get(spec.key as string)
        : bcsAddMap.get(spec.key as string);
    if (!src) continue;
    out.push({
      ...src,
      id: `math-se-p2a-${num}`,
      topic: 'math-simple-equation-p2a',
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

export const MATH_SIMPLE_EQUATION_P2A_MCQS: StudyMcqItem[] = buildSimpleEquationP2aMcqs();
