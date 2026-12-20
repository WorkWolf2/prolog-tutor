import React from 'react';
import {
  Award,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  ArrowRight,
  Target,
  Lock,
} from 'lucide-react';
import type { LessonDef, ModuleDef, UserProgress } from '../types';
import {
  computeModuleCompletion,
  computeOverallCompletion,
  getLessonProgress,
  getWeakTopics,
  isLessonUnlocked,
} from '../core/progress';

interface ReviewDashboardProps {
  modules: ModuleDef[];
  lessons: LessonDef[];
  progress: UserProgress;
  onSelectLesson: (lessonId: string) => void;
  onResetProgress: () => void;
}

export const ReviewDashboard: React.FC<ReviewDashboardProps> = ({
  modules,
  lessons,
  progress,
  onSelectLesson,
  onResetProgress,
}) => {
  const overall = computeOverallCompletion(lessons, progress);
  const completedLessons = lessons.filter(
    (l) => getLessonProgress(progress, l.id).completed
  ).length;

  let totalVerifications = 0;
  let passedVerifications = 0;
  for (const l of lessons) {
    totalVerifications += l.verification.length;
    const lp = getLessonProgress(progress, l.id);
    passedVerifications += l.verification.filter((v) => lp.verificationPassed[v.id]).length;
  }

  const weakTopics = getWeakTopics(lessons, progress);

  return (
    <div className="dashboard">
      <header className="lesson__header">
        <h1 className="lesson__title">Valutazione, Progressi e Ripasso</h1>
        <p className="lesson__subtitle">
          Monitora il completamento dei moduli, i risultati delle verifiche e gli argomenti su cui concentrare il ripasso.
        </p>
      </header>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--indigo">
            <Target size={20} />
          </div>
          <div>
            <div className="stat-card__value">{overall}%</div>
            <div className="stat-card__label">Completamento totale</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--green">
            <BookOpen size={20} />
          </div>
          <div>
            <div className="stat-card__value">
              {completedLessons} / {lessons.length}
            </div>
            <div className="stat-card__label">Lezioni completate</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--amber">
            <Award size={20} />
          </div>
          <div>
            <div className="stat-card__value">
              {passedVerifications} / {totalVerifications}
            </div>
            <div className="stat-card__label">Prove di verifica superate</div>
          </div>
        </div>
      </div>

      <section className="card">
        <h2 className="theory-section__title">Avanzamento per Modulo e Lezione</h2>
        <div className="module-progress-list">
          {modules.map((mod) => {
            const pct = computeModuleCompletion(mod, progress);
            const modLessons = lessons.filter((l) => l.moduleId === mod.id);
            return (
              <div key={mod.id} className="module-progress-item">
                <div className="module-progress-item__head">
                  <div>
                    <strong>
                      Modulo {mod.number}: {mod.title}
                    </strong>
                    <div className="muted-sm">{mod.sourceFile}</div>
                  </div>
                  <span className="badge badge--indigo">{pct}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-bar__fill" style={{ width: `${pct}%` }} />
                </div>
                <div className="lesson-score-list">
                  {modLessons.map((l) => {
                    const lp = getLessonProgress(progress, l.id);
                    const unlocked = isLessonUnlocked(l, progress);
                    return (
                      <div key={l.id} className="lesson-score-row">
                        <span>
                          {!unlocked ? (
                            <Lock size={13} style={{ marginRight: 4, verticalAlign: 'text-bottom' }} />
                          ) : lp.completed ? (
                            <CheckCircle2 size={14} className="icon-ok" />
                          ) : (
                            <span className="dot-pending" />
                          )}{' '}
                          Lezione {l.number} — {l.title}
                        </span>
                        <div className="lesson-score-row__right">
                          <span className="muted-sm">
                            Verifica: {lp.verificationScore}%
                          </span>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm"
                            disabled={!unlocked}
                            onClick={() => onSelectLesson(l.id)}
                          >
                            {unlocked ? (
                              <>
                                Apri <ArrowRight size={13} />
                              </>
                            ) : (
                              'Bloccata'
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card">
        <h2 className="theory-section__title">
          <AlertTriangle size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
          Argomenti da ripassare (errori frequenti)
        </h2>
        {weakTopics.length === 0 ? (
          <p className="theory-p">
            Nessun errore registrato finora! Continua a svolgere le domande interattive e le verifiche per identificare eventuali punti deboli.
          </p>
        ) : (
          <div className="weak-topics-list">
            {weakTopics.map((wt) => (
              <div key={wt.topic} className="weak-topic-row">
                <div>
                  <div className="weak-topic-row__title">{wt.topic}</div>
                  <div className="muted-sm">
                    {wt.errors} errori su {wt.attempts} tentativi ({wt.errorRate}% tasso di errore)
                  </div>
                </div>
                <div className="weak-topic-row__actions">
                  {wt.lessonIds.map((lid) => {
                    const l = lessons.find((x) => x.id === lid);
                    if (!l) return null;
                    return (
                      <button
                        key={lid}
                        type="button"
                        className="btn btn--ghost btn--sm"
                        onClick={() => onSelectLesson(lid)}
                      >
                        Ripassa Lezione {l.number} <ArrowRight size={13} />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="dashboard__reset">
        <button
          type="button"
          className="btn btn--danger-outline"
          onClick={() => {
            if (
              window.confirm(
                'Vuoi davvero azzerare tutti i progressi salvati localmente?'
              )
            ) {
              onResetProgress();
            }
          }}
        >
          <RotateCcw size={15} /> Azzera tutti i progressi
        </button>
      </div>
    </div>
  );
};
