import React from 'react';
import { Printer, BookOpen } from 'lucide-react';
import type { LessonDef, ModuleDef } from '../types';
import { TheoryBlockView } from './TheoryBlockView';

interface UnifiedTheoryViewProps {
  modules: ModuleDef[];
  lessons: LessonDef[];
}

export const UnifiedTheoryView: React.FC<UnifiedTheoryViewProps> = ({
  modules,
  lessons,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="unified-theory">
      <header className="lesson__header unified-theory__header">
        <div>
          <div className="lesson__meta">
            <span className="badge badge--indigo">
              <BookOpen size={13} /> Dispensa completa
            </span>
            <span className="lesson__source">
              Moduli 1–{modules.length} · {lessons.length} lezioni
            </span>
          </div>
          <h1 className="lesson__title">Teoria Prolog Unificata</h1>
          <p className="lesson__subtitle">
            Tutto il percorso teorico raccolto in un unico testo continuo per lo studio e la stampa.
          </p>
        </div>

        <button
          type="button"
          className="btn btn--primary no-print"
          onClick={handlePrint}
        >
          <Printer size={16} /> Stampa / Salva PDF
        </button>
      </header>

      <nav className="card unified-theory__toc no-print" aria-label="Indice rapido">
        <div className="unified-theory__toc-title">Indice rapido</div>
        <div className="unified-theory__toc-grid">
          {modules.map((mod) => {
            const modLessons = lessons.filter((l) => l.moduleId === mod.id);
            return (
              <div key={mod.id} className="unified-theory__toc-mod">
                <a href={`#unified-${mod.id}`} className="unified-theory__toc-mod-link">
                  Modulo {mod.number}: {mod.title}
                </a>
                <ul>
                  {modLessons.map((l) => (
                    <li key={l.id}>
                      <a href={`#unified-${l.id}`}>
                        {l.number} — {l.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </nav>

      <article className="unified-theory__body">
        {modules.map((mod) => {
          const modLessons = lessons.filter((l) => l.moduleId === mod.id);
          return (
            <section
              key={mod.id}
              id={`unified-${mod.id}`}
              className="unified-module"
            >
              <div className="unified-module__banner">
                <div className="unified-module__kicker">Modulo {mod.number}</div>
                <h2 className="unified-module__title">{mod.title}</h2>
                <p className="unified-module__desc">{mod.description}</p>
                {mod.objectives.length > 0 && (
                  <div className="unified-module__objectives">
                    <strong>Obiettivi:</strong>
                    <ul className="theory-list">
                      {mod.objectives.map((obj, idx) => (
                        <li key={idx}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {modLessons.map((lesson) => (
                <section
                  key={lesson.id}
                  id={`unified-${lesson.id}`}
                  className="card unified-lesson"
                >
                  <div className="unified-lesson__header">
                    <span className="badge badge--slate">Lezione {lesson.number}</span>
                    <h3 className="unified-lesson__title">{lesson.title}</h3>
                    <p className="unified-lesson__subtitle">{lesson.subtitle}</p>
                  </div>

                  {lesson.theory.map((sec) => (
                    <div key={sec.id} className="unified-section">
                      <h4 className="unified-section__title">{sec.title}</h4>
                      {sec.blocks.map((b, i) => (
                        <TheoryBlockView key={i} block={b} />
                      ))}
                    </div>
                  ))}
                </section>
              ))}
            </section>
          );
        })}
      </article>
    </div>
  );
};
