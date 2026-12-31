import { PREVIOUS_BCS_EXAMS } from './previousBcsQuestions';
import type { McqTopic, StudyMcqItem } from './mcqBank';

/**
 * Chapter-tagged questions automatically pulled from 48th, 49th, 50th, and 51st BCS
 * so they appear both in the standalone "Previous BCS Questions" section and
 * inside each matching chapter's Study, Quiz, and BCS Questions Only views.
 *
 * Notice: No circular imports with mcqBank.ts. All math explanations preserve
 * top-to-bottom step formatting.
 */
const TOPIC_START_NUMBER: Record<McqTopic, number> = {
  preposition: 201,
  sentence: 201,
  'gerund-participle': 201,
  'noun-determiner-article-number': 201,
  'right-form-of-verb': 241,
  sandhi: 251,
  'math-exponent': 201,
  'bank-math-exponent': 201,
  'math-logarithm': 201,
  'math-simple-equation': 201,
  'math-percentage': 201,
  'math-percentage-p2a': 201,
  'math-exponent-p2a': 201,
  'math-logarithm-p2a': 201,
  'math-simple-equation-p2a': 201,
  'mental-coding': 201,
  'mental-blood': 201,
};

function buildChapterwiseItems(): StudyMcqItem[] {
  const counters: Record<McqTopic, number> = { ...TOPIC_START_NUMBER };
  const items: StudyMcqItem[] = [];

  for (const exam of PREVIOUS_BCS_EXAMS) {
    for (const q of exam.questions) {
      if (!q.chapterTopic || q.correctIndex === null) continue;
      const topic = q.chapterTopic;
      const num = counters[topic]++;
      items.push({
        id: `prev-bcs-${exam.id}-${q.number}`,
        topic,
        language: q.subject === 'English' ? 'english' : 'bangla',
        number: num,
        question: q.question,
        options: [...q.options],
        correctIndex: q.correctIndex,
        exams: [exam.edition],
        repeatCount: 1,
        importance: 3,
        explanation: q.explanation
          ? q.note
            ? `${q.explanation}\n\nনোট: ${q.note}`
            : q.explanation
          : q.note,
      });
    }
  }

  return items;
}

export const PREVIOUS_BCS_CHAPTERWISE_MCQS: StudyMcqItem[] = buildChapterwiseItems();
