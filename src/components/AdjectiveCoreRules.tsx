import React, { useMemo, useState } from 'react';
import { BookOpen, Search, X } from 'lucide-react';

type ExamplePart = {
  text: string;
  underline?: boolean;
};

type ExampleItem = {
  parts: ExamplePart[];
  tag?: string;
};

type AdjectiveRule = {
  id: string;
  name: string;
  category: 'main' | 'numeral' | 'pronominal' | 'other';
  parent?: boolean;
  nested?: boolean;
  badge?: string;
  definition: string;
  keywords?: string[];
  examples: ExampleItem[];
  subtypes?: {
    label: string;
    name: string;
    example: string;
  }[];
  note?: string;
};

const ADJECTIVE_RULES: AdjectiveRule[] = [
  {
    id: 'main-types',
    name: 'Adjective প্রধানত দুই প্রকার',
    category: 'main',
    badge: 'Main Types',
    definition:
      'অবস্থান অনুযায়ী Adjective প্রধানত ২ প্রকার: ১. Attributive Adjective (Noun-এর পূর্বে বসে) এবং ২. Predicative Adjective (Verb-এর পরে বসে)।',
    examples: [
      {
        tag: '১. Attributive Adjective',
        parts: [
          { text: 'He is a ' },
          { text: 'good', underline: true },
          { text: ' boy.' },
        ],
      },
      {
        tag: '২. Predicative Adjective',
        parts: [
          { text: 'He is ' },
          { text: 'intelligent', underline: true },
          { text: '.' },
        ],
      },
    ],
  },
  {
    id: 'proper',
    name: 'Proper Adjective',
    category: 'main',
    badge: 'Type',
    definition: 'Proper noun থেকে Proper Adjective তৈরি হয়।',
    examples: [
      {
        parts: [
          { text: 'He is an ' },
          { text: 'Asian', underline: true },
          { text: ' boy.' },
        ],
      },
    ],
  },
  {
    id: 'numeral',
    name: 'Numeral Adjective',
    category: 'numeral',
    parent: true,
    badge: '২ প্রকার',
    definition: 'Noun বা Pronoun-এর সংখ্যা বা ক্রম বুঝায়।',
    examples: [
      {
        parts: [
          { text: 'He is a ' },
          { text: 'first', underline: true },
          { text: ' boy.' },
        ],
      },
      {
        parts: [
          { text: 'He has ' },
          { text: 'two', underline: true },
          { text: ' pens.' },
        ],
      },
    ],
  },
  {
    id: 'definite-numeral',
    name: 'Definite Numeral Adjective',
    category: 'numeral',
    nested: true,
    badge: '১. Numeral',
    definition: 'Noun-এর নির্দিষ্ট সংখ্যা, গুণিতক বা ক্রম বুঝায়। এটি তিন প্রকার:',
    examples: [],
    subtypes: [
      { label: 'a', name: 'Cardinal', example: 'One' },
      { label: 'b', name: 'Ordinal', example: 'First' },
      { label: 'c', name: 'Multiplicative', example: 'Single' },
    ],
  },
  {
    id: 'indefinite-numeral',
    name: 'Indefinite Numeral Adjective',
    category: 'numeral',
    nested: true,
    badge: '২. Numeral',
    definition: 'Noun-এর অনির্দিষ্ট সংখ্যা বুঝায়।',
    examples: [
      {
        parts: [
          { text: 'He has ' },
          { text: 'few', underline: true },
          { text: ' pens.' },
        ],
      },
    ],
  },
  {
    id: 'pronominal',
    name: 'Pronominal Adjective',
    category: 'pronominal',
    parent: true,
    badge: 'Family',
    definition:
      'Pronoun যখন Noun-এর পূর্বে বসে, তখন তাকে Pronominal Adjective বলে।',
    examples: [
      {
        parts: [
          { text: 'This is ' },
          { text: 'his', underline: true },
          { text: ' pen.' },
        ],
      },
    ],
  },
  {
    id: 'demonstrative',
    name: 'Demonstrative Adjective',
    category: 'pronominal',
    nested: true,
    badge: 'Pronominal',
    definition: 'Noun-কে নির্দিষ্ট করে বুঝায়।',
    keywords: ['This', 'That', 'Same', 'Such'],
    examples: [
      {
        parts: [
          { text: 'Say the ' },
          { text: 'same', underline: true },
          { text: ' thing twice over.' },
        ],
      },
    ],
  },
  {
    id: 'distributive',
    name: 'Distributive Adjective',
    category: 'pronominal',
    nested: true,
    badge: 'Pronominal',
    definition:
      'Distributive pronoun যখন Noun-এর আগে বসে, তখন তাকে Distributive Adjective বলে।',
    keywords: ['Either', 'Neither', 'each', 'every'],
    examples: [
      {
        parts: [
          { text: 'Neither', underline: true },
          { text: ' report is true.' },
        ],
      },
    ],
  },
  {
    id: 'interrogative',
    name: 'Interrogative Adjective',
    category: 'pronominal',
    nested: true,
    badge: 'Pronominal',
    definition:
      'Noun-এর পূর্বে Interrogative pronoun বসলে তখন তাকে Interrogative Adjective বলে।',
    examples: [
      {
        parts: [
          { text: 'Which', underline: true },
          { text: ' color is this pen?' },
        ],
      },
    ],
    note: 'Pronominal and Interrogative same',
  },
  {
    id: 'relative',
    name: 'Relative Adjective',
    category: 'pronominal',
    nested: true,
    badge: 'Pronominal',
    definition:
      'Noun-এর পূর্বে Interrogative (which, what) বসলেও বাক্যের মাঝে সেটা বসে।',
    keywords: ['which', 'what'],
    examples: [
      {
        parts: [
          { text: 'Do you know ' },
          { text: 'which', underline: true },
          { text: ' phone it is?' },
        ],
      },
    ],
  },
  {
    id: 'possessive',
    name: 'Possessive Adjective',
    category: 'pronominal',
    nested: true,
    badge: 'Pronominal',
    definition:
      'Noun-এর পূর্বে possessive pronoun বসলে তাকে Possessive Adjective বলে।',
    keywords: ['his', 'her', 'my', 'your', 'their', 'its'],
    examples: [
      {
        parts: [
          { text: 'This is ' },
          { text: 'his', underline: true },
          { text: ' pen.' },
        ],
      },
    ],
    note: 'Pronominal and Possessive সেম',
  },
  {
    id: 'exclamatory',
    name: 'Exclamatory Adjective',
    category: 'other',
    badge: 'Other',
    definition: 'এখানেও what বসবে, কিন্তু সেটা Exclamatory হিসেবে।',
    keywords: ['What'],
    examples: [
      {
        parts: [
          { text: 'What', underline: true },
          { text: ' a pretty girl!' },
        ],
      },
    ],
  },
  {
    id: 'emphasizing',
    name: 'Emphasizing Adjective',
    category: 'other',
    badge: 'Other',
    definition: 'Own এবং very খুবই জোরসূচকভাবে ব্যবহৃত হয়।',
    keywords: ['own', 'very'],
    examples: [
      {
        parts: [
          { text: 'He is my ' },
          { text: 'own', underline: true },
          { text: ' brother.' },
        ],
      },
    ],
  },
];

