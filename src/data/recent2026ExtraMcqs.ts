import type { StudyMcqItem } from './mcqBank';

/**
 * Latest edition (2026) verified non-English/non-Math MCQs (Bangla Sandhi &
 * Mental Ability Coding-Decoding) extracted from `English_Grammar_c856ffb8.pdf`
 * and `Math_c7489454.pdf` and deduplicated against existing topic banks.
 */
export const RECENT_2026_EXTRA_MCQS: StudyMcqItem[] = [
  // =========================================================
  // sandhi (সন্ধি) — 2 new MCQs
  // =========================================================
  {
    id: 'r26-sandhi-1',
    topic: 'sandhi',
    language: 'bangla',
    number: 252,
    question: "'মৃৎ + ময়' -এর সন্ধিবদ্ধ রূপ কোনটি?",
    options: ['মৃন্ময়', 'মৃন্নয়', 'মৃণ্ময়', 'মৃৎময়', 'মৃনময়'],
    correctIndex: 2,
    exams: ['Recent Job Solution 2026 (English PDF, p. 515)'],
    repeatCount: 1,
    importance: 3,
    explanation:
      "সঠিক উত্তর: মৃণ্ময় (ৎ/ত + ম → ণ্ম; যেমন: মৃৎ + ময় = মৃণ্ময়)।\n(নোট: মূল PDF-এ ভুলক্রমে উত্তর 'খ' (মৃন্নয়) ছাপা হয়েছিল; প্রমিত বাংলা বানান ও সন্ধির নিয়ম অনুযায়ী সঠিক রূপ 'মৃণ্ময়'।)",
  },
  {
    id: 'r26-sandhi-2',
    topic: 'sandhi',
    language: 'bangla',
    number: 253,
    question: 'সন্ধির ক্ষেত্রে কোনটি ঠিক নয়?',
    options: ['অ + উ = ও', 'আ + ও = ঔ', 'আ + ও = উ', 'অ + এ = ঐ'],
    correctIndex: 2,
    exams: ['Recent Job Solution 2026 (Math PDF, p. 313)'],
    repeatCount: 1,
    importance: 2,
    explanation:
      "সঠিক উত্তর: 'আ + ও = উ' ঠিক নয়। স্বরসন্ধির নিয়ম অনুযায়ী 'আ + ও = ঔ' হয় (যেমন: মহা + ওষধি = মহৌষধি)। বাকি তিনটি সূত্র সঠিক (অ + উ = ও, অ + এ = ঐ)।",
  },

  // =========================================================
  // mental-coding (Coding & Decoding) — 1 new MCQ
  // =========================================================
  {
    id: 'r26-coding-1',
    topic: 'mental-coding',
    language: 'english',
    number: 202,
    question:
      'In a certain code, LOGIC is written as MQJMH. How would MIND be written in the same code?',
    options: ['NJQH', 'NKPH', 'OKQH', 'NKQH'],
    correctIndex: 3,
    exams: ['Recent Job Solution 2026 (Math PDF, p. 632, 638)'],
    repeatCount: 2,
    importance: 3,
    explanation:
      'Pattern: +1, +2, +3, +4, +5 for successive letters:\nL(+1)→M, O(+2)→Q, G(+3)→J, I(+4)→M, C(+5)→H.\nApplying the same rule to MIND:\nM(+1)→N, I(+2)→K, N(+3)→Q, D(+4)→H ⇒ NKQH.',
  },
];
