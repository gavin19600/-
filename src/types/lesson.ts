export type StudyTabId = 'concept' | 'simulation' | 'quiz' | 'summary';

export interface HanjaToken {
  char: string;
  sound: string;
  meaning: string;
  radical: string;
  strokes: number;
  role: string;
  note?: string;
  orderIndex: number; // 1-based reading/translation order within its clause
  clauseBreakAfter?: boolean;
  highlight?: boolean;
}

export interface QuoteEntry {
  id: string;
  hanja: string;
  reading: string;
  translation: string;
  chapter: string;
  idiom?: string;
  modernMeaning: string;
  tokens: HanjaToken[];
}

export interface GrammarPoint {
  pattern: string;
  reading: string;
  meaning: string;
  explanation: string;
  example: string;
}

export interface QuizQuestion {
  id: string;
  category: string;
  question: string;
  contextHanja?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface FlashcardItem {
  char: string;
  sound: string;
  meaning: string;
  tip: string;
}

export interface LessonData {
  id: number;
  shortNavTitle: string;
  title: string;
  subtitle: string;
  chapterSources: string;
  learningGoal: string;
  bannerImage: string;
  bannerAlt: string;
  quotes: QuoteEntry[];
  grammarPoints: GrammarPoint[];
  quiz: QuizQuestion[];
  summaryKeyPoints: string[];
  flashcards: FlashcardItem[];
  reflectionPrompt: string;
}

export interface LessonQuizRecord {
  bestScore: number;
  lastScore: number;
  totalQuestions: number;
  attempts: number;
  lastAttemptAt: string;
  lastAnswers: number[];
}

export interface StoredProgress {
  version: number;
  quizRecords: Record<number, LessonQuizRecord>;
  reflections: Record<number, string>;
  visitedTabs: Record<number, StudyTabId[]>;
  completedLessons: number[];
}
