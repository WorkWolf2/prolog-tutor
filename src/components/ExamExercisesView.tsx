import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Eye,
  EyeOff,
  FileText,
  Filter,
  Lightbulb,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import type {
  ExamDifficulty,
  ExamEvaluationResult,
  ExamExerciseDef,
  ExamExerciseProgress,
  UserProgress,
} from '../types';
import { evaluateExamExercise } from '../core/evaluator';
import { getExamExerciseProgress } from '../core/progress';
import { PrologSandbox } from './PrologSandbox';

interface ExamExercisesViewProps {
  exercises: ExamExerciseDef[];
  progress: UserProgress;
  onUpdateExamProgress: (
    exerciseId: string,
    updater: (prev: ExamExerciseProgress) => ExamExerciseProgress
  ) => void;
}

const DIFFICULTY_LABEL: Record<ExamDifficulty, string> = {
  base: 'Base',
  intermedio: 'Intermedio',
  avanzato: 'Avanzato',
};

const DIFFICULTY_BADGE: Record<ExamDifficulty, string> = {
  base: 'badge badge--green',
  intermedio: 'badge badge--amber',
  avanzato: 'badge badge--indigo',
};

export const ExamExercisesView: React.FC<ExamExercisesViewProps> = ({
  exercises,
  progress,
  onUpdateExamProgress,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [difficultyFilter, setDifficultyFilter] = useState<ExamDifficulty | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'todo' | 'done'>('all');

  // Per-exercise transient UI state (isolated by exercise.id)
  const [evalByExercise, setEvalByExercise] = useState<Record<string, ExamEvaluationResult>>({});
  const [evaluatingId, setEvaluatingId] = useState<string | null>(null);
  const [revealedSolutionByExercise, setRevealedSolutionByExercise] = useState<
    Record<string, boolean>
  >({});

  const stats = useMemo(() => {
    let completed = 0;
    let fullScores = 0;
    const grades: number[] = [];

    for (const ex of exercises) {
      const ep = getExamExerciseProgress(progress, ex.id);
      if (ep.completed) completed++;
      if (ep.bestGrade !== undefined) {
        grades.push(ep.bestGrade);
        if (ep.bestGrade === ex.maxGrade) fullScores++;
      }
    }

    const avgGrade =
      grades.length > 0
        ? (grades.reduce((acc, g) => acc + g, 0) / grades.length).toFixed(1)
        : '—';

    return {
      total: exercises.length,
      completed,
      fullScores,
      avgGrade,
      evaluatedCount: grades.length,
      completionPct: exercises.length > 0 ? Math.round((completed / exercises.length) * 100) : 0,
    };
  }, [exercises, progress]);

  const filteredExercises = useMemo(() => {
    return exercises.filter((ex) => {
      if (difficultyFilter !== 'all' && ex.difficulty !== difficultyFilter) return false;
      const ep = getExamExerciseProgress(progress, ex.id);
      if (statusFilter === 'done' && !ep.completed) return false;
      if (statusFilter === 'todo' && ep.completed) return false;
      return true;
    });
  }, [exercises, difficultyFilter, statusFilter, progress]);

  const selectedExercise = selectedId
    ? exercises.find((e) => e.id === selectedId) ?? null
    : null;

  const handleEvaluate = async (exercise: ExamExerciseDef, currentCode: string) => {
    setEvaluatingId(exercise.id);
    try {
      const result = await evaluateExamExercise(currentCode, exercise);
      setEvalByExercise((prev) => ({ ...prev, [exercise.id]: result }));

      onUpdateExamProgress(exercise.id, (ep) => {
        const bestGrade =
          ep.bestGrade === undefined ? result.grade : Math.max(ep.bestGrade, result.grade);
        return {
          ...ep,
          code: currentCode,
          lastGrade: result.grade,
          bestGrade,
          lastMotivation: result.motivation,
          passedTests: result.passedTests,
          totalTests: result.totalTests,
          completed: ep.completed || result.passed,
          attempts: ep.attempts + 1,
        };
      });
    } finally {
      setEvaluatingId(null);
    }
  };

  // =========================================================================
  // WORKSPACE VIEW (single selected exercise with independent terminal)
  // =========================================================================
  if (selectedExercise) {
    const ep = getExamExerciseProgress(progress, selectedExercise.id);
    const code = ep.code ?? selectedExercise.starterCode;
    const evalRes = evalByExercise[selectedExercise.id];
    const isEvaluating = evaluatingId === selectedExercise.id;
    const isSolutionRevealed = Boolean(revealedSolutionByExercise[selectedExercise.id]);

    const currentIdx = exercises.findIndex((e) => e.id === selectedExercise.id);
    const prevExercise = currentIdx > 0 ? exercises[currentIdx - 1] : null;
    const nextExercise =
      currentIdx >= 0 && currentIdx + 1 < exercises.length ? exercises[currentIdx + 1] : null;

    const unlockedHints = Math.min(ep.unlockedHints, selectedExercise.hints.length);
    const hasMoreHints = unlockedHints < selectedExercise.hints.length;

    return (
      <div className="lesson">
        <div className="exam-topbar">
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => setSelectedId(null)}
          >
            <ArrowLeft size={15} /> Tutti gli esercizi
          </button>

          <div className="exam-topbar__nav">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={!prevExercise}
              onClick={() => prevExercise && setSelectedId(prevExercise.id)}
            >
              <ArrowLeft size={14} /> Prec.
            </button>
            <span className="exam-topbar__counter">
              Esercizio {selectedExercise.order} / {exercises.length}
            </span>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={!nextExercise}
              onClick={() => nextExercise && setSelectedId(nextExercise.id)}
            >
              Succ. <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Header & Metadata */}
        <header className="lesson__header">
          <div className="lesson__meta">
            <span className={DIFFICULTY_BADGE[selectedExercise.difficulty]}>
              Difficoltà: {DIFFICULTY_LABEL[selectedExercise.difficulty]}
            </span>
            <span className="badge badge--indigo">
              <code>{selectedExercise.predicateSignature}</code>
            </span>
            {ep.bestGrade !== undefined && (
              <span
                className={`badge ${
                  ep.bestGrade >= 18 ? 'badge--green' : 'badge--amber'
                }`}
              >
                <Award size={13} /> Miglior voto: {ep.bestGrade}/{selectedExercise.maxGrade}
              </span>
            )}
          </div>
          <h1 className="lesson__title">
            Esercizio {selectedExercise.order} — {selectedExercise.title}
          </h1>
          <div className="exam-source-row">
            <span>
              <FileText size={14} /> <strong>Traccia:</strong> {selectedExercise.sourceTrace}
            </span>
            <span>
              <Calendar size={14} /> <strong>Data esame:</strong> {selectedExercise.examDate}
            </span>
          </div>
        </header>

        {/* B. Traccia completa */}
        <section className="card">
          <h2 className="theory-section__title">Traccia dell&apos;esercizio</h2>
          <p className="theory-p" style={{ whiteSpace: 'pre-line' }}>
            {selectedExercise.originalText}
          </p>

          {selectedExercise.constraints && selectedExercise.constraints.length > 0 && (
            <div className="callout callout--info" style={{ marginTop: 14 }}>
              <div className="callout__title">Vincoli e note operative</div>
              <ul className="theory-list" style={{ marginTop: 6, marginBottom: 0 }}>
                {selectedExercise.constraints.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          {selectedExercise.examples && selectedExercise.examples.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <div className="exam-sublabel">Esempi dalla traccia</div>
              <pre className="theory-code">
                <code>{selectedExercise.examples.join('\n')}</code>
              </pre>
            </div>
          )}

          {selectedExercise.extraQueriesPrompt &&
            selectedExercise.extraQueriesPrompt.length > 0 && (
              <div className="callout callout--tip" style={{ marginTop: 14 }}>
                <div className="callout__title">
                  Interrogazioni (query) richieste nella traccia
                </div>
                <ul className="theory-list" style={{ marginTop: 6, marginBottom: 0 }}>
                  {selectedExercise.extraQueriesPrompt.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            )}

          <p className="exam-diff-reason">
            <strong>Criterio di difficoltà:</strong> {selectedExercise.difficultyReason}
          </p>
        </section>

        {/* A. Terminale Prolog indipendente */}
        <section className="card">
          <div className="quiz-card__head">
            <h2 className="theory-section__title" style={{ marginBottom: 0 }}>
              Terminale Prolog dedicato
            </h2>
            <span className="badge badge--indigo">Ambiente isolato · tau-prolog</span>
          </div>
          <p className="theory-p" style={{ marginTop: 8 }}>
            Scrivi la tua soluzione nell&apos;editor, testala liberamente con le query qui sotto e
            poi avvia la valutazione automatica in trentesimi. Il codice viene salvato
            automaticamente per questo esercizio.
          </p>

          <PrologSandbox
            key={selectedExercise.id}
            code={code}
            onChangeCode={(newCode) =>
              onUpdateExamProgress(selectedExercise.id, (prev) => ({
                ...prev,
                code: newCode,
              }))
            }
            defaultQuery={
              selectedExercise.suggestedQueries[0]?.query ??
              selectedExercise.tests[0]?.query ??
              ''
            }
            suggestedQueries={selectedExercise.suggestedQueries}
            onResetCode={() => {
              onUpdateExamProgress(selectedExercise.id, (prev) => ({
                ...prev,
                code: selectedExercise.starterCode,
              }));
              setEvalByExercise((prev) => {
                const copy = { ...prev };
                delete copy[selectedExercise.id];
                return copy;
              });
            }}
          />

          {/* E. Azioni correttore, suggerimenti e soluzione */}
          <div className="exercise-actions" style={{ marginTop: 18 }}>
            <button
              type="button"
              className="btn btn--primary"
              disabled={isEvaluating}
              onClick={() => handleEvaluate(selectedExercise, code)}
            >
              <CheckSquare size={16} />{' '}
              {isEvaluating
                ? 'Valutazione in corso...'
                : 'Valuta soluzione (Correttore automatico /30)'}
            </button>

            <button
              type="button"
              className="btn btn--ghost"
              disabled={!hasMoreHints}
              onClick={() =>
                onUpdateExamProgress(selectedExercise.id, (prev) => ({
                  ...prev,
                  unlockedHints: Math.min(
                    prev.unlockedHints + 1,
                    selectedExercise.hints.length
                  ),
                }))
              }
            >
              <Lightbulb size={15} />{' '}
              {unlockedHints === 0
                ? `Mostra suggerimento (1/${selectedExercise.hints.length})`
                : hasMoreHints
                  ? `Suggerimento successivo (${unlockedHints + 1}/${selectedExercise.hints.length})`
                  : `Tutti i suggerimenti sbloccati (${selectedExercise.hints.length}/${selectedExercise.hints.length})`}
            </button>

            <button
              type="button"
              className="btn btn--ghost"
              onClick={() =>
                setRevealedSolutionByExercise((prev) => ({
                  ...prev,
                  [selectedExercise.id]: !prev[selectedExercise.id],
                }))
              }
            >
              {isSolutionRevealed ? <EyeOff size={15} /> : <Eye size={15} />}{' '}
              {isSolutionRevealed ? 'Nascondi soluzione' : 'Mostra soluzione'}
            </button>

            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                onUpdateExamProgress(selectedExercise.id, (prev) => ({
                  ...prev,
                  code: selectedExercise.starterCode,
                }));
                setEvalByExercise((prev) => {
                  const copy = { ...prev };
                  delete copy[selectedExercise.id];
                  return copy;
                });
              }}
            >
              <RotateCcw size={15} /> Resetta codice
            </button>
          </div>
        </section>

        {/* Valutazione in trentesimi + Risultati test */}
        {(evalRes || ep.lastGrade !== undefined) && (
          <section className="card">
            <div className="exam-grade-header">
              <div>
                <h2 className="theory-section__title" style={{ marginBottom: 4 }}>
                  Valutazione automatica
                </h2>
                <p className="theory-p" style={{ marginBottom: 0 }}>
                  {evalRes ? evalRes.motivation : ep.lastMotivation}
                </p>
              </div>
              <div
                className={`exam-grade-box ${
                  (evalRes ? evalRes.grade : ep.lastGrade ?? 0) >= 18
                    ? 'exam-grade-box--pass'
                    : 'exam-grade-box--fail'
                }`}
              >
                <span className="exam-grade-box__value">
                  {evalRes ? evalRes.grade : ep.lastGrade}
                </span>
                <span className="exam-grade-box__max">/{selectedExercise.maxGrade}</span>
              </div>
            </div>

            {evalRes && (
              <div className="test-results" style={{ marginTop: 14 }}>
                {evalRes.evalResult.compileError && (
                  <div className="sandbox__error">{evalRes.evalResult.compileError}</div>
                )}
                {evalRes.evalResult.testResults.map((tr) => (
                  <div
                    key={tr.testId}
                    className={`test-row ${tr.passed ? 'test-row--pass' : 'test-row--fail'}`}
                  >
                    {tr.passed ? (
                      <CheckCircle2 size={16} className="icon-ok" />
                    ) : (
                      <XCircle size={16} className="icon-err" />
                    )}
                    <div>
                      <div className="test-row__desc">{tr.description}</div>
                      <div className="test-row__details">{tr.details}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* C. Suggerimenti progressivi */}
        {unlockedHints > 0 && (
          <section className="card">
            <h2 className="theory-section__title">
              Suggerimenti progressivi ({unlockedHints} / {selectedExercise.hints.length})
            </h2>
            <div className="exam-hints-list">
              {selectedExercise.hints.slice(0, unlockedHints).map((hint, idx) => (
                <div key={idx} className="hints-box">
                  <strong>Suggerimento {idx + 1}:</strong> {hint}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* D. Soluzione su richiesta */}
        {isSolutionRevealed && (
          <section className="card">
            <h2 className="theory-section__title">Soluzione completa e spiegazione</h2>
            <pre className="theory-code">
              <code>{selectedExercise.solutionCode}</code>
            </pre>
            <div className="callout callout--info" style={{ marginTop: 12 }}>
              <div className="callout__title">Ragionamento e funzionamento dei predicati</div>
              <div className="callout__text" style={{ whiteSpace: 'pre-line' }}>
                {selectedExercise.solutionExplanation}
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }

  // =========================================================================
  // CATALOG / LIST VIEW
  // =========================================================================
  return (
    <div className="dashboard">
      <header className="lesson__header">
        <div className="lesson__meta">
          <span className="badge badge--indigo">Tracce d&apos;Esame EMC</span>
          <span className="badge badge--green">Valutazione automatica in /30</span>
        </div>
        <h1 className="lesson__title">Esercitazioni d&apos;Esame Prolog</h1>
        <p className="lesson__subtitle">
          Tutti i {exercises.length} esercizi Prolog estratti dalle tracce d&apos;esame, ordinati
          per difficoltà crescente. Ogni esercizio dispone di un terminale Prolog indipendente,
          suggerimenti progressivi, soluzione commentata e correttore automatico in trentesimi.
        </p>
      </header>

      {/* Riepilogo avanzamento */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--indigo">
            <Target size={20} />
          </div>
          <div>
            <div className="stat-card__value">{stats.completionPct}%</div>
            <div className="stat-card__label">Completamento esercitazioni</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--green">
            <BookOpen size={20} />
          </div>
          <div>
            <div className="stat-card__value">
              {stats.completed} / {stats.total}
            </div>
            <div className="stat-card__label">Esercizi superati (≥ 18/30)</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card__icon stat-card__icon--amber">
            <Award size={20} />
          </div>
          <div>
            <div className="stat-card__value">
              {stats.avgGrade}
              {stats.avgGrade !== '—' ? ' / 30' : ''}
            </div>
            <div className="stat-card__label">
              Media voti ({stats.fullScores} con 30/30)
            </div>
          </div>
        </div>
      </div>

      {/* Filtri */}
      <section className="card exam-filters-bar">
        <div className="exam-filter-group">
          <span className="exam-filter-label">
            <Filter size={14} /> Difficoltà:
          </span>
          {(['all', 'base', 'intermedio', 'avanzato'] as const).map((level) => (
            <button
              key={level}
              type="button"
              className={`chip ${difficultyFilter === level ? 'chip--active' : ''}`}
              onClick={() => setDifficultyFilter(level)}
            >
              {level === 'all' ? 'Tutte' : DIFFICULTY_LABEL[level]}
            </button>
          ))}
        </div>

        <div className="exam-filter-group">
          <span className="exam-filter-label">Stato:</span>
          {(
            [
              { id: 'all', label: 'Tutti' },
              { id: 'todo', label: 'Da completare' },
              { id: 'done', label: 'Completati' },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              className={`chip ${statusFilter === st.id ? 'chip--active' : ''}`}
              onClick={() => setStatusFilter(st.id)}
            >
              {st.label}
            </button>
          ))}
        </div>
      </section>

      {/* Elenco esercizi */}
      <div className="exam-list">
        {filteredExercises.length === 0 ? (
          <div className="card">
            <p className="theory-p" style={{ marginBottom: 0 }}>
              Nessun esercizio corrisponde ai filtri selezionati.
            </p>
          </div>
        ) : (
          filteredExercises.map((ex) => {
            const ep = getExamExerciseProgress(progress, ex.id);
            const hasSavedDraft =
              ep.code !== undefined && ep.code.trim() !== ex.starterCode.trim();

            return (
              <div
                key={ex.id}
                className={`card exam-card ${ep.completed ? 'exam-card--done' : ''}`}
              >
                <div className="exam-card__top">
                  <div className="exam-card__badges">
                    <span className="exam-card__num">#{ex.order}</span>
                    <span className={DIFFICULTY_BADGE[ex.difficulty]}>
                      {DIFFICULTY_LABEL[ex.difficulty]}
                    </span>
                    <span className="badge badge--indigo">
                      <code>{ex.predicateSignature}</code>
                    </span>
                    {ep.completed ? (
                      <span className="badge badge--green">
                        <CheckCircle2 size={13} /> Completato
                      </span>
                    ) : hasSavedDraft ? (
                      <span className="badge badge--amber">In corso</span>
                    ) : null}
                  </div>

                  <div className="exam-card__grade">
                    {ep.bestGrade !== undefined ? (
                      <span
                        className={`exam-grade-pill ${
                          ep.bestGrade >= 18
                            ? 'exam-grade-pill--pass'
                            : 'exam-grade-pill--fail'
                        }`}
                      >
                        {ep.bestGrade}/{ex.maxGrade}
                      </span>
                    ) : (
                      <span className="exam-grade-pill exam-grade-pill--none">
                        —/{ex.maxGrade}
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="exam-card__title">{ex.title}</h3>
                <p className="exam-card__source">
                  {ex.sourceTrace} · {ex.examDate}
                </p>
                <p className="exam-card__reason">{ex.difficultyReason}</p>

                <div className="exam-card__footer">
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={() => setSelectedId(ex.id)}
                  >
                    {ep.completed
                      ? 'Rivedi / Migliora'
                      : hasSavedDraft
                        ? 'Riprendi esercizio'
                        : 'Apri esercizio'}{' '}
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
