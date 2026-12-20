import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Code2,
  HelpCircle,
  FlaskConical,
  CheckSquare,
  CheckCircle2,
  XCircle,
  Lightbulb,
  ChevronRight,
  Eye,
  RotateCcw,
} from 'lucide-react';
import type {
  ExerciseEvalResult,
  LessonDef,
  LessonProgress,
  TheoryBlock,
  VerificationExercise,
  VerificationQuiz,
} from '../types';
import { PrologSandbox } from './PrologSandbox';
import { evaluatePrologExercise } from '../core/evaluator';

export type LessonTab = 'theory' | 'examples' | 'interaction' | 'lab' | 'verification';

interface LessonViewProps {
  lesson: LessonDef;
  lessonProgress: LessonProgress;
  hasNextLesson: boolean;
  isNextLessonUnlocked: boolean;
  onMarkTheoryRead: () => void;
  onRecordInteraction: (questionId: string, topicTag: string, isCorrect: boolean) => void;
  onMarkLabVisited: () => void;
  onSaveCode: (key: string, code: string) => void;
  onRecordVerification: (itemId: string, topicTag: string, passed: boolean) => void;
  onGoNextLesson: () => void;
}

const TheoryBlockView: React.FC<{ block: TheoryBlock }> = ({ block }) => {
  switch (block.type) {
    case 'paragraph':
      return <p className="theory-p">{block.text}</p>;
    case 'list':
      return (
        <ul className="theory-list">
          {block.items?.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      );
    case 'code':
      return (
        <pre className="theory-code">
          <code>{block.code}</code>
        </pre>
      );
    case 'table':
      return (
        <div className="theory-table-wrap">
          <table className="theory-table">
            <thead>
              <tr>
                {block.headers?.map((h, i) => (
                  <th key={i}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows?.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'callout':
      return (
        <div className={`callout callout--${block.variant || 'info'}`}>
          {block.title && <div className="callout__title">{block.title}</div>}
          <div className="callout__text">{block.text}</div>
        </div>
      );
    default:
      return null;
  }
};

export const LessonView: React.FC<LessonViewProps> = ({
  lesson,
  lessonProgress,
  hasNextLesson,
  isNextLessonUnlocked,
  onMarkTheoryRead,
  onRecordInteraction,
  onMarkLabVisited,
  onSaveCode,
  onRecordVerification,
  onGoNextLesson,
}) => {
  const [tab, setTab] = useState<LessonTab>('theory');

  // Local state for example sandboxes so user can tweak & reset
  const [exampleCodes, setExampleCodes] = useState<Record<string, string>>({});
  // Local state for interaction selections
  const [selectedInteractions, setSelectedInteractions] = useState<Record<string, number>>({});
  // Local state for verification quiz selections
  const [selectedQuizzes, setSelectedQuizzes] = useState<Record<string, number>>({});
  // Local state for verification code evaluation results
  const [evalResults, setEvalResults] = useState<Record<string, ExerciseEvalResult>>({});
  const [evaluatingId, setEvaluatingId] = useState<string | null>(null);
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setTab('theory');
    const initEx: Record<string, string> = {};
    lesson.examples.forEach((ex) => {
      initEx[ex.id] = ex.program;
    });
    setExampleCodes(initEx);
    setSelectedInteractions({});
    setSelectedQuizzes({});
    setEvalResults({});
    setRevealedSolutions({});
    setShownHints({});
  }, [lesson.id]);

  const handleTabChange = (next: LessonTab) => {
    setTab(next);
    if (next === 'lab' && !lessonProgress.labVisited) {
      onMarkLabVisited();
    }
    if (next !== 'theory' && !lessonProgress.theoryRead) {
      onMarkTheoryRead();
    }
  };

  const labCode = lessonProgress.savedCode['lab'] ?? lesson.lab.starterCode;

  const handleEvaluateExercise = async (ex: VerificationExercise) => {
    const code = lessonProgress.savedCode[ex.id] ?? ex.starterCode;
    setEvaluatingId(ex.id);
    try {
      const res = await evaluatePrologExercise(code, ex);
      setEvalResults((prev) => ({ ...prev, [ex.id]: res }));
      onRecordVerification(ex.id, ex.topicTag, res.passed);
    } finally {
      setEvaluatingId(null);
    }
  };

  const handleSubmitQuiz = (quiz: VerificationQuiz, optionIndex: number) => {
    setSelectedQuizzes((prev) => ({ ...prev, [quiz.id]: optionIndex }));
    const passed = optionIndex === quiz.correctIndex;
    onRecordVerification(quiz.id, quiz.topicTag, passed);
  };

  const interactionsDoneCount = lesson.interactions.filter(
    (q) => lessonProgress.interactionsSolved[q.id]
  ).length;
  const verificationsDoneCount = lesson.verification.filter(
    (v) => lessonProgress.verificationPassed[v.id]
  ).length;

  return (
    <div className="lesson">
      <header className="lesson__header">
        <div className="lesson__meta">
          <span className="badge badge--indigo">Lezione {lesson.number}</span>
          <span className="lesson__source">{lesson.sourceRef}</span>
          {lessonProgress.completed && (
            <span className="badge badge--green">
              <CheckCircle2 size={13} /> Completata
            </span>
          )}
        </div>
        <h1 className="lesson__title">{lesson.title}</h1>
        <p className="lesson__subtitle">{lesson.subtitle}</p>
      </header>

      <nav className="lesson__tabs" aria-label="Fasi della lezione">
        <button
          type="button"
          className={`tab-btn ${tab === 'theory' ? 'tab-btn--active' : ''}`}
          onClick={() => handleTabChange('theory')}
        >
          <BookOpen size={16} />
          <span>Teoria</span>
          {lessonProgress.theoryRead && <CheckCircle2 size={13} className="tab-check" />}
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'examples' ? 'tab-btn--active' : ''}`}
          onClick={() => handleTabChange('examples')}
        >
          <Code2 size={16} />
          <span>Esempi ({lesson.examples.length})</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'interaction' ? 'tab-btn--active' : ''}`}
          onClick={() => handleTabChange('interaction')}
        >
          <HelpCircle size={16} />
          <span>
            Interazione ({interactionsDoneCount}/{lesson.interactions.length})
          </span>
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'lab' ? 'tab-btn--active' : ''}`}
          onClick={() => handleTabChange('lab')}
        >
          <FlaskConical size={16} />
          <span>Laboratorio</span>
        </button>
        <button
          type="button"
          className={`tab-btn ${tab === 'verification' ? 'tab-btn--active' : ''}`}
          onClick={() => handleTabChange('verification')}
        >
          <CheckSquare size={16} />
          <span>
            Verifica ({verificationsDoneCount}/{lesson.verification.length})
          </span>
        </button>
      </nav>

      <div className="lesson__body">
        {tab === 'theory' && (
          <div className="theory">
            {lesson.theory.map((sec) => (
              <section key={sec.id} className="card theory-section">
                <h2 className="theory-section__title">{sec.title}</h2>
                {sec.blocks.map((b, i) => (
                  <TheoryBlockView key={i} block={b} />
                ))}
              </section>
            ))}
            <div className="lesson__footer-nav">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  onMarkTheoryRead();
                  handleTabChange('examples');
                }}
              >
                Prosegui agli Esempi <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {tab === 'examples' && (
          <div className="examples">
            {lesson.examples.map((ex) => (
              <section key={ex.id} className="card example-card">
                <h2 className="example-card__title">{ex.title}</h2>
                <p className="example-card__desc">{ex.description}</p>
                <PrologSandbox
                  code={exampleCodes[ex.id] ?? ex.program}
                  onChangeCode={(val) =>
                    setExampleCodes((prev) => ({ ...prev, [ex.id]: val }))
                  }
                  defaultQuery={ex.query}
                  onResetCode={() =>
                    setExampleCodes((prev) => ({ ...prev, [ex.id]: ex.program }))
                  }
                  compact
                />
                <div className="callout callout--tip" style={{ marginTop: 14 }}>
                  <div className="callout__title">Spiegazione</div>
                  <div className="callout__text">{ex.explanation}</div>
                </div>
              </section>
            ))}
            <div className="lesson__footer-nav">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => handleTabChange('interaction')}
              >
                Passa all'Interazione <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {tab === 'interaction' && (
          <div className="interactions">
            {lesson.interactions.map((q, idx) => {
              const chosen = selectedInteractions[q.id];
              const alreadySolved = lessonProgress.interactionsSolved[q.id];
              const isAnswered = chosen !== undefined;
              const isCorrect = isAnswered ? chosen === q.correctIndex : alreadySolved;

              return (
                <section key={q.id} className="card quiz-card">
                  <div className="quiz-card__head">
                    <span className="badge badge--slate">
                      Domanda {idx + 1} · {q.topicTag}
                    </span>
                    {alreadySolved && (
                      <span className="badge badge--green">
                        <CheckCircle2 size={13} /> Superata
                      </span>
                    )}
                  </div>
                  <p className="quiz-card__prompt">{q.prompt}</p>
                  {q.codeSnippet && (
                    <pre className="theory-code">
                      <code>{q.codeSnippet}</code>
                    </pre>
                  )}
                  <div className="quiz-options">
                    {q.options.map((opt, optIdx) => {
                      let cls = 'quiz-option';
                      if (isAnswered && optIdx === chosen) {
                        cls +=
                          optIdx === q.correctIndex
                            ? ' quiz-option--correct'
                            : ' quiz-option--wrong';
                      } else if (isAnswered && optIdx === q.correctIndex) {
                        cls += ' quiz-option--correct';
                      }
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          className={cls}
                          onClick={() => {
                            setSelectedInteractions((prev) => ({
                              ...prev,
                              [q.id]: optIdx,
                            }));
                            onRecordInteraction(
                              q.id,
                              q.topicTag,
                              optIdx === q.correctIndex
                            );
                          }}
                        >
                          <span className="quiz-option__letter">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>
                  {(isAnswered || alreadySolved) && (
                    <div
                      className={`callout ${
                        isCorrect ? 'callout--tip' : 'callout--warning'
                      }`}
                      style={{ marginTop: 12 }}
                    >
                      <div className="callout__title">
                        {isCorrect ? 'Risposta corretta!' : 'Non proprio — osserva perché:'}
                      </div>
                      <div className="callout__text">{q.explanation}</div>
                    </div>
                  )}
                </section>
              );
            })}
            <div className="lesson__footer-nav">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => handleTabChange('lab')}
              >
                Vai al Laboratorio <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {tab === 'lab' && (
          <div className="lab">
            <section className="card">
              <h2 className="theory-section__title">{lesson.lab.title}</h2>
              <p className="theory-p">{lesson.lab.instructions}</p>
              <PrologSandbox
                code={labCode}
                onChangeCode={(val) => onSaveCode('lab', val)}
                suggestedQueries={lesson.lab.suggestedQueries}
                onResetCode={() => onSaveCode('lab', lesson.lab.starterCode)}
              />
              {lesson.lab.hints.length > 0 && (
                <div className="hints-box">
                  <div className="hints-box__title">
                    <Lightbulb size={15} /> Suggerimenti per sperimentare
                  </div>
                  <ul className="theory-list">
                    {lesson.lab.hints.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
            <div className="lesson__footer-nav">
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => handleTabChange('verification')}
              >
                Affronta la Verifica <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {tab === 'verification' && (
          <div className="verification">
            <div className="callout callout--info">
              <div className="callout__title">
                Valutazione della lezione ({lessonProgress.verificationScore}%)
              </div>
              <div className="callout__text">
                Completa tutte le prove di verifica per padroneggiare questa lezione e
                sbloccare la successiva. Gli esercizi di codice vengono valutati
                eseguendo test reali sull’interprete Prolog.
              </div>
            </div>

            {lesson.verification.map((item, idx) => {
              const passed = lessonProgress.verificationPassed[item.id];

              if (item.kind === 'quiz') {
                const chosen = selectedQuizzes[item.id];
                const isAnswered = chosen !== undefined;
                return (
                  <section key={item.id} className="card quiz-card">
                    <div className="quiz-card__head">
                      <span className="badge badge--slate">
                        Prova {idx + 1} · Quiz · {item.topicTag}
                      </span>
                      {passed && (
                        <span className="badge badge--green">
                          <CheckCircle2 size={13} /> Superata
                        </span>
                      )}
                    </div>
                    <p className="quiz-card__prompt">{item.prompt}</p>
                    <div className="quiz-options">
                      {item.options.map((opt, optIdx) => {
                        let cls = 'quiz-option';
                        if (isAnswered && optIdx === chosen) {
                          cls +=
                            optIdx === item.correctIndex
                              ? ' quiz-option--correct'
                              : ' quiz-option--wrong';
                        } else if (isAnswered && optIdx === item.correctIndex) {
                          cls += ' quiz-option--correct';
                        }
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            className={cls}
                            onClick={() => handleSubmitQuiz(item, optIdx)}
                          >
                            <span className="quiz-option__letter">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                    {(isAnswered || passed) && (
                      <div
                        className={`callout ${
                          (isAnswered ? chosen === item.correctIndex : passed)
                            ? 'callout--tip'
                            : 'callout--warning'
                        }`}
                        style={{ marginTop: 12 }}
                      >
                        <div className="callout__title">
                          {(isAnswered ? chosen === item.correctIndex : passed)
                            ? 'Corretto!'
                            : 'Risposta errata'}
                        </div>
                        <div className="callout__text">{item.explanation}</div>
                      </div>
                    )}
                  </section>
                );
              }

              // Prolog code exercise
              const code = lessonProgress.savedCode[item.id] ?? item.starterCode;
              const evalRes = evalResults[item.id];
              const isEval = evaluatingId === item.id;

              return (
                <section key={item.id} className="card exercise-card">
                  <div className="quiz-card__head">
                    <span className="badge badge--indigo">
                      Prova {idx + 1} · Esercizio Prolog · {item.topicTag}
                    </span>
                    {passed && (
                      <span className="badge badge--green">
                        <CheckCircle2 size={13} /> Superato
                      </span>
                    )}
                  </div>
                  <h3 className="exercise-card__title">{item.title}</h3>
                  <p className="theory-p">{item.prompt}</p>

                  <PrologSandbox
                    code={code}
                    onChangeCode={(val) => onSaveCode(item.id, val)}
                    defaultQuery={item.tests[0]?.query}
                    onResetCode={() => onSaveCode(item.id, item.starterCode)}
                    compact
                  />

                  <div className="exercise-actions">
                    <button
                      type="button"
                      className="btn btn--primary"
                      disabled={isEval}
                      onClick={() => handleEvaluateExercise(item)}
                    >
                      <CheckSquare size={16} />{' '}
                      {isEval ? 'Verifica in corso...' : 'Verifica soluzione con test automatici'}
                    </button>

                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() =>
                        setShownHints((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                    >
                      <Lightbulb size={15} /> Suggerimenti
                    </button>

                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() =>
                        setRevealedSolutions((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                    >
                      <Eye size={15} />{' '}
                      {revealedSolutions[item.id] ? 'Nascondi soluzione' : 'Mostra soluzione'}
                    </button>

                    {passed && (
                      <button
                        type="button"
                        className="btn btn--ghost"
                        onClick={() => {
                          onSaveCode(item.id, item.starterCode);
                          setEvalResults((prev) => {
                            const copy = { ...prev };
                            delete copy[item.id];
                            return copy;
                          });
                        }}
                      >
                        <RotateCcw size={15} /> Ripeti esercizio
                      </button>
                    )}
                  </div>

                  {shownHints[item.id] && (
                    <div className="hints-box" style={{ marginTop: 12 }}>
                      <ul className="theory-list">
                        {item.hints.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {revealedSolutions[item.id] && (
                    <div className="callout callout--info" style={{ marginTop: 12 }}>
                      <div className="callout__title">Soluzione di riferimento</div>
                      <pre className="theory-code" style={{ marginTop: 8, marginBottom: 0 }}>
                        <code>{item.solutionCode}</code>
                      </pre>
                    </div>
                  )}

                  {evalRes && (
                    <div className="test-results">
                      {evalRes.compileError && (
                        <div className="sandbox__error">{evalRes.compileError}</div>
                      )}
                      {evalRes.testResults.map((tr) => (
                        <div
                          key={tr.testId}
                          className={`test-row ${
                            tr.passed ? 'test-row--pass' : 'test-row--fail'
                          }`}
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
              );
            })}

            {lessonProgress.completed && hasNextLesson && isNextLessonUnlocked && (
              <div className="lesson__footer-nav">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={onGoNextLesson}
                >
                  Passa alla Lezione successiva <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
