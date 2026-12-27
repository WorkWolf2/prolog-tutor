import React, { useEffect, useState } from 'react';
import {
  BookMarked,
  FileText,
  BarChart3,
  ClipboardCheck,
  Terminal,
  Lock,
  CheckCircle2,
  GraduationCap,
} from 'lucide-react';
import { LESSONS, MODULES, getLessonById } from './data/curriculum';
import { EXAM_EXERCISES } from './data/examExercises';
import {
  computeModuleCompletion,
  computeOverallCompletion,
  computeVerificationScore,
  getExamExerciseProgress,
  getLessonProgress,
  isLessonUnlocked,
  loadProgress,
  resetAllProgress,
  saveProgress,
} from './core/progress';
import type { ExamExerciseProgress, UserProgress } from './types';
import { LessonView } from './components/LessonView';
import { ReviewDashboard } from './components/ReviewDashboard';
import { ExamExercisesView } from './components/ExamExercisesView';
import { PrologSandbox } from './components/PrologSandbox';
import { UnifiedTheoryView } from './components/UnifiedTheoryView';
import { CookieBanner } from './components/CookieBanner';
import { loadUserPrefsCookie, saveUserPrefsCookie } from './core/cookies';

type AppMode = 'lesson' | 'unified-theory' | 'exam' | 'review' | 'playground';

