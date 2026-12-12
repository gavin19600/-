import { LessonQuizRecord, StoredProgress, StudyTabId } from '../types/lesson';

const STORAGE_KEY = 'nongeo_study_progress_v1';

const DEFAULT_PROGRESS: StoredProgress = {
  version: 1,
  quizRecords: {},
  reflections: {},
  visitedTabs: {},
  completedLessons: [],
};

export function loadProgress(): StoredProgress {
  if (typeof window === 'undefined') {
    return DEFAULT_PROGRESS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_PROGRESS;
    }
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      version: 1,
      quizRecords: parsed.quizRecords ?? {},
      reflections: parsed.reflections ?? {},
      visitedTabs: parsed.visitedTabs ?? {},
      completedLessons: Array.isArray(parsed.completedLessons)
        ? parsed.completedLessons
        : [],
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: StoredProgress): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors in private browsing modes
  }
}

export function recordQuizResult(
  current: StoredProgress,
  lessonId: number,
  score: number,
  totalQuestions: number,
  answers: number[]
): StoredProgress {
  const prev = current.quizRecords[lessonId];
  const nextRecord: LessonQuizRecord = {
    bestScore: prev ? Math.max(prev.bestScore, score) : score,
    lastScore: score,
    totalQuestions,
    attempts: (prev?.attempts ?? 0) + 1,
    lastAttemptAt: new Date().toISOString(),
    lastAnswers: answers,
  };

  const next: StoredProgress = {
    ...current,
    quizRecords: {
      ...current.quizRecords,
      [lessonId]: nextRecord,
    },
  };
  saveProgress(next);
  return next;
}

export function markTabVisited(
  current: StoredProgress,
  lessonId: number,
  tabId: StudyTabId
): StoredProgress {
  const prevTabs = current.visitedTabs[lessonId] ?? [];
  if (prevTabs.includes(tabId)) {
    return current;
  }
  const next: StoredProgress = {
    ...current,
    visitedTabs: {
      ...current.visitedTabs,
      [lessonId]: [...prevTabs, tabId],
    },
  };
  saveProgress(next);
  return next;
}

export function saveReflectionNote(
  current: StoredProgress,
  lessonId: number,
  note: string
): StoredProgress {
  const next: StoredProgress = {
    ...current,
    reflections: {
      ...current.reflections,
      [lessonId]: note,
    },
  };
  saveProgress(next);
  return next;
}

export function toggleLessonCompleted(
  current: StoredProgress,
  lessonId: number,
  completed: boolean
): StoredProgress {
  const exists = current.completedLessons.includes(lessonId);
  const completedLessons = completed
    ? exists
      ? current.completedLessons
      : [...current.completedLessons, lessonId]
    : current.completedLessons.filter((id) => id !== lessonId);

  const next: StoredProgress = {
    ...current,
    completedLessons,
  };
  saveProgress(next);
  return next;
}

export function clearAllProgress(): StoredProgress {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }
  return DEFAULT_PROGRESS;
}

export function formatKoreanDateTime(iso: string): string {
  try {
    const d = new Date(iso);
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${month}월 ${day}일 ${hours}:${minutes}`;
  } catch {
    return '';
  }
}
