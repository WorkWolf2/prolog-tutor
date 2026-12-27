import type { ExamExerciseProgress, LessonProgress, TopicStat, UserProgress } from '../types';

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;
const MAX_CHUNK_SIZE = 3400; // safe margin under 4096-byte cookie limit
const MAX_CHUNKS = 5;

export const COOKIE_NAMES = {
  UID: 'prolog_tutor_uid',
  NOTICE: 'prolog_tutor_cookie_notice',
  PREFS: 'prolog_tutor_prefs',
  PROGRESS_META: 'prolog_tutor_prog_n',
  PROGRESS_CHUNK_PREFIX: 'prolog_tutor_prog_',
} as const;

export interface UserPrefs {
  mode?: 'lesson' | 'unified-theory' | 'exam' | 'review' | 'playground';
  activeLessonId?: string;
}

function isBrowser(): boolean {
  return typeof document !== 'undefined';
}

function buildCookieAttributes(maxAgeSeconds: number): string {
  const secure =
    typeof window !== 'undefined' && window.location?.protocol === 'https:'
      ? '; Secure'
      : '';
  return `; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`;
}

export function setCookie(name: string, value: string, maxAgeSeconds = ONE_YEAR_SECONDS): void {
  if (!isBrowser()) return;
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}${buildCookieAttributes(maxAgeSeconds)}`;
}

export function getCookie(name: string): string | null {
  if (!isBrowser()) return null;
  const target = `${encodeURIComponent(name)}=`;
  const parts = document.cookie.split(';');
  for (const raw of parts) {
    const part = raw.trim();
    if (part.startsWith(target)) {
      try {
        return decodeURIComponent(part.slice(target.length));
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function deleteCookie(name: string): void {
  if (!isBrowser()) return;
  document.cookie = `${encodeURIComponent(name)}=; Path=/; Max-Age=0; SameSite=Lax`;
}

/**
 * Ensures an anonymous student identifier cookie exists (no registration needed).
 */
export function ensureAnonymousUid(): string {
  const existing = getCookie(COOKIE_NAMES.UID);
  if (existing) return existing;
  const uid =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `pt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  setCookie(COOKIE_NAMES.UID, uid);
  return uid;
}

export function isCookieNoticeAccepted(): boolean {
  return getCookie(COOKIE_NAMES.NOTICE) === '1';
}

export function acceptCookieNotice(): void {
  setCookie(COOKIE_NAMES.NOTICE, '1');
}

