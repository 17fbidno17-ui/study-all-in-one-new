import type { StudyMcqItem } from './mcqBank';

/**
 * Curated Percentage & Venn Pass-Fail MCQs strictly matching P2A Mathematical Reasoning:
 * - mr-1: অংশের শতকরা থেকে মোট বা অবশিষ্ট নির্ণয় (সম্পদ বণ্টন, কর্মচারী, ভ্যাট)
 * - mr-2: একটি সংখ্যা অপরটির কত শতাংশ ও তুলনামূলক কম-বেশি
 * - mr-3: বাহু বা ব্যাসার্ধ পরিবর্তনে ক্ষেত্রফলের শতকরা পরিবর্তন
 * - mr-4: মূল্য হ্রাস-বৃদ্ধিতে ব্যবহার বা পরিমাণের পরিবর্তন
 * - mr-5: পরপর শতকরা হ্রাস-বৃদ্ধির নিট ফল
 * - ভেনচিত্র (mr-o-1): দুই বিষয়ের পাস-ফেলের শতকরা
 */
export const MATH_PERCENTAGE_P2A_MCQS: StudyMcqItem[] = [
  // ==================== P2A mr-1: অংশের শতকরা থেকে মোট, অবশিষ্ট ও ভ্যাট (Q.1–Q.14) ====================
  {
    id: 'math-pct-1',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 1,
    question:
      '[P2A mr-1] মিঃ রেজা তাঁর সম্পদের $12\\%$ স্ত্রীকে, $58\\%$ ছেলেকে এবং অবশিষ্ট $7,20,000$ টাকা মেয়েকে দিলেন। তাঁর সম্পদের মোট মূল্য কত?',
    options: ['২৪,০০,০০০ টাকা', '১৮,০০,০০০ টাকা', '২০,০০,০০০ টাকা', '৩০,০০,০০০ টাকা'],
    correctIndex: 0,
    exams: ['৩৮তম বিসিএস প্রিলিমিনারি', "Khairul's Basic Math পৃ. ২৯০"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nস্ত্রী ও ছেলেকে দিয়েছেন $= 12\\% + 58\\% = 70\\%$\nঅবশিষ্ট $= 100\\% - 70\\% = 30\\%$\nমোট সম্পদের $30\\% = 7,20,000$ টাকা\n$\\therefore$ মোট সম্পদ $= \\frac{7,20,000 \\times 100}{30} = 24,00,000$ টাকা (উত্তর: ক)',
  },
  {
    id: 'math-pct-2',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 2,
    question:
      '[P2A mr-1] একটি প্রতিষ্ঠানের $40\\%$ কর্মচারী আন্ডারগ্র্যাজুয়েট, অবশিষ্ট কর্মচারীদের $50\\%$ গ্র্যাজুয়েট এবং অবশিষ্ট $180$ জন পোস্টগ্র্যাজুয়েট। প্রতিষ্ঠানটির কতজন কর্মচারী গ্র্যাজুয়েট?',
    options: ['১২৯', '১৮০', '২০০', '২৪০'],
    correctIndex: 1,
    exams: ['৪৩তম বিসিএস প্রিলিমিনারি', "Khairul's Basic Math পৃ. ২৯১ ধাঁচ"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nআন্ডারগ্র্যাজুয়েট $= 40\\% \\Rightarrow$ অবশিষ্ট $= 60\\%$\nগ্র্যাজুয়েট $= 60\\%$ এর $50\\% = 30\\%$\nপোস্টগ্র্যাজুয়েট $= 60\\% - 30\\% = 30\\%$\nপ্রশ্নমতে, $30\\% = 180$ জন। যেহেতু গ্র্যাজুয়েটও $30\\%$, তাই গ্র্যাজুয়েট $= 180$ জন (উত্তর: খ)',
  },
  {
    id: 'math-pct-3',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 3,
    question:
      '[P2A mr-1] ৩৫০ টাকা দরে ৩ কেজি মিষ্টি কিনে ৪ টাকা হারে ভ্যাট দিলে মোট কত ভ্যাট দিতে হবে?',
    options: ['১৪ টাকা', '৪২ টাকা', '১২ টাকা', '১০৫ টাকা'],
    correctIndex: 1,
    exams: ['৩৬তম বিসিএস প্রিলিমিনারি'],
    repeatCount: 1,
    importance: 3,
    explanation:
      'সমাধান:\n৩ কেজি মিষ্টির দাম $= 350 \\times 3 = 1050$ টাকা\nভ্যাট $4\\%$ হারে $= 1050 \\times \\frac{4}{100} = 42$ টাকা (উত্তর: খ)',
  },
  {
    id: 'math-pct-4',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 4,
    question:
      '[P2A mr-1] এক কেজি সন্দেশের দাম ৫০০ টাকা। এতে শতকরা ৪ টাকা ভ্যাট হলে, ৫০০ টাকায় মোট কত ভ্যাট দিতে হবে?',
    options: ['১০ টাকা', '১৫ টাকা', '২০ টাকা', '২৫ টাকা'],
    correctIndex: 2,
    exams: ["Khairul's Basic Math পৃ. ২৮৬ (প্রশ্ন ৫৮)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n৫০০ টাকার $4\\% = 500 \\times \\frac{4}{100} = 20$ টাকা (উত্তর: গ)',
  },
  {
    id: 'math-pct-5',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 5,
    question:
      '[P2A mr-1] একটি স্কুলে $40\\%$ মেয়ে আছে। যদি ছেলেদের সংখ্যা $300$ হয়, তবে ঐ স্কুলে মোট কতজন ছাত্র-ছাত্রী আছে?',
    options: ['৪৫০ জন', '৫০০ জন', '৫৫০ জন', '৬০০ জন'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ২৮৮ ধাঁচ"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nছেলে $= 100\\% - 40\\% = 60\\%$\n$60\\% = 300 \\Rightarrow 100\\% = 300 \\times \\frac{100}{60} = 500$ জন (উত্তর: খ)',
  },
  {
    id: 'math-pct-6',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 6,
    question:
      '[P2A mr-1] কোনো সংখ্যার $15\\%$ সমান $12$ হলে, ঐ সংখ্যার $35\\%$ কত হবে?',
    options: ['৫', '১২', '৩৩', '২৮'],
    correctIndex: 3,
    exams: ['ইসলামী ব্যাংক পিও ২০০৭', "Khairul's Basic Math পৃ. ৩১৮ (MT-3 Q.2)"],
    repeatCount: 1,
    importance: 3,
    explanation:
      'সমাধান:\n$15\\% = 12 \\Rightarrow 1\\% = \\frac{12}{15}$\n$\\therefore 35\\% = \\frac{12}{15} \\times 35 = 4 \\times 7 = 28$ (উত্তর: ঘ)',
  },
  {
    id: 'math-pct-7',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 7,
    question:
      '[P2A mr-1] $72$ কোন সংখ্যার $40\\%$?',
    options: ['১৭০', '১৮০', '১৯০', '১৯৫'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩১৭ (MT-2 Q.3)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nসংখ্যাটির $40\\% = 72$\n$\\therefore$ মূল সংখ্যা ($100\\%$) $= 72 \\times \\frac{100}{40} = 180$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-8',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 8,
    question:
      '[P2A mr-1] রাকিব সাহেব তাঁর মাসিক বেতনের $20\\%$ তাঁর দুই ছেলেকে সমানভাবে ভাগ করে দিলেন। এতে প্রত্যেক ছেলে $1520$ টাকা করে পেলে রাকিব সাহেবের মাসিক বেতন কত?',
    options: ['১৫,০০০ টাকা', '১৫,০২০ টাকা', '১৫,২০০ টাকা', '১৪,০২০ টাকা'],
    correctIndex: 2,
    exams: ["Khairul's Basic Math পৃ. ৩১৭ (MT-2 Q.4)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nদুই ছেলে মোট পেল $= 1520 \\times 2 = 3040$ টাকা\nবেতনের $20\\% = 3040$ টাকা\n$\\therefore 100\\% = 3040 \\times 5 = 15,200$ টাকা (উত্তর: গ)',
  },
  {
    id: 'math-pct-9',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 9,
    question:
      '[P2A mr-1] রবির $28,000$ ছাত্র-ছাত্রীর মধ্যে $40\\%$ ইন্টারনেট ব্যবহার করে। এদের মধ্যে $12\\%$ মোবাইলে ইন্টারনেট ব্যবহার করলে মোবাইলে ইন্টারনেট ব্যবহারকারী ছাত্র-ছাত্রীর সংখ্যা কত?',
    options: ['১,৩৪৪ জন', '১,৫৪০ জন', '১,৪৮০ জন', '১,৪৪৪ জন'],
    correctIndex: 0,
    exams: ["Khairul's Basic Math পৃ. ৩১৭ (MT-2 Q.5)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nমোবাইলে ইন্টারনেট ব্যবহারকারী $= 28000 \\times \\frac{40}{100} \\times \\frac{12}{100} = 28 \\times 48 = 1344$ জন (উত্তর: ক)',
  },
  {
    id: 'math-pct-10',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 10,
    question:
      '[P2A mr-1] একটি ট্রেনের মোট যাত্রীর $40\\%$ মহিলা, যদি $70\\%$ মহিলা সিটে বসে যায় এবং ঐ ট্রেনে মোট $350$ জন মহিলা সিটে বসে যায়, তাহলে ঐ ট্রেনের মোট যাত্রী সংখ্যা কত?',
    options: ['১,২০০ জন', '১,৩০০ জন', '১,২৫০ জন', '১,৩৫০ জন'],
    correctIndex: 2,
    exams: ["Khairul's Basic Math পৃ. ৩১৭ (MT-2 Q.6)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nধরি মোট যাত্রী $= x$\n$x \\times \\frac{40}{100} \\times \\frac{70}{100} = 350$\n$\\Rightarrow \\frac{28x}{100} = 350 \\therefore x = \\frac{350 \\times 100}{28} = 1250$ জন (উত্তর: গ)',
  },
  {
    id: 'math-pct-11',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 11,
    question:
      '[P2A mr-1] যদি কোনো বাজারে মোট দোকানের $40\\%$ দোকান পাকা হয় এবং মোট $30$টি দোকান কাঁচা থাকে, তাহলে ঐ বাজারে মোট কতটি দোকান আছে?',
    options: ['১০০টি', '৫০টি', '৬০টি', '৪০টি'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩১৭ (MT-2 Q.7)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nকাঁচা দোকান $= 100\\% - 40\\% = 60\\%$\n$60\\% = 30 \\Rightarrow 100\\% = 30 \\times \\frac{100}{60} = 50$টি (উত্তর: খ)',
  },
  {
    id: 'math-pct-12',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 12,
    question:
      '[P2A mr-1] কোনো বিদ্যালয়ের $70\\%$ শিক্ষার্থী বালক এবং বালিকার সংখ্যা $504$ হলে, বালকের সংখ্যা কত?',
    options: ['১১৭৬', '১০০৮', '১২০৮', '৩০২৪'],
    correctIndex: 0,
    exams: ["Khairul's Basic Math পৃ. ৩১৮ (MT-3 Q.5)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nবালিকা $= 100\\% - 70\\% = 30\\%$\n$30\\% = 504 \\Rightarrow 1\\% = \\frac{504}{30} = 16.8$\n$\\therefore$ বালক ($70\\%$) $= 16.8 \\times 70 = 1176$ জন (উত্তর: ক)',
  },
  {
    id: 'math-pct-13',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 13,
    question:
      '[P2A mr-1] একটি কর্মস্থলের $40\\%$ কর্মী স্নাতক এবং তাদের মধ্যে $25\\%$ পুরুষ হলে মোট কর্মীর কত শতাংশ পুরুষ স্নাতক?',
    options: ['১০%', '১২%', '১৫%', '৬%'],
    correctIndex: 0,
    exams: ["Khairul's Basic Math পৃ. ৩১৮ (MT-3 Q.8)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nপুরুষ স্নাতক $= 40\\%$ এর $25\\% = \\frac{40}{100} \\times 25\\% = 10\\%$ (উত্তর: ক)',
  },
  {
    id: 'math-pct-14',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 14,
    question:
      '[P2A mr-1] একটি পরিবারের মোট আয়ের $40\\%$ খাদ্য, $25\\%$ বাড়ি ভাড়া, $15\\%$ যাতায়াত এবং $5\\%$ অন্যান্য খাতে ব্যয় হয়। অবশিষ্ট $1305$ টাকা সঞ্চয় হলে মোট আয় কত?',
    options: ['৭,৮০০ টাকা', '৮,৭০০ টাকা', '৮,৫০০ টাকা', '৯,২০০ টাকা'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩১৯ (লিখিত Q.1)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nমোট ব্যয় $= 40\\% + 25\\% + 15\\% + 5\\% = 85\\%$\nসঞ্চয় $= 100\\% - 85\\% = 15\\%$\nপ্রশ্নমতে, $15\\% = 1305$ টাকা\n$\\therefore$ মোট আয় ($100\\%$) $= \\frac{1305 \\times 100}{15} = 8700$ টাকা (উত্তর: খ)',
  },

  // ==================== P2A mr-2: একটি সংখ্যা অপরটির কত% ও তুলনামূলক কম-বেশি (Q.15–Q.25) ====================
  {
    id: 'math-pct-15',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 15,
    question: '[P2A mr-2] $12$ এর কত শতাংশ $18$ হবে?',
    options: ['১১০%', '১২৫%', '১৫০%', '১৬০%'],
    correctIndex: 2,
    exams: ['৩৫তম বিসিএস প্রিলিমিনারি', "Khairul's Basic Math পৃ. ২৮৩ (প্রশ্ন ৪৩)"],
    repeatCount: 3,
    importance: 3,
    explanation:
      'সমাধান:\n$12$ এর $x\\% = 18$\n$\\Rightarrow \\frac{18}{12} \\times 100\\% = \\frac{3}{2} \\times 100\\% = 150\\%$ (উত্তর: গ)',
  },
  {
    id: 'math-pct-16',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 16,
    question: '[P2A mr-2] $5$-এর কত শতাংশ $7$ হবে?',
    options: ['১২০', '১৩০', '১৪০', '১৫০'],
    correctIndex: 2,
    exams: ['৩৭তম বিসিএস প্রিলিমিনারি'],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\n$\\frac{7}{5} \\times 100\\% = 7 \\times 20\\% = 140\\%$ (উত্তর: গ)',
  },
  {
    id: 'math-pct-17',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 17,
    question: '[P2A mr-2] $2$-এর কত শতাংশ $8$ হবে?',
    options: ['২০০', '৩০০', '৪০০', '৫০০'],
    correctIndex: 2,
    exams: ['৩৬তম বিসিএস প্রিলিমিনারি'],
    repeatCount: 1,
    importance: 3,
    explanation:
      'সমাধান:\n$\\frac{8}{2} \\times 100\\% = 4 \\times 100\\% = 400\\%$ (উত্তর: গ)',
  },
  {
    id: 'math-pct-18',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 18,
    question:
      '[P2A mr-2] ক-এর মান $40\\%$ এবং খ-এর মান $25\\%$ হলে, ক, খ-এর কত শতাংশ?',
    options: ['১৫০%', '১৬০%', '১২০%', '২০০%'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ২৮৪ (প্রশ্ন ৪৯)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nক $= 40$, খ $= 25$\nক, খ-এর কত% $= \\frac{40}{25} \\times 100\\% = 40 \\times 4\\% = 160\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-19',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 19,
    question: '[P2A mr-2] $12.5\\%$ এর ভগ্নাংশ কত?',
    options: ['$\\frac{1}{4}$', '$\\frac{2}{9}$', '$\\frac{1}{5}$', '$\\frac{1}{8}$'],
    correctIndex: 3,
    exams: ['ইসলামী ব্যাংক ফিল্ড অফিসার ২০১০', "Khairul's Basic Math পৃ. ৩১৭ (MT-1 Q.5)"],
    repeatCount: 2,
    importance: 2,
    explanation:
      'সমাধান:\n$12.5\\% = \\frac{12.5}{100} = \\frac{125}{1000} = \\frac{1}{8}$ (উত্তর: ঘ)',
  },
  {
    id: 'math-pct-20',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 20,
    question:
      '[P2A mr-2] $80$ জন ছাত্রের মধ্যে $20$ জন ফেল করলে পাশের হার কত?',
    options: ['২৫%', '৭৫%', '৫০%', '৬০%'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩১৭ (MT-1 Q.6)"],
    repeatCount: 2,
    importance: 2,
    explanation:
      'সমাধান:\nপাশ করেছে $= 80 - 20 = 60$ জন\nপাশের হার $= \\frac{60}{80} \\times 100\\% = \\frac{3}{4} \\times 100\\% = 75\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-21',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 21,
    question:
      '[P2A mr-2] একটি গ্রামের মোট জনসংখ্যার $\\frac{2}{5}$ ভাগ অশিক্ষিত হলে ঐ গ্রামে শিক্ষার হার কত?',
    options: ['৪০%', '৪৫%', '৬০%', '৬৫%'],
    correctIndex: 2,
    exams: ["Khairul's Basic Math পৃ. ৩১৮ (MT-2 Q.8)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nঅশিক্ষিত $= \\frac{2}{5} \\times 100\\% = 40\\%$\n$\\therefore$ শিক্ষার হার $= 100\\% - 40\\% = 60\\%$ (উত্তর: গ)',
  },
  {
    id: 'math-pct-22',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 22,
    question:
      '[P2A mr-2] $3$ ঘণ্টা, $1$ দিনের কত শতাংশ?',
    options: ['১০%', '১২.৫%', '১৫%', '২০%'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩১৫ (Practice Q.12)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$1$ দিন $= 24$ ঘণ্টা\nশতকরা হার $= \\frac{3}{24} \\times 100\\% = \\frac{1}{8} \\times 100\\% = 12.5\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-23',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 23,
    question:
      '[P2A mr-2] আজিজের বেতন সুজনের বেতন অপেক্ষা $25\\%$ বেশি হলে, সুজনের বেতন আজিজের বেতন অপেক্ষা শতকরা কত কম?',
    options: ['২৫%', '২০%', '৩০%', '১৫%'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ২৯১ (প্রশ্ন ৮৬)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nসুজনের বেতন ১০০ হলে আজিজের ১২৫।\nকম $= \\frac{25}{100+25} \\times 100\\% = \\frac{25}{125} \\times 100\\% = 20\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-24',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 24,
    question:
      '[P2A mr-2] $P$, $Q$-এর চেয়ে $25\\%$ বেশি এবং $Q$, $R$-এর চেয়ে $20\\%$ বেশি হলে, $P$, $R$-এর চেয়ে শতকরা কত বেশি?',
    options: ['৪৫%', '৫০%', '৪০%', '৫৫%'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩১৪ (Practice Q.08)"],
    repeatCount: 1,
    importance: 3,
    explanation:
      'সমাধান:\n$R = 100$ ধরলে $Q = 120$, এবং $P = 120 \\times \\frac{125}{100} = 150$\n$\\therefore P$, $R$-এর চেয়ে $150 - 100 = 50\\%$ বেশি (উত্তর: খ)',
  },
  {
    id: 'math-pct-25',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 25,
    question:
      '[P2A mr-2] ক-এর বেতন খ-এর বেতনের $125\\%$। গ-এর বেতন খ-এর বেতনের $80\\%$। ক, খ ও গ-এর বেতনের যোগফল $61,000$ টাকা হলে গ-এর বেতন কত?',
    options: ['১৬,০০০ টাকা', '২৫,০০০ টাকা', '১৯,০০০ টাকা', '২০,০০০ টাকা'],
    correctIndex: 0,
    exams: ['ইসলামী ব্যাংক PO-২০০৩', "Khairul's Basic Math পৃ. ৩১৭ (MT-1 Q.8)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nখ $= 100x$ ধরলে ক $= 125x$, গ $= 80x$\nমোট $= (125+100+80)x = 305x = 61000 \\Rightarrow x = 200$\n$\\therefore$ গ-এর বেতন $= 80 \\times 200 = 16,000$ টাকা (উত্তর: ক)',
  },

  // ==================== P2A mr-3: বাহু বা ব্যাসার্ধ পরিবর্তনে ক্ষেত্রফল (Q.26–Q.34) ====================
  {
    id: 'math-pct-26',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 26,
    question:
      '[P2A mr-3] যদি কোনো বর্গক্ষেত্রের প্রত্যেক বাহুর পরিমাণ $10\\%$ বৃদ্ধি করা হয়, তবে তার ক্ষেত্রফল শতকরা কত বৃদ্ধি পাবে?',
    options: ['২০%', '২১%', '১০%', '১৯%'],
    correctIndex: 1,
    exams: ['৪৭তম বিসিএস প্রিলিমিনারি', "Khairul's Basic Math পৃ. ২৯৬ (প্রশ্ন ১০৮)"],
    repeatCount: 3,
    importance: 3,
    explanation:
      'সমাধান:\nক্ষেত্রফল বৃদ্ধি $= 2r + \\frac{r^2}{100}\\% = 2(10) + \\frac{10^2}{100}\\% = 20 + 1 = 21\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-27',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 27,
    question:
      '[P2A mr-3] একটি আয়তক্ষেত্রের দৈর্ঘ্য $5\\%$ বৃদ্ধি করলে তার ক্ষেত্রফল শতকরা কত বৃদ্ধি পাবে?',
    options: ['৫%', '১০%', '২৫%', '১০.২৫%'],
    correctIndex: 0,
    exams: ['৪১তম বিসিএস প্রিলিমিনারি'],
    repeatCount: 1,
    importance: 3,
    explanation:
      'সমাধান:\nপ্রস্থ অপরিবর্তিত থেকে শুধু দৈর্ঘ্য $5\\%$ বাড়লে ক্ষেত্রফল $= a + b + \\frac{ab}{100} = 5 + 0 + 0 = 5\\%$ বৃদ্ধি পায় (উত্তর: ক)',
  },
  {
    id: 'math-pct-28',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 28,
    question:
      '[P2A mr-3] কোনো বৃত্তের ব্যাসার্ধ যদি $20\\%$ কমে, তবে উক্ত বৃত্তের ক্ষেত্রফল কত $\\%$ কমবে?',
    options: ['৩২%', '৩৬%', '৪০%', '৪৪%'],
    correctIndex: 1,
    exams: ['৩৭তম বিসিএস প্রিলিমিনারি', "Khairul's Basic Math পৃ. ২৯৬ (প্রশ্ন ১১০)"],
    repeatCount: 3,
    importance: 3,
    explanation:
      'সমাধান:\nক্ষেত্রফল হ্রাস $= 2r - \\frac{r^2}{100}\\% = 2(20) - \\frac{400}{100}\\% = 40 - 4 = 36\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-29',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 29,
    question:
      '[P2A mr-3] একটি আয়তাকার ক্ষেত্রের দৈর্ঘ্য $20\\%$ বৃদ্ধি ও প্রস্থ $10\\%$ হ্রাস করা হলে ক্ষেত্রফলের শতকরা কত পরিবর্তন হবে?',
    options: ['৮% বৃদ্ধি', '৮% হ্রাস', '১০% বৃদ্ধি', '১২% বৃদ্ধি'],
    correctIndex: 0,
    exams: ["Khairul's Basic Math পৃ. ২৯৫ (প্রশ্ন ১০৪)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\n$+20 - 10 + \\frac{(20)(-10)}{100} = 10 - 2 = +8\\%$ (অর্থাৎ $8\\%$ বৃদ্ধি) (উত্তর: ক)',
  },
  {
    id: 'math-pct-30',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 30,
    question:
      '[P2A mr-3] একটি বর্গক্ষেত্রের বাহুর দৈর্ঘ্য $40\\%$ বৃদ্ধি করলে ক্ষেত্রফল শতকরা কত বৃদ্ধি পাবে?',
    options: ['৮০%', '৯৬%', '৬৯%', '১০০%'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ২৯৫ (প্রশ্ন ১০৫)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$40 + 40 + \\frac{40 \\times 40}{100} = 80 + 16 = 96\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-31',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 31,
    question:
      '[P2A mr-3] একটি বৃত্তের ব্যাসার্ধ $50\\%$ বৃদ্ধি করলে ক্ষেত্রফল শতকরা কত বৃদ্ধি পাবে?',
    options: ['১০০%', '১২৫%', '১৫০%', '২২৫%'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ২৯৬ (প্রশ্ন ১১১)"],
    repeatCount: 2,
    importance: 2,
    explanation:
      'সমাধান:\n$50 + 50 + \\frac{50 \\times 50}{100} = 100 + 25 = 125\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-32',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 32,
    question:
      '[P2A mr-3] কোনো বর্গক্ষেত্রের ক্ষেত্রফল $69\\%$ বৃদ্ধি পেলে, বর্গক্ষেত্রটির বাহু শতকরা কত বৃদ্ধি পাবে?',
    options: ['১৩%', '৩০%', '৩৯%', '৬৯%'],
    correctIndex: 1,
    exams: ['ইসলামী ব্যাংক PO-২০০৫', "Khairul's Basic Math পৃ. ২৯৭ ও ৩১৮ (MT-3 Q.7)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nনতুন ক্ষেত্রফল $= 100 + 69 = 169$\nপূর্বের বাহু $\\sqrt{100} = 10$, নতুন বাহু $\\sqrt{169} = 13$\n$\\therefore$ বাহু বৃদ্ধি $= \\frac{13 - 10}{10} \\times 100\\% = 30\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-33',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 33,
    question:
      '[P2A mr-3] একটি আয়তক্ষেত্রের দৈর্ঘ্য $40\\%$ বৃদ্ধি এবং প্রস্থ $30\\%$ বৃদ্ধি করা হলে ক্ষেত্রফল শতকরা কত বৃদ্ধি পাবে?',
    options: ['৭০%', '৭৮%', '৮২%', '৮৫%'],
    correctIndex: 2,
    exams: ["Khairul's Basic Math পৃ. ২৯৬ (প্রশ্ন ১০৭)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$40 + 30 + \\frac{40 \\times 30}{100} = 70 + 12 = 82\\%$ (উত্তর: গ)',
  },
  {
    id: 'math-pct-34',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 34,
    question:
      '[P2A mr-3] ভুলক্রমে একটি বর্গের প্রতি বাহু $10\\%$ বেশি মাপা হলে ক্ষেত্রফল শতকরা কত বেশি পাওয়া যাবে?',
    options: ['২০%', '২১%', '১০%', '১৮%'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ২৯৭ (প্রশ্ন ১১২)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$10 + 10 + \\frac{10 \\times 10}{100} = 21\\%$ (উত্তর: খ)',
  },

  // ==================== P2A mr-4: মূল্য হ্রাস-বৃদ্ধি ও ব্যবহার/পরিমাণ পরিবর্তন (Q.35–Q.42) ====================
  {
    id: 'math-pct-35',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 35,
    question:
      '[P2A mr-4] চিনির মূল্য $10\\%$ কমে যাওয়ায় চিনির ব্যবহার শতকরা কত ভাগ বাড়ালে চিনি বাবদ খরচ একই থাকবে?',
    options: ['৯%', '১০%', '$11\\frac{1}{9}\\%$', '১২%'],
    correctIndex: 2,
    exams: ['৪১তম বিসিএস প্রিলিমিনারি'],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nব্যবহার বাড়াতে হবে $= \\frac{10}{100 - 10} \\times 100\\% = \\frac{100}{9}\\% = 11\\frac{1}{9}\\%$ (উত্তর: গ)',
  },
  {
    id: 'math-pct-36',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 36,
    question:
      '[P2A mr-4] যদি তেলের মূল্য $25\\%$ বৃদ্ধি পায় তবে তেলের ব্যবহার শতকরা কত কমালে তেল বাবদ ব্যয় বৃদ্ধি পাবে না?',
    options: ['১৬%', '২০%', '২৪%', '২৫%'],
    correctIndex: 1,
    exams: ['৩৬তম বিসিএস প্রিলিমিনারি', "Khairul's Basic Math পৃ. ২৯৯ (প্রশ্ন ১২২ ধাঁচ)"],
    repeatCount: 3,
    importance: 3,
    explanation:
      'সমাধান:\nব্যবহার কমাতে হবে $= \\frac{25}{100 + 25} \\times 100\\% = \\frac{25}{125} \\times 100\\% = 20\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-37',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 37,
    question:
      '[P2A mr-4] কলার দাম $20\\%$ কমে যাওয়ায় $12$ টাকায় পূর্ব অপেক্ষা $2$টি কলা বেশি পাওয়া গেলে বর্তমান একটি কলার দাম কত টাকা?',
    options: ['১ টাকা', '১.২০ টাকা', '১.৫০ টাকা', '২ টাকা'],
    correctIndex: 1,
    exams: ['৩৫তম বিসিএস প্রিলিমিনারি', "Khairul's Basic Math পৃ. ৩০০ (প্রশ্ন ১২৮)"],
    repeatCount: 3,
    importance: 3,
    explanation:
      'সমাধান:\n$12$ টাকার $20\\% = 12 \\times \\frac{20}{100} = 2.4$ টাকা।\n২টি কলার বর্তমান দাম $= 2.4$ টাকা\n$\\therefore$ ১টি কলার বর্তমান দাম $= \\frac{2.4}{2} = 1.20$ টাকা (উত্তর: খ)',
  },
  {
    id: 'math-pct-38',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 38,
    question:
      '[P2A mr-4] চায়ের পাতার দাম $20\\%$ কমে যাওয়ায় এর ব্যবহার শতকরা কী পরিমাণ বাড়ালে চায়ের পাতা বাবদ খরচ একই থাকবে?',
    options: ['২০%', '২৫%', '১৫%', '৩০%'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩০০ (প্রশ্ন ১২৩)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nব্যবহার বৃদ্ধি $= \\frac{20}{100 - 20} \\times 100\\% = \\frac{20}{80} \\times 100\\% = 25\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-39',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 39,
    question:
      '[P2A mr-4] চালের মূল্য $20\\%$ বৃদ্ধি পাওয়ায় $750$ টাকায় পূর্বাপেক্ষা $5$ কেজি চাল কম পাওয়া যায়। পূর্বের চালের মূল্য কেজি প্রতি কত ছিল?',
    options: ['২০ টাকা', '২৫ টাকা', '৩০ টাকা', '৩৫ টাকা'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩০১ (প্রশ্ন ১৩০)"],
    repeatCount: 1,
    importance: 3,
    explanation:
      'সমাধান:\n$750$ টাকার $20\\% = 150$ টাকা = ৫ কেজির বর্তমান দাম $\\Rightarrow$ বর্তমান দাম $= \\frac{150}{5} = 30$ টাকা।\n$120\\% = 30 \\Rightarrow$ পূর্বমূল্য ($100\\%$) $= 30 \\times \\frac{100}{120} = 25$ টাকা (উত্তর: খ)',
  },
  {
    id: 'math-pct-40',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 40,
    question:
      '[P2A mr-4] চিনির মূল্য $20\\%$ কমে যাওয়ায় $90$ টাকায় আগের চেয়ে $1$ কেজি চিনি বেশি পাওয়া যায়। চিনির বর্তমান ও পূর্বমূল্য কেজি প্রতি কত?',
    options: ['বর্তমান ১৮, পূর্ব ২২.৫০', 'বর্তমান ২০, পূর্ব ২৫', 'বর্তমান ১৫, পূর্ব ২০', 'বর্তমান ১৬, পূর্ব ২০'],
    correctIndex: 0,
    exams: ["Khairul's Basic Math পৃ. ৩১৪ (Practice Q.09 সংশোধিত)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$90$ টাকার $20\\% = 18$ টাকা (এটিই ১ কেজির বর্তমান মূল্য)।\n$80\\% = 18 \\Rightarrow 100\\% = 18 \\times \\frac{100}{80} = 22.50$ টাকা (উত্তর: ক)',
  },
  {
    id: 'math-pct-41',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 41,
    question:
      '[P2A mr-4] চা পাতার দাম $20\\%$ কমে যাওয়ায় $4500$ টাকায় পূর্বাপেক্ষা $15$ কেজি চা পাতা বেশি পাওয়া যায়। প্রতি কেজি চা পাতার বর্তমান মূল্য কত?',
    options: ['৫০ টাকা', '৬০ টাকা', '৭০ টাকা', '৭৫ টাকা'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩১৪ (Practice Q.10)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$4500$ টাকার $20\\% = 900$ টাকা\nবর্তমান মূল্য $= \\frac{900}{15} = 60$ টাকা (উত্তর: খ)',
  },
  {
    id: 'math-pct-42',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 42,
    question:
      '[P2A mr-4] কলার দাম $14\\frac{2}{7}\\%$ কমে যাওয়ায় $420$ টাকায় পূর্বাপেক্ষা $10$টি কলা বেশি পাওয়া যায়। বর্তমান প্রতি ডজন কলার দাম কত?',
    options: ['৬০ টাকা', '৭২ টাকা', '৮৪ টাকা', '৪৮ টাকা'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩১১ (প্রশ্ন ১৬৭)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$14\\frac{2}{7}\\% = \\frac{1}{7}$। $420$ টাকার $\\frac{1}{7} = 60$ টাকা।\n$10$টি কলার দাম $60$ টাকা $\\Rightarrow$ ১টির দাম $= 6$ টাকা।\n$\\therefore$ ১ ডজন (১২টি) কলার বর্তমান দাম $= 12 \\times 6 = 72$ টাকা (উত্তর: খ)',
  },

  // ==================== P2A mr-5: পরপর শতকরা হ্রাস-বৃদ্ধির নিট ফল (Q.43–Q.47) ====================
  {
    id: 'math-pct-43',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 43,
    question:
      '[P2A mr-5] একটি পণ্য বিক্রিতে পরপর $20\\%$ ও $25\\%$ ছাড় দেওয়া হলে, একক ছাড়ের পরিমাণ কত?',
    options: ['৪০%', '৪৫%', '৩৫%', '৫০%'],
    correctIndex: 0,
    exams: ["Khairul's Basic Math পৃ. ২৯৯ (প্রশ্ন ১২১)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nমোট ছাড় $= 20 + 25 - \\frac{20 \\times 25}{100} = 45 - 5 = 40\\%$ (উত্তর: ক)',
  },
  {
    id: 'math-pct-44',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 44,
    question:
      '[P2A mr-5] একজন বিক্রেতা তার পণ্যের দাম $20\\%$ বাড়ানোর পর দেখলেন বিক্রি কমে গেছে, তাই পুনরায় দাম $10\\%$ কমিয়ে দিলেন। এতে মোটের ওপর পণ্যের দাম কত $\\%$ কমলো বা বাড়লো?',
    options: ['৮% কমলো', '৮% বাড়লো', '১০% বাড়লো', '৪% কমলো'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩১৮ (MT-2 Q.9)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\n$+20 - 10 + \\frac{(20)(-10)}{100} = 10 - 2 = +8\\%$ (অর্থাৎ $8\\%$ বাড়লো) (উত্তর: খ)',
  },
  {
    id: 'math-pct-45',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 45,
    question:
      '[P2A mr-5] পানির কর $20\\%$ বৃদ্ধি পেলো কিন্তু পানির ব্যবহার $20\\%$ হ্রাস পেলো। এতে পানির ব্যয় শতকরা কত বাড়লো বা কমলো?',
    options: ['অপরিবর্তিত থাকবে', '৪% বৃদ্ধি', '৪% হ্রাস', '৮% হ্রাস'],
    correctIndex: 2,
    exams: ["Khairul's Basic Math পৃ. ২৯৪ (প্রশ্ন ৯৮)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nসমান হারে $+20\\%$ ও $-20\\%$ পরিবর্তন হলে সবসময় কমে $\\frac{r^2}{100}\\% = \\frac{20^2}{100}\\% = 4\\%$ হ্রাস (উত্তর: গ)',
  },
  {
    id: 'math-pct-46',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 46,
    question:
      '[P2A mr-5] একটি সংখ্যার মান $20\\%$ কমিয়ে পুনরায় $20\\%$ বাড়ালে পূর্বের মান থেকে $8$ কম হয়। মূল সংখ্যাটি কত?',
    options: ['১০০', '২০০', '৫০০', '৪০০'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ২৯৭ (প্রশ্ন ১১৫)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$-20\\%$ ও $+20\\%$ পরিবর্তনে নিট হ্রাস $= \\frac{20^2}{100}\\% = 4\\%$\nপ্রশ্নমতে, $4\\% = 8 \\Rightarrow 100\\% = 8 \\times \\frac{100}{4} = 200$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-47',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 47,
    question:
      '[P2A mr-5] একটি পণ্যের ওপর $40\\%$ একক ছাড় এবং পরপর $30\\%$ ও $10\\%$ দুটি ক্রমিক ছাড়—এই দুয়ের মধ্যে $1000$ টাকার পণ্যে পার্থক্য কত?',
    options: ['কোনো পার্থক্য নেই', '৩০ টাকা', '৪০ টাকা', '৫০ টাকা'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩১৫ (Practice Q.16 ধাঁচ)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n৩০% ও ১০% ক্রমিক ছাড় $= 30 + 10 - \\frac{300}{100} = 37\\%$\nপার্থক্য $= 40\\% - 37\\% = 3\\%$\n১০০০ টাকার $3\\% = 1000 \\times \\frac{3}{100} = 30$ টাকা (উত্তর: খ)',
  },

  // ==================== P2A ভেনচিত্র: দুই বিষয়ের পাস-ফেলের শতকরা (Q.48–Q.50) ====================
  {
    id: 'math-pct-48',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 48,
    question:
      '[P2A ভেনচিত্র] কোনো বিদ্যালয়ে একটি পরীক্ষায় $70\\%$ শিক্ষার্থী গণিতে এবং $80\\%$ শিক্ষার্থী বাংলায় পাস করেছে। কিন্তু $10\\%$ শিক্ষার্থী উভয় বিষয়ে ফেল করেছে। যদি উভয় বিষয়ে $360$ জন পাস করে, তবে মোট পরীক্ষার্থী কত?',
    options: ['৩০০', '৬০০', '৮০০', '৯০০'],
    correctIndex: 1,
    exams: ['৩২তম বিশেষ বিসিএস লিখিত', "Khairul's Basic Math পৃ. ৩১৭ ও ৩২১"],
    repeatCount: 3,
    importance: 3,
    explanation:
      'সমাধান:\nগণিতে ফেল $= 30\\%$, বাংলায় ফেল $= 20\\%$\nমোট ফেল $= 30\\% + 20\\% - 10\\% = 40\\%$\n$\\therefore$ উভয় বিষয়ে পাস $= 100\\% - 40\\% = 60\\%$\nপ্রশ্নমতে, $60\\% = 360 \\Rightarrow 100\\% = \\frac{360 \\times 100}{60} = 600$ জন (উত্তর: খ)',
  },
  {
    id: 'math-pct-49',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 49,
    question:
      '[P2A ভেনচিত্র] একটি পরীক্ষায় $80\\%$ শিক্ষার্থী ইংরেজিতে, $85\\%$ গণিতে এবং $75\\%$ উভয় বিষয়ে পাস করে। যদি $40$ জন উভয় বিষয়ে ফেল করে তবে মোট পরীক্ষার্থী কত?',
    options: ['২০০', '৮০০', '৬০০', '৪০০'],
    correctIndex: 3,
    exams: ["Khairul's Basic Math পৃ. ৩১৮ (MT-3 Q.4)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nযে কোনো এক বা উভয় বিষয়ে পাস $= 80\\% + 85\\% - 75\\% = 90\\%$\nউভয় বিষয়ে ফেল $= 100\\% - 90\\% = 10\\%$\nপ্রশ্নমতে, $10\\% = 40 \\Rightarrow 100\\% = 400$ জন (উত্তর: ঘ)',
  },
  {
    id: 'math-pct-50',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 50,
    question:
      '[P2A ভেনচিত্র] একটি পরীক্ষায় $34\\%$ শিক্ষার্থী গণিতে এবং $42\\%$ ইংরেজিতে ফেল করেছে। যদি $20\\%$ উভয় বিষয়ে ফেল করে থাকে, তবে শতকরা কতজন উভয় বিষয়ে পাস করেছে?',
    options: ['৪৪%', '৫০%', '৫৪%', '৫৬%'],
    correctIndex: 0,
    exams: ['Pubali Bank 2014', "Khairul's Basic Math পৃ. ৩১৮ (MT-3 Q.9)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nমোট ফেল $= 34\\% + 42\\% - 20\\% = 56\\%$\n$\\therefore$ উভয় বিষয়ে পাস $= 100\\% - 56\\% = 44\\%$ (উত্তর: ক)',
  },

  // ==================== অতিরিক্ত বিসিএস ও সমমানের প্রশ্ন: P2A mr-1 (Q.51–Q.62) ====================
  {
    id: 'math-pct-51',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 51,
    question:
      '[P2A mr-1] যদি $15$টি পোশাকের মধ্যে শতকরা $40$ ভাগ পোশাক শার্ট হয়, তবে $15$টি পোশাকের মধ্যে কতটি শার্ট নয়?',
    options: ['৯টি', '১২টি', '৮টি', '৬টি'],
    correctIndex: 0,
    exams: ['২৫তম বিসিএস প্রিলিমিনারি', "Khairul's Basic Math পৃ. ২৮৭ (প্রশ্ন ৬৪)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nশার্ট নয় $= 100\\% - 40\\% = 60\\%$\n$\\therefore$ শার্ট নয় এমন পোশাক $= 15 \\times \\frac{60}{100} = 9$টি (উত্তর: ক)',
  },
  {
    id: 'math-pct-52',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 52,
    question:
      '[P2A mr-1] একটি পরীক্ষায় $1200$ বালক পরীক্ষার্থী ছিল। যদি $50\\%$ বালক ও $40\\%$ বালিকা পরীক্ষায় পাস করে এবং মোট $46\\%$ পরীক্ষার্থী পাস করে, তবে বালিকা পরীক্ষার্থীর সংখ্যা কত?',
    options: ['৬০০ জন', '৮০০ জন', '৯০০ জন', '১,০০০ জন'],
    correctIndex: 1,
    exams: ['২২তম বিসিএস লিখিত', "Khairul's Basic Math পৃ. ৩২১ (লিখিত Q.4)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nধরি বালিকা $= x$ জন।\n$1200 \\times \\frac{50}{100} + x \\times \\frac{40}{100} = (1200 + x) \\times \\frac{46}{100}$\n$\\Rightarrow 60000 + 40x = 55200 + 46x$\n$\\Rightarrow 6x = 4800 \\therefore x = 800$ জন (উত্তর: খ)',
  },
  {
    id: 'math-pct-53',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 53,
    question:
      '[P2A mr-1] কোনো শহরের লোকসংখ্যা $10$ লক্ষ। যদি পুরুষের সংখ্যা $10\\%$ বৃদ্ধি পায় এবং স্ত্রীলোকের সংখ্যা $6\\%$ কমে যায়, তবে শহরের লোকসংখ্যার কোনো পরিবর্তন হয় না। ঐ শহরে পুরুষ ও স্ত্রীলোকের সংখ্যা যথাক্রমে কত?',
    options: [
      '৩,৭৫,০০০ ও ৬,২৫,০০০',
      '৪,০০,০০০ ও ৬,০০,০০০',
      '৩,৫০,০০০ ও ৬,৫০,০০০',
      '৪,২৫,০০০ ও ৫,৭৫,০০০',
    ],
    correctIndex: 0,
    exams: ['৩২তম বিশেষ বিসিএস লিখিত', "Khairul's Basic Math পৃ. ৩২০ (লিখিত Q.3)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nবৃদ্ধিপ্রাপ্ত পুরুষ $=$ হ্রাসপ্রাপ্ত স্ত্রীলোক (যেহেতু মোট জনসংখ্যা অপরিবর্তিত)।\nপুরুষ $x$ হলে $x \\times 10\\% = (10,00,000 - x) \\times 6\\%$\n$\\Rightarrow 16x = 60,00,000 \\therefore x = 3,75,000$ জন (পুরুষ) এবং স্ত্রীলোক $= 6,25,000$ জন (উত্তর: ক)',
  },
  {
    id: 'math-pct-54',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 54,
    question:
      '[P2A mr-1] কোনো সংখ্যার $60\\%$ থেকে $60$ বিয়োগ করলে বিয়োগফল $60$ হয়। সংখ্যাটি কত?',
    options: ['১০০', '১৫০', '২০০', '২৫০'],
    correctIndex: 2,
    exams: ['ডেসকো (অফিস সহকারী) ২০১৯', "Khairul's Basic Math পৃ. ২৭৯ (প্রশ্ন ১৪)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$60$ বিয়োগ না করলে মান হতো $60 + 60 = 120$।\nঅর্থাৎ সংখ্যাটির $60\\% = 120 \\Rightarrow 100\\% = 120 \\times \\frac{100}{60} = 200$ (উত্তর: গ)',
  },
  {
    id: 'math-pct-55',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 55,
    question:
      '[P2A mr-1] কোন সংখ্যা ঐ সংখ্যার $25\\%$ অপেক্ষা $60$ বেশি?',
    options: ['৭২', '৮০', '১০০', '১২০'],
    correctIndex: 1,
    exams: ['BADC (Store Keeper) 2017', "Khairul's Basic Math পৃ. ২৮১ (প্রশ্ন ২৯)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nসংখ্যাটি $100\\%$, পার্থক্য $= 100\\% - 25\\% = 75\\%$\nপ্রশ্নমতে, $75\\% = 60 \\Rightarrow 100\\% = 60 \\times \\frac{100}{75} = 80$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-56',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 56,
    question:
      '[P2A mr-1] মাইশা প্রতি মিটার $20$ টাকা দরে $15$ মিটার লাল ফিতা ক্রয় করলো। ভ্যাটের হার $4$ টাকা (৪%) হলে সে দোকানিকে $500$ টাকার একটি নোট দিল। দোকানি তাকে কত টাকা ফেরত দেবেন?',
    options: ['১৯০ টাকা', '১৮৮ টাকা', '২১০ টাকা', '২১২ টাকা'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ২৮৬ (প্রশ্ন ৬০)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nফিতার দাম $= 15 \\times 20 = 300$ টাকা\nভ্যাট $4\\% = 300 \\times \\frac{4}{100} = 12$ টাকা\nমোট বিল $= 300 + 12 = 312$ টাকা\n$\\therefore$ ফেরত পাবেন $= 500 - 312 = 188$ টাকা (উত্তর: খ)',
  },
  {
    id: 'math-pct-57',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 57,
    question:
      '[P2A mr-1] একটি প্রতিযোগিতামূলক পরীক্ষায় $60\\%$ পরীক্ষার্থী পাস করেছে। যারা পাস করেনি তাদের $15$ জন বিদেশে চলে গেল এবং $45$ জন ব্যবসা শুরু করলো। কতজন পরীক্ষার্থী পরীক্ষায় অংশগ্রহণ করেছে?',
    options: ['২০০ জন', '২৫০ জন', '১০০ জন', '১৫০ জন'],
    correctIndex: 3,
    exams: ['প্রাথমিক সহঃ শিক্ষা নিয়োগ ২০১৪', "Khairul's Basic Math পৃ. ২৮৮ (প্রশ্ন ৭০)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nফেল করেছে $= 100\\% - 60\\% = 40\\%$\nফেল করা শিক্ষার্থীর মোট সংখ্যা $= 15 + 45 = 60$ জন\n$40\\% = 60 \\Rightarrow 100\\% = 60 \\times \\frac{100}{40} = 150$ জন (উত্তর: ঘ)',
  },
  {
    id: 'math-pct-58',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 58,
    question:
      '[P2A mr-1] কোনো সংখ্যার $30\\%$-এর $15\\%$ যদি $18$ হয়, তবে সংখ্যাটি কত?',
    options: ['২০০', '১৫০', '২৫০', '৪০০'],
    correctIndex: 3,
    exams: ['Pubali Bank 2011', "Khairul's Basic Math পৃ. ২৮৯ (প্রশ্ন ৮০)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nধরি সংখ্যাটি $x$\n$x \\times \\frac{30}{100} \\times \\frac{15}{100} = 18$\n$\\therefore x = 18 \\times \\frac{100}{30} \\times \\frac{100}{15} = 400$ (উত্তর: ঘ)',
  },
  {
    id: 'math-pct-59',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 59,
    question:
      '[P2A mr-1] রিয়াজ তাঁর আয়ের $20\\%$ ট্যাক্স দেন এবং অবশিষ্ট টাকার $20\\%$ বাড়ি ভাড়া দেন। তিনি তাঁর আয়ের শতকরা কত অংশ বাড়ি ভাড়া দেন?',
    options: ['১৫%', '১৬%', '১৮%', '১০%'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ২৯১ (প্রশ্ন ৮৪)"],
    repeatCount: 1,
    importance: 3,
    explanation:
      'সমাধান:\nআয় ১০০ টাকা হলে ট্যাক্স $20$ টাকা $\\Rightarrow$ অবশিষ্ট $= 80$ টাকা।\nবাড়ি ভাড়া $= 80$ এর $20\\% = 80 \\times \\frac{20}{100} = 16\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-60',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 60,
    question:
      '[P2A mr-1] একটি শ্রেণির $20$ জন ছাত্রী এবং $30$ জন ছাত্র একটি বনভোজনের আয়োজন করলো। $30\\%$ ছাত্রী এবং $40\\%$ ছাত্র বনভোজনে অংশগ্রহণ করলে শতকরা কতজন ছাত্র-ছাত্রী বনভোজনে অংশগ্রহণ করলো?',
    options: ['৩৬%', '৩৮%', '৪০%', '৪২%'],
    correctIndex: 0,
    exams: ['অগ্রণী ব্যাংক অফিসার ২০০৮', "Khairul's Basic Math পৃ. ৩০৭ (প্রশ্ন ১৫৫)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nঅংশগ্রহণকারী ছাত্রী $= 20 \\times 30\\% = 6$ জন\nঅংশগ্রহণকারী ছাত্র $= 30 \\times 40\\% = 12$ জন\nমোট $20 + 30 = 50$ জনে অংশগ্রহণ $= 6 + 12 = 18$ জন\n$\\therefore$ শতকরা হার $= \\frac{18}{50} \\times 100\\% = 36\\%$ (উত্তর: ক)',
  },
  {
    id: 'math-pct-61',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 61,
    question:
      '[P2A mr-1] ক্রেতাকে একটি নির্দিষ্ট দ্রব্যের মূল্য ছাড়াও $4\\%$ যুক্ত কর (VAT) দিতে হয়। দ্রব্যটির জন্য ক্রেতাকে মোট $1300$ টাকা দিতে হলে দ্রব্যটির প্রকৃত মূল্য কত?',
    options: ['১,১৫০ টাকা', '১,২৫০ টাকা', '১,২০০ টাকা', '১,৩৫০ টাকা'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩১৪ (Practice Q.05)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nভ্যাটসহ মূল্য $= 100\\% + 4\\% = 104\\%$\n$104\\% = 1300 \\Rightarrow 100\\% = \\frac{1300 \\times 100}{104} = 1250$ টাকা (উত্তর: খ)',
  },
  {
    id: 'math-pct-62',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 62,
    question:
      '[P2A mr-1] একটি ছাত্রকে পাস করার জন্য $33\\%$ নম্বর পেতে হয়। একজন ছাত্র $125$ নম্বর পেয়েও $40$ নম্বরের জন্য ফেল করলো। পরীক্ষায় সর্বোচ্চ নম্বর কত?',
    options: ['৩০০', '১,০০০', '৮০০', '৫০০'],
    correctIndex: 3,
    exams: ["Khairul's Basic Math পৃ. ৩১৫ (Practice Q.14)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nপাস নম্বর $= 125 + 40 = 165$\nপ্রশ্নমতে, $33\\% = 165 \\Rightarrow 100\\% = \\frac{165 \\times 100}{33} = 500$ (উত্তর: ঘ)',
  },

  // ==================== অতিরিক্ত বিসিএস ও সমমানের প্রশ্ন: P2A mr-2 (Q.63–Q.69) ====================
  {
    id: 'math-pct-63',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 63,
    question:
      '[P2A mr-2] $13\\frac{3}{8}\\%$ এর মান সাধারণ ভগ্নাংশে কত?',
    options: ['$\\frac{107}{800}$', '$\\frac{103}{800}$', '$\\frac{107}{400}$', '$\\frac{27}{200}$'],
    correctIndex: 0,
    exams: ['৩০তম বিসিএস প্রিলিমিনারি', "Khairul's Basic Math পৃ. ২৭৫"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\n$13\\frac{3}{8}\\% = \\frac{13 \\times 8 + 3}{8}\\% = \\frac{107}{8} \\times \\frac{1}{100} = \\frac{107}{800}$ (উত্তর: ক)',
  },
  {
    id: 'math-pct-64',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 64,
    question:
      '[P2A mr-2] $10$-এর $30\\%$ কোন সংখ্যার $10\\%$?',
    options: ['১০', '২০', '৩০', '৪০'],
    correctIndex: 2,
    exams: ['২৮তম বিসিএস প্রিলিমিনারি', "Khairul's Basic Math পৃ. ২৮১ (প্রশ্ন ৩১)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\n$10$ এর $30\\% = 10 \\times \\frac{30}{100} = 3$\nএখন $3$ হলো ঐ সংখ্যার $10\\%$। অতএব মূল সংখ্যা ($100\\%$) $= 3 \\times \\frac{100}{10} = 30$ (উত্তর: গ)',
  },
  {
    id: 'math-pct-65',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 65,
    question:
      '[P2A mr-2] $60$ জন ছাত্রের মধ্যে $42$ জন ফেল করলে পাশের হার কত?',
    options: ['১০%', '১২%', '১৪%', '৩০%'],
    correctIndex: 3,
    exams: ['২৪তম বিসিএস (বাতিলকৃত)', "Khairul's Basic Math পৃ. ২৮৫ (প্রশ্ন ৫৩)"],
    repeatCount: 1,
    importance: 3,
    explanation:
      'সমাধান:\nপাশ করেছে $= 60 - 42 = 18$ জন\nপাশের হার $= \\frac{18}{60} \\times 100\\% = 30\\%$ (উত্তর: ঘ)',
  },
  {
    id: 'math-pct-66',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 66,
    question:
      '[P2A mr-2] রানার আয় ও ব্যয়ের অনুপাত $20 : 15$ হলে তাঁর মাসিক সঞ্চয় মাসিক আয়ের শতকরা কত ভাগ?',
    options: ['২৫%', '৩০%', '৪০%', '৮০%'],
    correctIndex: 0,
    exams: ['ডেসকো (সহকারী অফিসার) ২০১৯', "Khairul's Basic Math পৃ. ২৭৭ (প্রশ্ন ৯)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nআয় $= 20$, ব্যয় $= 15 \\Rightarrow$ সঞ্চয় $= 20 - 15 = 5$\nসঞ্চয় আয়ের কত% $= \\frac{5}{20} \\times 100\\% = 25\\%$ (উত্তর: ক)',
  },
  {
    id: 'math-pct-67',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 67,
    question:
      '[P2A mr-2] $\\frac{1}{2}$ এর শতকরা কত $\\frac{3}{4}$ হবে?',
    options: ['১২০%', '১২৫%', '১৪০%', '১৫০%'],
    correctIndex: 3,
    exams: ['RAKUB (Cashier) 2017', "Khairul's Basic Math পৃ. ২৮০ (প্রশ্ন ২৬)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$\\frac{3/4}{1/2} \\times 100\\% = \\frac{3}{4} \\times \\frac{2}{1} \\times 100\\% = 150\\%$ (উত্তর: ঘ)',
  },
  {
    id: 'math-pct-68',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 68,
    question:
      '[P2A mr-2] $140$-এর $30\\%$, $840$-এর কত শতাংশ?',
    options: ['৫%', '১৫%', '২৪%', '৬০%'],
    correctIndex: 0,
    exams: ["Khairul's Basic Math পৃ. ২৮১ (প্রশ্ন ৩২)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$140$ এর $30\\% = 140 \\times \\frac{30}{100} = 42$\n$42$, $840$-এর কত% $= \\frac{42}{840} \\times 100\\% = 5\\%$ (উত্তর: ক)',
  },
  {
    id: 'math-pct-69',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 69,
    question:
      '[P2A mr-2] দুইটি সংখ্যা তৃতীয় একটি সংখ্যা থেকে যথাক্রমে $40\\%$ ও $25\\%$ কম। প্রথম সংখ্যাটি দ্বিতীয় সংখ্যাটির তুলনায় শতকরা কত ছোট?',
    options: ['১৫%', '১৮%', '২০%', '২৫%'],
    correctIndex: 2,
    exams: ['পানি উন্নয়ন বোর্ড ২০১৮', "Khairul's Basic Math পৃ. ২৯২ (প্রশ্ন ৮৯)"],
    repeatCount: 1,
    importance: 3,
    explanation:
      'সমাধান:\nতৃতীয় সংখ্যা $= 100$ ধরলে ১ম সংখ্যা $= 60$, ২য় সংখ্যা $= 75$\n১ম সংখ্যা ২য় সংখ্যা থেকে ছোট $= 75 - 60 = 15$\nশতকরা ছোট $= \\frac{15}{75} \\times 100\\% = 20\\%$ (উত্তর: গ)',
  },

  // ==================== অতিরিক্ত সমমানের প্রশ্ন: P2A mr-3 & mr-4 (Q.70–Q.73) ====================
  {
    id: 'math-pct-70',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 70,
    question:
      '[P2A mr-3] একটি বর্গক্ষেত্রের দৈর্ঘ্য ও প্রস্থ যথাক্রমে $30\\%$ ও $20\\%$ বাড়ানো হলো। নতুন তৈরি আয়তক্ষেত্রটির ক্ষেত্রফল মূল বর্গক্ষেত্রের ক্ষেত্রফল থেকে শতকরা কত বেশি?',
    options: ['৭২%', '৬০%', '৫৬%', '৪৪%'],
    correctIndex: 2,
    exams: ['BADC (Computer Operator) 2018', "Khairul's Basic Math পৃ. ২৯৫ (প্রশ্ন ১০৬)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\nক্ষেত্রফল বৃদ্ধি $= 30 + 20 + \\frac{30 \\times 20}{100} = 50 + 6 = 56\\%$ (উত্তর: গ)',
  },
  {
    id: 'math-pct-71',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 71,
    question:
      '[P2A mr-4] চিনির মূল্য $25\\%$ বৃদ্ধি পাওয়ায় একটি পরিবার চিনি বাবদ খরচ এমনভাবে হ্রাস করলো যাতে চিনি বাবদ তাদের খরচ মোটের ওপর মাত্র $10\\%$ বৃদ্ধি পায়। ঐ পরিবার শতকরা কতটুকু কম চিনি ব্যবহার করছে?',
    options: ['১০%', '১২%', '১৫%', '৮%'],
    correctIndex: 1,
    exams: ["Khairul's Basic Math পৃ. ৩০০ (প্রশ্ন ১২৪ সংশোধিত)"],
    repeatCount: 1,
    importance: 3,
    explanation:
      'সমাধান:\nআগের দাম $= 100$, বর্তমান দাম $= 125$। নতুন ব্যয় $= 110$।\nচিনি কমাতে হবে $= 125 - 110 = 15$ টাকার।\nশতকরা ব্যবহার হ্রাস $= \\frac{15}{125} \\times 100\\% = 12\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-72',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 72,
    question:
      '[P2A mr-4] কাপড়ের দাম $15\\%$ কমে যাওয়ায় একজন লোক $1360$ টাকায় পূর্বাপেক্ষা $3$ গজ কাপড় বেশি কিনতে পারেন। প্রতি গজ কাপড়ের পূর্ব দাম ও বর্তমান দাম কত?',
    options: ['৪০ ও ২০ টাকা', '৫০ ও ৩০ টাকা', '৮০ ও ৬৮ টাকা', '৭৫ ও ৬৪ টাকা'],
    correctIndex: 2,
    exams: ["Khairul's Basic Math পৃ. ৩০১ (প্রশ্ন ১৩১)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$1360$ টাকার $15\\% = 204$ টাকা = ৩ গজের বর্তমান দাম $\\Rightarrow$ বর্তমান দাম $= \\frac{204}{3} = 68$ টাকা।\n$85\\% = 68 \\Rightarrow$ পূর্বদাম ($100\\%$) $= 68 \\times \\frac{100}{85} = 80$ টাকা (উত্তর: গ)',
  },
  {
    id: 'math-pct-73',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 73,
    question:
      '[P2A mr-4] আপেলের দাম $20\\%$ হ্রাস পেলে এক ব্যক্তি $4000$ টাকায় $16$ কেজি বেশি আপেল কেনেন। হ্রাস পাবার পর প্রতি কেজি আপেলের দাম কত?',
    options: ['৬৪ টাকা', '৬০ টাকা', '৫০ টাকা', '৪০ টাকা'],
    correctIndex: 2,
    exams: ["Khairul's Basic Math পৃ. ৩১৪ (Practice Q.11)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$4000$ টাকার $20\\% = 800$ টাকা\n১৬ কেজির বর্তমান দাম $= 800$ টাকা $\\Rightarrow$ প্রতি কেজির বর্তমান দাম $= \\frac{800}{16} = 50$ টাকা (উত্তর: গ)',
  },

  // ==================== অতিরিক্ত ছবির প্রশ্ন: P2A mr-5 (Q.74–Q.76) ====================
  {
    id: 'math-pct-74',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 74,
    question:
      '[P2A mr-5] এক ব্যবসায়ী একটি পণ্যের মূল্য $25\\%$ বাড়ালো, অতঃপর বর্ধিত মূল্য থেকে $25\\%$ কমালো। সর্বশেষ মূল্য সর্বপ্রথম মূল্যের তুলনায় কত বাড়লো বা কমলো?',
    options: ['৬.২৫% বাড়লো', '৬.২৫% কমলো', 'অপরিবর্তিত', '১২.৫% কমলো'],
    correctIndex: 1,
    exams: ['২৭তম বিসিএস প্রিলিমিনারি', "Khairul's Basic Math পৃ. ২৯৩ (প্রশ্ন ৯২)"],
    repeatCount: 3,
    importance: 3,
    explanation:
      'সমাধান:\nসমান হারে $25\\%$ বাড়া ও কমায় নিট হ্রাস $= \\frac{25^2}{100}\\% = \\frac{625}{100}\\% = 6.25\\%$ কমলো (উত্তর: খ)',
  },
  {
    id: 'math-pct-75',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 75,
    question:
      '[P2A mr-5] একটি সংখ্যাকে $10\\%$ হ্রাস করার পর পুনরায় $10\\%$ বৃদ্ধি করা হলে যে সংখ্যা পাওয়া যায় তা প্রথম সংখ্যাটি থেকে $10$ ছোট। প্রকৃত সংখ্যাটি কত?',
    options: ['১,০০০', '১,০৫০', '১,৫০০', '২,০০০'],
    correctIndex: 0,
    exams: ['Pubali Bank 2014', "Khairul's Basic Math পৃ. ২৯৭ (প্রশ্ন ১১৬)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\n$-10\\%$ ও $+10\\%$ পরিবর্তনে নিট হ্রাস $= \\frac{10^2}{100}\\% = 1\\%$\nপ্রশ্নমতে, $1\\% = 10 \\Rightarrow$ প্রকৃত সংখ্যা ($100\\%$) $= 1000$ (উত্তর: ক)',
  },
  {
    id: 'math-pct-76',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 76,
    question:
      '[P2A mr-5] $25\\%$ দাম কমার পর $20\\%$ দাম বাড়ালে মোটের উপর শতকরা পরিবর্তন কত হবে?',
    options: ['২০% কমবে', '১০% কমবে', '৩০% কমবে', '৫% কমবে'],
    correctIndex: 1,
    exams: ['UC Bank MTO 2011', "Khairul's Basic Math পৃ. ২৯৪ (প্রশ্ন ১০০)"],
    repeatCount: 1,
    importance: 2,
    explanation:
      'সমাধান:\n$-25 + 20 + \\frac{(-25)(+20)}{100} = -5 - 5 = -10\\%$ অর্থাৎ $10\\%$ কমবে (উত্তর: খ)',
  },

  // ==================== অতিরিক্ত ছবির প্রশ্ন: P2A ভেনচিত্র (Q.77–Q.78) ====================
  {
    id: 'math-pct-77',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 77,
    question:
      '[P2A ভেনচিত্র] একটি পরীক্ষায় $24\\%$ ছাত্রছাত্রী বিজ্ঞানে এবং $43\\%$ ছাত্রছাত্রী গণিতে অকৃতকার্য হয়। যদি $15\\%$ উভয় বিষয়ে অকৃতকার্য হয়ে থাকে, তবে শতকরা কতজন উভয় বিষয়ে পাস করেছে?',
    options: ['৫২%', '৬৭%', '৩৩%', '৪৮%'],
    correctIndex: 3,
    exams: ['তিতাস গ্যাস ২০১৮', "Khairul's Basic Math পৃ. ৩০৯ (প্রশ্ন ১৬১)"],
    repeatCount: 2,
    importance: 2,
    explanation:
      'সমাধান:\nমোট অকৃতকার্য $= 24\\% + 43\\% - 15\\% = 52\\%$\n$\\therefore$ উভয় বিষয়ে পাস $= 100\\% - 52\\% = 48\\%$ (উত্তর: ঘ)',
  },
  {
    id: 'math-pct-78',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 78,
    question:
      '[P2A ভেনচিত্র] কোনো পরীক্ষায় $80\\%$ গণিতে ও $70\\%$ বাংলায় পাস করলো। উভয় বিষয়ে পাস করলো $60\\%$। উভয় বিষয়ে শতকরা কতজন ফেল করলো?',
    options: ['৫%', '১০%', '১৫%', '২০%'],
    correctIndex: 1,
    exams: ['BADC (AC) 2017', "Khairul's Basic Math পৃ. ৩০৯ (প্রশ্ন ১৬৩)"],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nকমপক্ষে এক বিষয়ে পাস $= 80\\% + 70\\% - 60\\% = 90\\%$\n$\\therefore$ উভয় বিষয়ে ফেল $= 100\\% - 90\\% = 10\\%$ (উত্তর: খ)',
  },

  // ==================== অতিরিক্ত বিসিএস প্রশ্ন: ৪৫তম, ৪১তম ও ৩৫তম বিসিএস (Q.79–Q.81) ====================
  {
    id: 'math-pct-79',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 79,
    question:
      '[P2A mr-5] জাহিদ সাহেবের বেতন $10\\%$ কমানোর পর হ্রাসকৃত বেতন $10\\%$ বাড়ানো হলে তার কতটুকু ক্ষতি হলো?',
    options: ['০%', '১%', '৫%', '১০%'],
    correctIndex: 1,
    exams: ['৪৫তম বিসিএস প্রিলিমিনারি'],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nসমান হারে $10\\%$ কমানো ও বাড়ানোয় নিট ক্ষতি $= \\frac{10^2}{100}\\% = \\frac{100}{100}\\% = 1\\%$ (উত্তর: খ)',
  },
  {
    id: 'math-pct-80',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 80,
    question:
      '[P2A mr-5] একজন ব্যক্তির বেতন $5\\%$ কমেছে। কিন্তু এক বছর পর তা আবার $5\\%$ বেড়েছে। মোটের উপর তার বেতন শতকরা কত বৃদ্ধি বা হ্রাস পেয়েছে?',
    options: ['০.৫% বেড়েছে', '০.২৫% বেড়েছে', '০.২৫% কমেছে', '০.৫% কমেছে'],
    correctIndex: 2,
    exams: ['৪১তম বিসিএস প্রিলিমিনারি (মানসিক দক্ষতা)'],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nসমান হারে $5\\%$ কমা ও বাড়ায় নিট হ্রাস $= \\frac{5^2}{100}\\% = \\frac{25}{100}\\% = 0.25\\%$ কমেছে (উত্তর: গ)',
  },
  {
    id: 'math-pct-81',
    topic: 'math-percentage-p2a',
    language: 'bangla',
    number: 81,
    question:
      '[P2A ভেনচিত্র] $50$ জন লোকের মধ্যে $35$ জন ইংরেজি, $25$ জন ইংরেজি ও বাংলা উভয় ভাষায় এবং প্রত্যেকেই দুইটি ভাষার অন্তত একটি ভাষায় কথা বলতে পারেন। বাংলায় কতজন কথা বলতে পারেন?',
    options: ['১০', '১৫', '৪০', '৩০'],
    correctIndex: 2,
    exams: ['৩৫তম বিসিএস প্রিলিমিনারি'],
    repeatCount: 2,
    importance: 3,
    explanation:
      'সমাধান:\nভেনচিত্রের সূত্র: $n(E \\cup B) = n(E) + n(B) - n(E \\cap B)$\n$\\Rightarrow 50 = 35 + n(B) - 25$\n$\\Rightarrow 50 = 10 + n(B) \\Rightarrow n(B) = 40$ জন (উত্তর: গ)',
  },
];
