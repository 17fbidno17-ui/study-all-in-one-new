import type { MathBookChapterSection } from './mathLecture';

export const MATH_LOGARITHM_P2A_LECTURE: MathBookChapterSection[] = [
  {
    id: 'log-p2a-tools',
    label: 'ভিত্তি ও মূল সূত্র (mr-26, mr-27)',
    sourceBook: "P2A mr-26 & mr-27 · Khairul's Basic Math ও Preceptors' Digest",
    blocks: [
      {
        type: 'bannerHeader',
        title: 'লগারিদম (Logarithm) · P2A নির্বাচিত অংশ',
        bookMeta:
          'P2A সাজেশন (mr-26: ভিত্তি/অজ্ঞাত রাশি, mr-27: মান ও সূত্র প্রয়োগ) অনুযায়ী সূত্র ও বিসিএস সমাধান',
      },
      {
        type: 'workingTools',
        title: 'P2A টপিক অনুযায়ী প্রয়োজনীয় সূত্র ও শর্টকাট:',
        items: [
          '[P2A mr-26] **লগ ↔ সূচক রূপান্তর**: $\\log_x a = b \\iff x^b = a$ ($x > 0, x \\neq 1, a > 0$)। তাই $x = a^{1/b}$।',
          '[P2A mr-26] **দশমিক / ঋণাত্মক ঘাত**: $\\log_{10} x = -n \\Rightarrow x = 10^{-n}$ (যেমন $-3 \\Rightarrow 0.001$)।',
          '[P2A mr-27] **মৌলিক মান ও শর্ত**: $\\log_a 1 = 0$ এবং $\\log_a a = 1$ (শর্ত: $a > 0, a \\neq 1$)।',
          '[P2A mr-27] **গুণ, ভাগ ও ঘাতের সূত্র**: $\\log(mn) = \\log m + \\log n$, $\\log\\left(\\frac{m}{n}\\right) = \\log m - \\log n$, এবং $\\log(m^p) = p\\log m$।',
          '[P2A mr-27] **সূচক-লগ বাতিল**: $a^{\\log_a M} = M$ এবং $\\log_a(a^n) = n$।',
          '[P2A লগ · ধারা ও ভিত্তি পরিবর্তন] $\\log_a b \\times \\log_b c = \\log_a c$ এবং $\\log_a b = \\frac{1}{\\log_b a}$।',
        ],
      },
      {
        type: 'twoColTable',
        title: 'P2A কনসেপ্ট চেনার উপায় ও কৌশল',
        headers: ['P2A কনসেপ্ট (চেনার উপায়)', 'সরাসরি কৌশল'],
        rows: [
          [
            'mr-26: $\\log_x a = b$ (ভিত্তি বা আর্গুমেন্ট অজানা)',
            'সূচকে রূপান্তর করুন: $x^b = a$। ঋণাত্মক ঘাত হলে ভগ্নাংশ উল্টান।',
          ],
          [
            'mr-27: একাধিক $\\log$ এর যোগ-বিয়োগ',
            'সহগ পাওয়ারে তুলুন, যোগ হলে গুণ ও বিয়োগ হলে ভাগ করে একক $\\log$ বানান।',
          ],
          [
            'লগ ধারা: $\\log 2 + \\log 4 + \\log 8 + \\dots$',
            'ঘাত বাড়ছে ($2^1, 2^2, 2^3, \\dots$); $n$-তম পদ $= \\log(2^n)$।',
          ],
        ],
      },
    ],
  },
  {
    id: 'log-p2a-bcs-examples',
    label: 'বিসিএস উদাহরণ (mr-26 & mr-27)',
    sourceBook: '৫০তম–৩৫তম বিসিএস প্রিলিমিনারি',
    blocks: [
      {
        type: 'sectionBanner',
        title: 'P2A mr-26 ও mr-27 থেকে বিসিএস সমাধান',
        subtitle: '৫০তম–৩৫তম বিসিএস প্রিলিমিনারির নির্বাচিত প্রশ্ন ও ধাপে ধাপে সমাধান',
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ১: যদি $\\log_x 324 = 4$ হয়, তবে $x$-এর মান কত?',
        source: '৫০তম বিসিএস · mr-26',
        lines: [
          'সূচকে রূপান্তর: $x^4 = 324$।',
          '$324 = 81 \\times 4 = 3^4 \\times (\\sqrt{2})^4 = (3\\sqrt{2})^4$।',
          'অতএব $x = 3\\sqrt{2}$ (ভিত্তি ধনাত্মক)।',
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ২: $\\log_x 4 = 2$ হলে $x = \\text{কত?}$',
        source: '৪৯তম বিসিএস · mr-26',
        lines: [
          'সূচকে রূপান্তর: $x^2 = 4$।',
          'লগারিদমের ভিত্তি সর্বদা ধনাত্মক ($x > 0$) হওয়ায় $x = 2$।',
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ৩: যদি $\\log_{10} x = -3$ হয়, তবে $x$-এর মান কত?',
        source: '৪৮তম বিসিএস · mr-26',
        lines: ['$x = 10^{-3} = \\frac{1}{1000} = 0.001$।'],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ৪: $\\log_{\\sqrt{8}} x = 3\\frac{1}{3}$ হলে, $x$-এর মান কত?',
        source: '৪৭তম বিসিএস · mr-26',
        lines: [
          '$x = (\\sqrt{8})^{10/3} = (8^{1/2})^{10/3} = 8^{5/3} = (2^3)^{5/3} = 2^5 = 32$।',
        ],
      },
      {
        type: 'workedBox',
        title:
          'উদাহরণ ৫: যদি $\\log\\left(\\frac{a}{b}\\right) + \\log\\left(\\frac{b}{a}\\right) = \\log(a+b)$ হয়, তবে—',
        source: '৪৫তম বিসিএস · mr-27',
        lines: [
          'বামপাশ $= \\log\\left(\\frac{a}{b} \\times \\frac{b}{a}\\right) = \\log 1$।',
          'উভয় পাশ তুলনা করে: $a + b = 1$।',
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ৬: $2\\log_{10} 5 + \\log_{10} 36 - \\log_{10} 9 = ?$',
        source: '৪৪তম বিসিএস · mr-27',
        lines: [
          '$= \\log_{10} 25 + \\log_{10} 36 - \\log_{10} 9 = \\log_{10}\\left(\\frac{25 \\times 36}{9}\\right)$।',
          '$= \\log_{10}(25 \\times 4) = \\log_{10} 100 = \\log_{10}(10^2) = 2$।',
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ৭: $2^{\\log_2 3 + \\log_2 5}$ এর মান কত?',
        source: '৪৩তম বিসিএস · mr-27',
        lines: ['$= 2^{\\log_2(3 \\times 5)} = 2^{\\log_2 15} = 15$।'],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ৮: কোন শর্তে $\\log_a 1 = 0$?',
        source: '৪০তম বিসিএস · mr-27',
        lines: [
          'লগারিদমের ভিত্তি ধনাত্মক এবং $1$ এর সমান হতে পারবে না: $a > 0,\\ a \\neq 1$।',
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ৯: $\\log_{\\sqrt{3}} 81$ কত?',
        source: '৩৬তম বিসিএস · mr-27',
        lines: [
          '$81 = 3^4 = (\\sqrt{3})^8$।',
          'সুতরাং $\\log_{\\sqrt{3}} (\\sqrt{3})^8 = 8$।',
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ১০: $\\log 2 + \\log 4 + \\log 8 + \\dots$ ধারাটির অষ্টম পদ কোনটি?',
        source: '৪৮তম বিসিএস · লগ ধারা',
        lines: [
          'পদগুলো হলো $\\log 2^1,\\ \\log 2^2,\\ \\log 2^3,\\ \\dots$।',
          '৮ম পদ $= \\log 2^8 = \\log 256$।',
        ],
      },
    ],
  },
];