type CategoryFilter = 'all' | AdjectiveRule['category'];

const FILTER_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'all', label: 'All (13)' },
  { id: 'main', label: 'Main & Proper' },
  { id: 'numeral', label: 'Numeral' },
  { id: 'pronominal', label: 'Pronominal' },
  { id: 'other', label: 'Other' },
];

export const AdjectiveCoreRules: React.FC = () => {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');

  const filteredRules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ADJECTIVE_RULES.filter((rule) => {
      if (filter !== 'all' && rule.category !== filter) return false;
      if (!q) return true;
      const inExamples = rule.examples.some((ex) =>
        ex.parts
          .map((p) => p.text)
          .join('')
          .toLowerCase()
          .includes(q)
      );
      const inSubtypes = rule.subtypes?.some(
        (s) =>
          s.name.toLowerCase().includes(q) || s.example.toLowerCase().includes(q)
      );
      const inKeywords = rule.keywords?.some((k) => k.toLowerCase().includes(q));
      return (
        rule.name.toLowerCase().includes(q) ||
        rule.definition.toLowerCase().includes(q) ||
        Boolean(rule.note && rule.note.toLowerCase().includes(q)) ||
        inExamples ||
        Boolean(inSubtypes) ||
        Boolean(inKeywords)
      );
    });
  }, [filter, query]);

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* Summary Header */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-[#262a34] dark:bg-[#1b1e24]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0099FF] dark:text-[#38BDF8]">
              <BookOpen className="h-4 w-4 shrink-0" />
              <span>English Grammar · Core Rules</span>
            </div>
            <h1 className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
              Adjective (বিশেষণ)
            </h1>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Handwritten notes rewritten with clear types, underlined target words,
              keywords, and key exam remarks.
            </p>
          </div>
          <div className="shrink-0 rounded-xl bg-slate-100 px-2.5 py-1.5 text-center dark:bg-[#262a34]">
            <div className="text-sm font-bold leading-none text-slate-900 dark:text-slate-100 tabular-nums">
              {ADJECTIVE_RULES.length}
            </div>
            <div className="mt-0.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
              rules
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search type, keyword or example (e.g. his, ordinal)..."
            aria-label="Search adjective rules"
            className="w-full rounded-xl border border-slate-200/80 bg-[#f5f6fa] py-2.5 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0099FF] focus:outline-none dark:border-[#262a34] dark:bg-[#111318] dark:text-slate-100 dark:placeholder:text-slate-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 dark:hover:bg-[#262a34] dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter Bar */}
        <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-0.5">
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#0099FF] text-white dark:bg-[#0ea5e9]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 dark:bg-[#262a34] dark:text-slate-300 dark:hover:bg-[#313644]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Rules List */}
      {filteredRules.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-8 text-center text-sm text-slate-500 dark:border-[#262a34] dark:bg-[#1b1e24] dark:text-slate-400">
          No adjective rules match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredRules.map((rule) => (
            <article
              key={rule.id}
              className={`rounded-2xl border bg-white p-4 transition-colors dark:bg-[#1b1e24] ${
                rule.nested
                  ? 'ml-3 border-l-4 border-slate-200/80 border-l-[#0099FF]/50 sm:ml-5 dark:border-[#262a34] dark:border-l-[#38BDF8]/50'
                  : rule.parent
                    ? 'border-[#0099FF]/30 dark:border-[#38BDF8]/30'
                    : 'border-slate-200/80 dark:border-[#262a34]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {rule.name}
                </h2>
                {rule.badge && (
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-[#262a34] dark:text-slate-300">
                    {rule.badge}
                  </span>
                )}
              </div>

              <p className="font-bangla-book mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {rule.definition}
              </p>

              {/* Keywords */}
              {rule.keywords && rule.keywords.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Words:
                  </span>
                  {rule.keywords.map((word) => (
                    <span
                      key={word}
                      className="rounded-md border border-slate-200 bg-[#f5f6fa] px-2 py-0.5 text-xs font-semibold text-slate-800 dark:border-[#313644] dark:bg-[#111318] dark:text-slate-200"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              )}

              {/* Definite Numeral Subtypes */}
              {rule.subtypes && rule.subtypes.length > 0 && (
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {rule.subtypes.map((sub) => (
                    <div
                      key={sub.name}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-[#f5f6fa] px-3 py-2 sm:flex-col sm:items-start sm:gap-0.5 dark:border-[#262a34] dark:bg-[#111318]"
                    >
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                        ({sub.label}) {sub.name}
                      </span>
                      <span className="text-sm font-semibold text-[#0077CC] underline decoration-[#0099FF] decoration-2 underline-offset-4 dark:text-[#38BDF8] dark:decoration-[#38BDF8]">
                        {sub.example}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Examples */}
              {rule.examples.length > 0 && (
                <div className="mt-3 flex flex-col gap-2">
                  {rule.examples.map((ex, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200/70 bg-[#f5f6fa] px-3.5 py-2.5 dark:border-[#262a34] dark:bg-[#111318]"
                    >
                      {ex.tag && (
                        <div className="mb-0.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {ex.tag}
                        </div>
                      )}
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                        {ex.parts.map((part, pIdx) =>
                          part.underline ? (
                            <span
                              key={pIdx}
                              className="font-bold text-[#0077CC] underline decoration-[#0099FF] decoration-2 underline-offset-4 dark:text-[#38BDF8] dark:decoration-[#38BDF8]"
                            >
                              {part.text}
                            </span>
                          ) : (
                            <span key={pIdx}>{part.text}</span>
                          )
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Notebook Note */}
              {rule.note && (
                <div className="font-bangla-book mt-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-800 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-300">
                  Note: ({rule.note})
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
