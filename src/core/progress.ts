import type {
  ExamExerciseProgress,
  LessonDef,
  LessonProgress,
  ModuleDef,
  UserProgress,
} from '../types';
import {
  clearProgressCookies,
  ensureAnonymousUid,
  loadProgressFromCookies,
  saveProgressToCookies,
} from './cookies';

const STORAGE_KEY = 'prolog_tutor_progress_v1';

const DEFAULT_PLAYGROUND_CODE = `% Area libera di sperimentazione Prolog
% Scrivi qui fatti e regole, poi esegui le query qui sotto.

genitore(carlo, stefano).
genitore(alfonso, marcella).
genitore(anna, stefano).
genitore(francesco, alfonso).
genitore(lucia, alfonso).
genitore(iginia, carlo).
genitore(alfonso, carlo).
genitore(iginia, marcella).
genitore(pietro, francesco).
genitore(giovanni, anna).
genitore(immacolata, anna).

figlio(X, Y) :- genitore(Y, X).
antenato(X, Y) :- genitore(X, Y).
antenato(X, Y) :- genitore(X, Z), antenato(Z, Y).
`;

export function createEmptyLessonProgress(): LessonProgress {
  return {
    theoryRead: false,
    interactionsSolved: {},
    labVisited: false,
    verificationPassed: {},
    verificationScore: 0,
    completed: false,
    savedCode: {},
  };
}

export function createEmptyExamProgress(): ExamExerciseProgress {
  return {
    unlockedHints: 0,
    completed: false,
    attempts: 0,
  };
}

export function createInitialProgress(): UserProgress {
  return {
    lessons: {},
    topicStats: {},
    examExercises: {},
    playgroundCode: DEFAULT_PLAYGROUND_CODE,
    lastUpdated: Date.now(),
  };
}

export function loadProgress(): UserProgress {
  ensureAnonymousUid();
  let localData: Partial<UserProgress> | null = null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      localData = JSON.parse(raw) as Partial<UserProgress>;
    }
  } catch {
    localData = null;
  }

  const cookieData = loadProgressFromCookies();

  // Prefer localStorage if present and at least as recent as cookie backup;
  // otherwise hydrate from cookies (keeps progress intact even if localStorage was cleared).
  const useCookie =
    cookieData !== null &&
    (localData === null || (cookieData.lastUpdated ?? 0) > (localData.lastUpdated ?? 0));

  const primary = useCookie ? cookieData : localData;
  if (!primary) return createInitialProgress();

  return {
    lessons: primary.lessons ?? {},
    topicStats: primary.topicStats ?? {},
    examExercises: primary.examExercises ?? {},
    playgroundCode: localData?.playgroundCode ?? DEFAULT_PLAYGROUND_CODE,
    lastUpdated: primary.lastUpdated ?? Date.now(),
  };
}

export function getExamExerciseProgress(
  progress: UserProgress,
  exerciseId: string
): ExamExerciseProgress {
  return progress.examExercises[exerciseId] ?? createEmptyExamProgress();
}

export function saveProgress(progress: UserProgress): void {
  const stamped: UserProgress = { ...progress, lastUpdated: Date.now() };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
  } catch {
    // ignore quota errors
  }
  saveProgressToCookies(stamped);
}

export function resetAllProgress(): UserProgress {
  const initial = createInitialProgress();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  clearProgressCookies();
  saveProgress(initial);
  return initial;
}

export function getLessonProgress(progress: UserProgress, lessonId: string): LessonProgress {
  return progress.lessons[lessonId] ?? createEmptyLessonProgress();
}

export function isLessonUnlocked(
  lesson: LessonDef,
  progress: UserProgress
): boolean {
  if (lesson.prerequisites.length === 0) return true;
  return lesson.prerequisites.every(
    (prereqId) => getLessonProgress(progress, prereqId).completed
  );
}

export function computeVerificationScore(
  lesson: LessonDef,
  verificationPassed: Record<string, boolean>
): number {
  if (lesson.verification.length === 0) return 100;
  const passedCount = lesson.verification.filter((v) => verificationPassed[v.id]).length;
  return Math.round((passedCount / lesson.verification.length) * 100);
}

export function computeModuleCompletion(
  mod: ModuleDef,
  progress: UserProgress
): number {
  if (mod.lessonIds.length === 0) return 0;
  const completedCount = mod.lessonIds.filter(
    (id) => getLessonProgress(progress, id).completed
  ).length;
  return Math.round((completedCount / mod.lessonIds.length) * 100);
}

export function computeOverallCompletion(
  lessons: LessonDef[],
  progress: UserProgress
): number {
  if (lessons.length === 0) return 0;
  const completedCount = lessons.filter(
    (l) => getLessonProgress(progress, l.id).completed
  ).length;
  return Math.round((completedCount / lessons.length) * 100);
}

export interface WeakTopicSummary {
  topic: string;
  attempts: number;
  errors: number;
  errorRate: number;
  lessonIds: string[];
}

export function getWeakTopics(
  lessons: LessonDef[],
  progress: UserProgress
): WeakTopicSummary[] {
  const topicToLessons = new Map<string, Set<string>>();
  for (const lesson of lessons) {
    for (const inter of lesson.interactions) {
      if (!topicToLessons.has(inter.topicTag)) topicToLessons.set(inter.topicTag, new Set());
      topicToLessons.get(inter.topicTag)!.add(lesson.id);
    }
    for (const ver of lesson.verification) {
      if (!topicToLessons.has(ver.topicTag)) topicToLessons.set(ver.topicTag, new Set());
      topicToLessons.get(ver.topicTag)!.add(lesson.id);
    }
  }

  return Object.entries(progress.topicStats)
    .filter(([, stat]) => stat.errors > 0)
    .map(([topic, stat]) => ({
      topic,
      attempts: stat.attempts,
      errors: stat.errors,
      errorRate: stat.attempts > 0 ? Math.round((stat.errors / stat.attempts) * 100) : 0,
      lessonIds: [...(topicToLessons.get(topic) ?? [])],
    }))
    .sort((a, b) => b.errors - a.errors || b.errorRate - a.errorRate);
}