export function saveUserPrefsCookie(prefs: UserPrefs): void {
  try {
    setCookie(COOKIE_NAMES.PREFS, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

export function loadUserPrefsCookie(): UserPrefs {
  const raw = getCookie(COOKIE_NAMES.PREFS);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Compact representation of UserProgress for reliable cookie storage
 * (omits bulky raw code drafts which remain in localStorage, while preserving
 * all completion states, quiz/verification passes, topic stats, and /30 exam grades).
 */
interface CompactProgressPayload {
  v: 1;
  l: Record<
    string,
    {
      t?: 1; // theoryRead
      v?: 1; // labVisited
      c?: 1; // completed
      s?: number; // verificationScore
      i?: string[]; // interactionsSolved keys
      p?: string[]; // verificationPassed keys
    }
  >;
  e: Record<
    string,
    {
      h?: number; // unlockedHints
      lg?: number; // lastGrade
      bg?: number; // bestGrade
      pt?: number; // passedTests
      tt?: number; // totalTests
      c?: 1; // completed
      a?: number; // attempts
    }
  >;
  ts?: Record<string, [number, number]>; // topicStats: [attempts, errors]
  u: number; // lastUpdated
}

function encodeProgressForCookie(progress: UserProgress): string {
  const payload: CompactProgressPayload = {
    v: 1,
    l: {},
    e: {},
    u: progress.lastUpdated || Date.now(),
  };

  for (const [lessonId, lp] of Object.entries(progress.lessons)) {
    const interactions = Object.keys(lp.interactionsSolved).filter(
      (k) => lp.interactionsSolved[k]
    );
    const verifications = Object.keys(lp.verificationPassed).filter(
      (k) => lp.verificationPassed[k]
    );
    if (
      lp.theoryRead ||
      lp.labVisited ||
      lp.completed ||
      lp.verificationScore > 0 ||
      interactions.length > 0 ||
      verifications.length > 0
    ) {
      payload.l[lessonId] = {
        ...(lp.theoryRead ? { t: 1 } : {}),
        ...(lp.labVisited ? { v: 1 } : {}),
        ...(lp.completed ? { c: 1 } : {}),
        ...(lp.verificationScore ? { s: lp.verificationScore } : {}),
        ...(interactions.length ? { i: interactions } : {}),
        ...(verifications.length ? { p: verifications } : {}),
      };
    }
  }

  for (const [exId, ep] of Object.entries(progress.examExercises)) {
    if (
      ep.unlockedHints > 0 ||
      ep.bestGrade !== undefined ||
      ep.lastGrade !== undefined ||
      ep.completed ||
      ep.attempts > 0
    ) {
      payload.e[exId] = {
        ...(ep.unlockedHints ? { h: ep.unlockedHints } : {}),
        ...(ep.lastGrade !== undefined ? { lg: ep.lastGrade } : {}),
        ...(ep.bestGrade !== undefined ? { bg: ep.bestGrade } : {}),
        ...(ep.passedTests !== undefined ? { pt: ep.passedTests } : {}),
        ...(ep.totalTests !== undefined ? { tt: ep.totalTests } : {}),
        ...(ep.completed ? { c: 1 } : {}),
        ...(ep.attempts ? { a: ep.attempts } : {}),
      };
    }
  }

  const tsEntries = Object.entries(progress.topicStats);
  if (tsEntries.length > 0) {
    payload.ts = {};
    for (const [topic, stat] of tsEntries) {
      payload.ts[topic] = [stat.attempts, stat.errors];
    }
  }

  return JSON.stringify(payload);
}

export function saveProgressToCookies(progress: UserProgress): void {
  if (!isBrowser()) return;
  try {
    ensureAnonymousUid();
    const encoded = encodeProgressForCookie(progress);
    const chunks: string[] = [];
    for (let i = 0; i < encoded.length && chunks.length < MAX_CHUNKS; i += MAX_CHUNK_SIZE) {
      chunks.push(encoded.slice(i, i + MAX_CHUNK_SIZE));
    }

    // Clear old extra chunks
    const prevCount = Number(getCookie(COOKIE_NAMES.PROGRESS_META) || '0');
    for (let i = chunks.length; i < prevCount; i++) {
      deleteCookie(`${COOKIE_NAMES.PROGRESS_CHUNK_PREFIX}${i}`);
    }

    chunks.forEach((chunk, idx) => {
      setCookie(`${COOKIE_NAMES.PROGRESS_CHUNK_PREFIX}${idx}`, chunk);
    });
    setCookie(COOKIE_NAMES.PROGRESS_META, String(chunks.length));
  } catch {
    // ignore cookie errors
  }
}

export function loadProgressFromCookies(): Partial<UserProgress> | null {
  if (!isBrowser()) return null;
  const count = Number(getCookie(COOKIE_NAMES.PROGRESS_META) || '0');
  if (!count || count < 1 || count > MAX_CHUNKS) return null;

  let raw = '';
  for (let i = 0; i < count; i++) {
    const chunk = getCookie(`${COOKIE_NAMES.PROGRESS_CHUNK_PREFIX}${i}`);
    if (chunk === null) return null;
    raw += chunk;
  }

  try {
    const payload = JSON.parse(raw) as CompactProgressPayload;
    if (!payload || payload.v !== 1) return null;

    const lessons: Record<string, LessonProgress> = {};
    for (const [lessonId, item] of Object.entries(payload.l || {})) {
      const interactionsSolved: Record<string, boolean> = {};
      for (const k of item.i || []) interactionsSolved[k] = true;
      const verificationPassed: Record<string, boolean> = {};
      for (const k of item.p || []) verificationPassed[k] = true;
      lessons[lessonId] = {
        theoryRead: Boolean(item.t),
        labVisited: Boolean(item.v),
        completed: Boolean(item.c),
        verificationScore: item.s ?? 0,
        interactionsSolved,
        verificationPassed,
        savedCode: {},
      };
    }

    const examExercises: Record<string, ExamExerciseProgress> = {};
    for (const [exId, item] of Object.entries(payload.e || {})) {
      examExercises[exId] = {
        unlockedHints: item.h ?? 0,
        lastGrade: item.lg,
        bestGrade: item.bg,
        passedTests: item.pt,
        totalTests: item.tt,
        completed: Boolean(item.c),
        attempts: item.a ?? 0,
      };
    }

    const topicStats: Record<string, TopicStat> = {};
    for (const [topic, pair] of Object.entries(payload.ts || {})) {
      topicStats[topic] = {
        attempts: pair[0] ?? 0,
        errors: pair[1] ?? 0,
      };
    }

    return {
      lessons,
      examExercises,
      topicStats,
      lastUpdated: payload.u || Date.now(),
    };
  } catch {
    return null;
  }
}

export function clearProgressCookies(): void {
  if (!isBrowser()) return;
  const count = Number(getCookie(COOKIE_NAMES.PROGRESS_META) || '0');
  for (let i = 0; i < Math.max(count, MAX_CHUNKS); i++) {
    deleteCookie(`${COOKIE_NAMES.PROGRESS_CHUNK_PREFIX}${i}`);
  }
  deleteCookie(COOKIE_NAMES.PROGRESS_META);
  deleteCookie(COOKIE_NAMES.PREFS);
}
