import type { MathBookChapterSection } from './mathLecture';

export const MATH_EXPONENT_P2A_LECTURE: MathBookChapterSection[] = [
  {
    id: 'exp-p2a-tools',
    label: 'মূল সূত্র ও সম-ভিত্তি সমীকরণ (mr-25)',
    sourceBook: "P2A গাণিতিক যুক্তি (mr-25) · সূচকীয় সমীকরণের সমাধান",
    blocks: [
      {
        type: 'bannerHeader',
        title: 'সূচক (Exponent) · P2A নির্বাচিত অংশ',
        bookMeta:
          'P2A mr-25 (★★★) অনুযায়ী সূচকীয় সমীকরণ সমাধান, ঋণাত্মক ঘাত, দ্বিঘাত রূপান্তর ও বিসিএস প্রশ্নকৌশল',
      },
      {
        type: 'workingTools',
        title: 'P2A সূচক (mr-25) এর ৫টি কোর নিয়ম ও শর্টকাট:',
        items: [
          '[সম-ভিত্তি সমীকরণ] **একই ভিত্তিতে এনে ঘাত সমান করা**: $a > 0,\\ a \\neq 1$ হলে $a^x = a^y \\Rightarrow x = y$। যেমন $25^{2x+3} = 5^{3x+6} \\Rightarrow 5^{4x+6} = 5^{3x+6} \\Rightarrow 4x+6 = 3x+6 \\Rightarrow x = 0$।',
          '[দ্বিঘাত রূপান্তর] **$a^x + a^{1-x} = k$ ধরন**: $a^x = y$ ধরলে $a^{1-x} = \\frac{a}{y}$, ফলে সমীকরণটি দ্বিঘাত সমীকরণ $y + \\frac{a}{y} = k \\Rightarrow y^2 - ky + a = 0$-এ রূপ নেয়।',
          '[ঋণাত্মক ঘাত ও বিপরীত] **$x^{-n} = \\frac{1}{x^n}$ ও ভগ্নাংশ উল্টানো**: $(\\frac{a}{b})^p = (\\frac{b}{a})^q \\Rightarrow (\\frac{a}{b})^p = (\\frac{a}{b})^{-q} \\Rightarrow p = -q$। আর $x^{-3} = 0.001 = \\frac{1}{1000} = 10^{-3} \\Rightarrow x = 10$।',
          '[বিশেষ ও কমন সমীকরণ] **কমন নেওয়া ও শূন্য-ঘাত**: $a^x$ একাধিকবার যোগ থাকলে কমন নিন ($5^x + 8\\cdot 5^x + 16\\cdot 5^x = 25\\cdot 5^x$)। ভিত্তি ভিন্ন কিন্তু ঘাত সমান হলে $a^f = b^f \\Rightarrow f = 0$ (যেমন $5^{3x-7} = 3^{3x-7} \\Rightarrow 3x - 7 = 0$)।',
          '[ঘাত ও মূল সরলীকরণ] **বর্গমূল/ঘনমূলকে ভগ্নাংশ ঘাতে লেখা**: $\\sqrt[n]{a^m} = a^{\\frac{m}{n}}$ এবং $(a^m)^n = a^{mn}$। ভেতর থেকে ধাপে ধাপে সরল করুন (৫১তম বিসিএস Q.4)।',
        ],
      },
      {
        type: 'powerMemoryBox',
        topWarning:
          'সূচকীয় সমীকরণ ১৫ সেকেন্ডে সমাধান করতে ২, ৩ ও ৫-এর ঘাতগুলো মুখস্থ রাখুন:',
        tableTitle: 'দ্রুত ভিত্তি রূপান্তরের পাওয়ার চার্ট',
        columns: [
          ['$2^3 = 8$', '$2^4 = 16$', '$2^5 = 32$', '$2^6 = 64$'],
          ['$2^7 = 128$', '$2^8 = 256$', '$3^3 = 27$', '$3^4 = 81$'],
          ['$4^3 = 64$', '$5^2 = 25$', '$5^3 = 125$', '$5^4 = 625$'],
          ['$10^{-3} = 0.001$', '$a^0 = 1$', '$\\sqrt{a} = a^{1/2}$', '$\\sqrt[3]{a} = a^{1/3}$'],
        ],
        tip: 'ডানপাশে $1$ দেখলেই বামপাশের ভিত্তি $a$ অনুযায়ী $1 = a^0$ লিখে দিন! যেমন: $125(\\sqrt{5})^{2x} = 1 \\Rightarrow 5^{3+x} = 5^0 \\Rightarrow x = -3$।',
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ১ (সম-ভিত্তি): যদি $(25)^{2x+3} = 5^{3x+6}$ হয়, তবে $x =$ কত?',
        source: '৩৬তম বিসিএস প্রিলিমিনারি · P2A mr-25',
        lines: [
          '$(5^2)^{2x+3} = 5^{3x+6}$',
          '$\\Rightarrow 5^{4x+6} = 5^{3x+6}$',
          'ভিত্তি সমান হওয়ায় ঘাত সমান করে: $4x + 6 = 3x + 6$',
          '$\\therefore x = 0$',
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ২ (সম-ভিত্তি + মূল): $(\\sqrt{5})^{x+1} = (\\sqrt[3]{5})^{2x-1}$ হলে $x$ এর মান কত?',
        source: '৫১তম বিসিএস (Q.13) ও ১৭তম বিসিএস লিখিত ধাঁচ',
        lines: [
          '$5^{\\frac{x+1}{2}} = 5^{\\frac{2x-1}{3}}$',
          '$\\Rightarrow \\frac{x+1}{2} = \\frac{2x-1}{3}$',
          '$\\Rightarrow 3x + 3 = 4x - 2$',
          '$\\therefore x = 5$',
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ৩ (সম-ভিত্তি): $125(\\sqrt{5})^{2x} = 1$ হলে $x$ এর মান কত?',
        source: '৩৯তম বিসিএস (বিশেষ) · P2A mr-25',
        lines: [
          '$5^3 \\cdot (5^{\\frac{1}{2}})^{2x} = 5^0$',
          '$\\Rightarrow 5^3 \\cdot 5^x = 5^0 \\Rightarrow 5^{3+x} = 5^0$',
          '$\\Rightarrow 3 + x = 0 \\therefore x = -3$',
        ],
      },
    ],
  },
  {
    id: 'exp-p2a-quadratic-neg',
    label: 'দ্বিঘাত রূপান্তর ও ঋণাত্মক ঘাত',
    sourceBook: 'P2A mr-25 · ৪৩তম, ৩৮তম, ৩৫তম, ৩৩তম ও ৪৬তম বিসিএস',
    blocks: [
      {
        type: 'sectionBanner',
        title: 'দ্বিঘাত সূচকীয় সমীকরণ ও ঋণাত্মক ঘাত',
        subtitle: 'বিসিএস প্রিলি ও লিখিত পরীক্ষায় সর্বাধিক পুনরাবৃত্ত প্যাটার্ন',
      },
      {
        type: 'twoColTable',
        title: 'P2A mr-25: বিসিএস সমীকরণের দ্রুত চেনার উপায়',
        headers: ['সমীকরণের আকৃতি', 'সমাধানের ১-লাইন কৌশল'],
        rows: [
          ['$a^x + a^{1-x} = k$', '$a^x = y$ ধরে $y + \\frac{a}{y} = k$ (৪৩তম, ৩৮তম বিসিএস)'],
          ['$a^{2x} - p\\cdot a^x + q = 0$', '$a^x = y$ ধরে মধ্যপদ বিশ্লেষণ (৩৫তম লিখিত)'],
          ['$x^{-n} = \\frac{1}{m}$ বা দশমিক', 'উভয়পাশকে একই ঘাত $-n$-এ আনুন (৩৫তম বিসিএস)'],
          ['$(\\frac{a}{b})^p = (\\frac{b}{a})^q$', 'একপাশ উল্টিয়ে ঘাতে মাইনাস দিন: $p = -q$ (৩৩তম বিসিএস)'],
          ['$a^f = b^f$ ($a \\neq b$)', 'উভয়ের ঘাত শূন্য: $f = 0$ (৩৪তম বিসিএস)'],
          ['$k\\cdot a^x + m\\cdot a^x = c$', '$a^x$ কমন নিয়ে $a^x = a^n$ বানান (৪১তম বিসিএস)'],
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ৪ (দ্বিঘাত): $4^x + 4^{1-x} = 4$ হলে, $x =$ কত?',
        source: '৪৩তম বিসিএস প্রিলিমিনারি · P2A mr-25',
        lines: [
          'ধরি $4^x = y \\Rightarrow y + \\frac{4}{y} = 4$',
          '$\\Rightarrow y^2 - 4y + 4 = 0 \\Rightarrow (y - 2)^2 = 0 \\Rightarrow y = 2$',
          'অতএব $4^x = 2 \\Rightarrow 2^{2x} = 2^1 \\Rightarrow 2x = 1$',
          '$\\therefore x = \\frac{1}{2}$',
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ৫ (দ্বিঘাত): $2^x + 2^{1-x} = 3$ হলে, $x =$ কত?',
        source: '৩৮তম বিসিএস প্রিলি ও ৩৬তম লিখিত · P2A mr-25',
        lines: [
          'ধরি $2^x = y \\Rightarrow y + \\frac{2}{y} = 3 \\Rightarrow y^2 - 3y + 2 = 0$',
          '$\\Rightarrow (y - 1)(y - 2) = 0 \\Rightarrow y = 1$ অথবা $y = 2$',
          '$2^x = 1 = 2^0 \\Rightarrow x = 0$; এবং $2^x = 2^1 \\Rightarrow x = 1$',
          '$\\therefore x = (0, 1)$',
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ৬ (ঋণাত্মক ঘাত): $x^{-3} - 0.001 = 0$ হলে, $x^2$-এর মান কত?',
        source: '৩৫তম বিসিএস প্রিলিমিনারি · P2A mr-25',
        lines: [
          '$x^{-3} = 0.001 = \\frac{1}{1000} = \\frac{1}{10^3} = 10^{-3}$',
          '$\\Rightarrow x = 10$',
          '$\\therefore x^2 = 10^2 = 100$ (সতর্কতা: অনেক সময় $x^3 = 1000$ চায়!)',
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ৭ (K-পদ্ধতি): $a^{\\frac{1}{x}} = b^{\\frac{1}{y}} = c^{\\frac{1}{z}}$ এবং $abc = 1$ হলে $x + y + z = ?$',
        source: '৪৬তম বিসিএস লিখিত',
        lines: [
          'ধরি $a^{1/x} = b^{1/y} = c^{1/z} = k \\Rightarrow a = k^x,\\ b = k^y,\\ c = k^z$',
          'প্রদত্ত $abc = 1 \\Rightarrow k^x \\cdot k^y \\cdot k^z = 1 \\Rightarrow k^{x+y+z} = k^0$',
          '$\\therefore x + y + z = 0$',
        ],
      },
    ],
  },
  {
    id: 'exp-p2a-special',
    label: 'বিশেষ সমীকরণ ও মূল সরলীকরণ (৪১, ৪০, ৫১তম)',
    sourceBook: 'P2A mr-25 · ৪১তম, ৪০তম, ৪৫তম ও ৫১তম বিসিএস',
    blocks: [
      {
        type: 'sectionBanner',
        title: 'বিশেষ সূচকীয় সমীকরণ ও ধাপে ধাপে সরলীকরণ',
        subtitle: 'কমন ফ্যাক্টর, চলক ভিত্তি ও ভেতর থেকে মূল সরলীকরণ',
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ৮ (কমন ফ্যাক্টর): $5^x + 8\\cdot 5^x + 16\\cdot 5^x = 1$ হলে $x$ এর মান কত?',
        source: '৪১তম বিসিএস প্রিলিমিনারি · P2A mr-25',
        lines: [
          '$5^x(1 + 8 + 16) = 1$',
          '$\\Rightarrow 5^x \\cdot 25 = 1 \\Rightarrow 5^x \\cdot 5^2 = 5^0$',
          '$\\Rightarrow 5^{x+2} = 5^0 \\Rightarrow x + 2 = 0$',
          '$\\therefore x = -2$',
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ৯ (চলক ভিত্তি): $x^{x\\sqrt{x}} = (x\\sqrt{x})^x$ হলে $x$ এর মান কত?',
        source: '৪০তম বিসিএস প্রিলিমিনারি · P2A mr-25',
        lines: [
          'উভয়পাশে ঘাত সমান করে: $x\\sqrt{x} = x \\cdot \\frac{3}{2}$ (কারণ $(x^{3/2})^x = x^{\\frac{3}{2}x}$)',
          '$\\Rightarrow \\sqrt{x} = \\frac{3}{2}$ (উভয়পক্ষকে $x$ দিয়ে ভাগ করে)',
          'বর্গ করে পাই: $x = \\left(\\frac{3}{2}\\right)^2 = \\frac{9}{4}$',
        ],
      },
      {
        type: 'workedBox',
        title: 'উদাহরণ ১০ (ভেতর থেকে সরল): $\\sqrt[12]{2^8 \\sqrt{2^6 \\sqrt{2^4}}}$ এর সরল মান কত?',
        source: '৫১তম বিসিএস (Q.4)',
        lines: [
          'ভেতরের অংশ: $\\sqrt{2^4} = 2^2$',
          'পরের ধাপ: $\\sqrt{2^6 \\cdot 2^2} = \\sqrt{2^8} = 2^4$',
          'বাইরের অংশ: $\\sqrt[12]{2^8 \\cdot 2^4} = \\sqrt[12]{2^{12}} = 2$',
        ],
      },
    ],
  },
];