export const App: React.FC = () => {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [mode, setMode] = useState<AppMode>(() => {
    const prefs = loadUserPrefsCookie();
    if (
      prefs.mode === 'lesson' ||
      prefs.mode === 'exam' ||
      prefs.mode === 'review' ||
      prefs.mode === 'playground'
    ) {
      return prefs.mode;
    }
    return 'lesson';
  });
  const [activeLessonId, setActiveLessonId] = useState<string>(() => {
    const p = loadProgress();
    const prefs = loadUserPrefsCookie();
    if (prefs.activeLessonId) {
      const savedLesson = getLessonById(prefs.activeLessonId);
      if (savedLesson && isLessonUnlocked(savedLesson, p)) {
        return savedLesson.id;
      }
    }
    // Open the first unlocked incomplete lesson, or fallback to first lesson
    const next = LESSONS.find(
      (l) => isLessonUnlocked(l, p) && !getLessonProgress(p, l.id).completed
    );
    return next?.id ?? LESSONS[0].id;
  });

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    saveUserPrefsCookie({ mode, activeLessonId });
  }, [mode, activeLessonId]);

  const activeLesson = getLessonById(activeLessonId) ?? LESSONS[0];
  const activeLessonIndex = LESSONS.findIndex((l) => l.id === activeLesson.id);
  const nextLesson =
    activeLessonIndex >= 0 && activeLessonIndex + 1 < LESSONS.length
      ? LESSONS[activeLessonIndex + 1]
      : null;

  const overallPct = computeOverallCompletion(LESSONS, progress);

  const updateLessonProgress = (
    lessonId: string,
    updater: (prev: ReturnType<typeof getLessonProgress>) => ReturnType<typeof getLessonProgress>
  ) => {
    setProgress((prev) => {
      const current = getLessonProgress(prev, lessonId);
      const updated = updater(current);
      return {
        ...prev,
        lessons: {
          ...prev.lessons,
          [lessonId]: updated,
        },
      };
    });
  };

  const recordTopicAttempt = (topicTag: string, isCorrect: boolean) => {
    setProgress((prev) => {
      const existing = prev.topicStats[topicTag] ?? { attempts: 0, errors: 0 };
      return {
        ...prev,
        topicStats: {
          ...prev.topicStats,
          [topicTag]: {
            attempts: existing.attempts + 1,
            errors: existing.errors + (isCorrect ? 0 : 1),
            lastErrorAt: isCorrect ? existing.lastErrorAt : Date.now(),
          },
        },
      };
    });
  };

  const handleSelectLesson = (lessonId: string) => {
    const target = getLessonById(lessonId);
    if (!target) return;
    if (!isLessonUnlocked(target, progress)) return;
    setActiveLessonId(lessonId);
    setMode('lesson');
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <div className="sidebar__logo">
            <GraduationCap size={22} />
          </div>
          <div>
            <div className="sidebar__title">Prolog Tutor</div>
            <div className="sidebar__subtitle">Percorso Didattico</div>
          </div>
        </div>

        <div className="sidebar__overall">
          <div className="sidebar__overall-row">
            <span>Progresso totale</span>
            <strong>{overallPct}%</strong>
          </div>
          <div className="progress-bar">
            <div className="progress-bar__fill" style={{ width: `${overallPct}%` }} />
          </div>
        </div>

        <nav className="sidebar__nav">
          <button
            type="button"
            className={`nav-item ${mode === 'lesson' ? 'nav-item--active' : ''}`}
            onClick={() => setMode('lesson')}
          >
            <BookMarked size={16} />
            <span>Percorso di studio</span>
          </button>
          <button
            type="button"
            className={`nav-item ${mode === 'unified-theory' ? 'nav-item--active' : ''}`}
            onClick={() => setMode('unified-theory')}
          >
            <FileText size={16} />
            <span>Teoria unificata</span>
          </button>
          <button
            type="button"
            className={`nav-item ${mode === 'exam' ? 'nav-item--active' : ''}`}
            onClick={() => setMode('exam')}
          >
            <ClipboardCheck size={16} />
            <span>Esercitazioni d&apos;Esame</span>
          </button>
          <button
            type="button"
            className={`nav-item ${mode === 'review' ? 'nav-item--active' : ''}`}
            onClick={() => setMode('review')}
          >
            <BarChart3 size={16} />
            <span>Progressi e Ripasso</span>
          </button>
          <button
            type="button"
            className={`nav-item ${mode === 'playground' ? 'nav-item--active' : ''}`}
            onClick={() => setMode('playground')}
          >
            <Terminal size={16} />
            <span>Area Libera Prolog</span>
          </button>
        </nav>

        <div className="sidebar__modules">
          {MODULES.map((mod) => {
            const modPct = computeModuleCompletion(mod, progress);
            const modLessons = LESSONS.filter((l) => l.moduleId === mod.id);
            return (
              <div key={mod.id} className="sidebar__module">
                <div className="sidebar__module-head">
                  <span>
                    Modulo {mod.number} · {modPct}%
                  </span>
                </div>
                <div className="sidebar__module-title">{mod.title}</div>
                <div className="sidebar__lesson-list">
                  {modLessons.map((lesson) => {
                    const unlocked = isLessonUnlocked(lesson, progress);
                    const lp = getLessonProgress(progress, lesson.id);
                    const isActive = mode === 'lesson' && activeLesson.id === lesson.id;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        disabled={!unlocked}
                        className={`lesson-nav-btn ${
                          isActive ? 'lesson-nav-btn--active' : ''
                        } ${!unlocked ? 'lesson-nav-btn--locked' : ''}`}
                        onClick={() => handleSelectLesson(lesson.id)}
                        title={
                          unlocked
                            ? lesson.title
                            : 'Completa la lezione precedente per sbloccare'
                        }
                      >
                        <span className="lesson-nav-btn__icon">
                          {!unlocked ? (
                            <Lock size={13} />
                          ) : lp.completed ? (
                            <CheckCircle2 size={14} className="icon-ok" />
                          ) : (
                            <span className="lesson-nav-btn__num">{lesson.number}</span>
                          )}
                        </span>
                        <span className="lesson-nav-btn__text">{lesson.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      <main className="main-content">
        {mode === 'lesson' && (
          <LessonView
            lesson={activeLesson}
            lessonProgress={getLessonProgress(progress, activeLesson.id)}
            hasNextLesson={nextLesson !== null}
            isNextLessonUnlocked={
              nextLesson ? isLessonUnlocked(nextLesson, progress) : false
            }
            onMarkTheoryRead={() =>
              updateLessonProgress(activeLesson.id, (lp) => ({
                ...lp,
                theoryRead: true,
              }))
            }
            onRecordInteraction={(questionId, topicTag, isCorrect) => {
              recordTopicAttempt(topicTag, isCorrect);
              if (isCorrect) {
                updateLessonProgress(activeLesson.id, (lp) => ({
                  ...lp,
                  interactionsSolved: {
                    ...lp.interactionsSolved,
                    [questionId]: true,
                  },
                }));
              }
            }}
            onMarkLabVisited={() =>
              updateLessonProgress(activeLesson.id, (lp) => ({
                ...lp,
                labVisited: true,
              }))
            }
            onSaveCode={(key, code) =>
              updateLessonProgress(activeLesson.id, (lp) => ({
                ...lp,
                savedCode: {
                  ...lp.savedCode,
                  [key]: code,
                },
              }))
            }
            onRecordVerification={(itemId, topicTag, passed) => {
              recordTopicAttempt(topicTag, passed);
              updateLessonProgress(activeLesson.id, (lp) => {
                const nextVerificationPassed = {
                  ...lp.verificationPassed,
                  [itemId]: passed || Boolean(lp.verificationPassed[itemId]),
                };
                const score = computeVerificationScore(
                  activeLesson,
                  nextVerificationPassed
                );
                const completed = score === 100;
                return {
                  ...lp,
                  verificationPassed: nextVerificationPassed,
                  verificationScore: score,
                  completed,
                };
              });
            }}
            onGoNextLesson={() => {
              if (nextLesson && isLessonUnlocked(nextLesson, progress)) {
                setActiveLessonId(nextLesson.id);
              }
            }}
          />
        )}

        {mode === 'exam' && (
          <ExamExercisesView
            exercises={EXAM_EXERCISES}
            progress={progress}
            onUpdateExamProgress={(
              exerciseId: string,
              updater: (prev: ExamExerciseProgress) => ExamExerciseProgress
            ) => {
              setProgress((prev) => {
                const current = getExamExerciseProgress(prev, exerciseId);
                return {
                  ...prev,
                  examExercises: {
                    ...prev.examExercises,
                    [exerciseId]: updater(current),
                  },
                };
              });
            }}
          />
        )}

        {mode === 'unified-theory' && (
          <UnifiedTheoryView modules={MODULES} lessons={LESSONS} />
        )}

        {mode === 'review' && (
          <ReviewDashboard
            modules={MODULES}
            lessons={LESSONS}
            progress={progress}
            onSelectLesson={(lid) => handleSelectLesson(lid)}
            onResetProgress={() => {
              const fresh = resetAllProgress();
              setProgress(fresh);
              setActiveLessonId(LESSONS[0].id);
            }}
          />
        )}

        {mode === 'playground' && (
          <div className="playground">
            <header className="lesson__header">
              <h1 className="lesson__title">Area Libera Prolog</h1>
              <p className="lesson__subtitle">
                Scrivi programmi Prolog completi ed esegui qualsiasi query sull'interprete reale (tau-prolog). Il codice viene salvato automaticamente in locale.
              </p>
            </header>
            <div className="card">
              <PrologSandbox
                code={progress.playgroundCode}
                onChangeCode={(val) =>
                  setProgress((prev) => ({ ...prev, playgroundCode: val }))
                }
                suggestedQueries={[
                  { label: 'setof genitori di marcella', query: 'setof(X, genitore(X, marcella), Z).' },
                  { label: 'antenato(pietro, stefano)', query: 'antenato(pietro, stefano).' },
                  { label: 'figlio(stefano, Chi)', query: 'figlio(stefano, Chi).' },
                ]}
              />
            </div>
          </div>
        )}
      </main>
      <CookieBanner />
    </div>
  );
};

export default App;
