import React, { useState } from 'react';
import { Play, RotateCcw, Terminal, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { runPrologQuery } from '../prolog/runtime';
import type { PrologQueryResult } from '../types';

interface PrologSandboxProps {
  code: string;
  onChangeCode: (newCode: string) => void;
  defaultQuery?: string;
  suggestedQueries?: { label: string; query: string }[];
  onResetCode?: () => void;
  readOnlyCode?: boolean;
  compact?: boolean;
}

export const PrologSandbox: React.FC<PrologSandboxProps> = ({
  code,
  onChangeCode,
  defaultQuery = '',
  suggestedQueries = [],
  onResetCode,
  readOnlyCode = false,
  compact = false,
}) => {
  const [query, setQuery] = useState(defaultQuery || suggestedQueries[0]?.query || '');
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PrologQueryResult | null>(null);

  const executeQuery = async (qToRun?: string) => {
    const target = (qToRun ?? query).trim();
    if (!target) return;
    if (qToRun !== undefined) setQuery(qToRun);
    setRunning(true);
    try {
      const res = await runPrologQuery(code, target);
      setResult(res);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className={`sandbox ${compact ? 'sandbox--compact' : ''}`}>
      <div className="sandbox__editor-wrap">
        <div className="sandbox__bar">
          <span className="sandbox__bar-title">Base di conoscenza (Prolog)</span>
          {onResetCode && !readOnlyCode && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={onResetCode}
              title="Ripristina codice iniziale"
            >
              <RotateCcw size={14} /> Ripristina
            </button>
          )}
        </div>
        <textarea
          className="sandbox__textarea"
          value={code}
          onChange={(e) => onChangeCode(e.target.value)}
          readOnly={readOnlyCode}
          spellCheck={false}
          rows={compact ? 7 : 11}
          placeholder="% Scrivi qui fatti e regole Prolog..."
        />
      </div>

      <div className="sandbox__query-wrap">
        {suggestedQueries.length > 0 && (
          <div className="sandbox__suggestions">
            <span className="sandbox__suggestions-label">Query rapide:</span>
            {suggestedQueries.map((sq, i) => (
              <button
                key={i}
                type="button"
                className="chip"
                onClick={() => executeQuery(sq.query)}
              >
                {sq.label}
              </button>
            ))}
          </div>
        )}

        <form
          className="sandbox__query-form"
          onSubmit={(e) => {
            e.preventDefault();
            executeQuery();
          }}
        >
          <span className="sandbox__prompt">?-</span>
          <input
            type="text"
            className="sandbox__query-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Inserisci una query (es. genitore(X, marcella).)"
            spellCheck={false}
          />
          <button
            type="submit"
            className="btn btn--primary"
            disabled={running || !query.trim()}
          >
            <Play size={15} /> {running ? 'Esecuzione...' : 'Esegui'}
          </button>
        </form>

        {result && (
          <div className={`sandbox__output ${result.ok ? '' : 'sandbox__output--error'}`}>
            <div className="sandbox__output-header">
              <span className="sandbox__output-title">
                <Terminal size={14} /> Risultato
              </span>
              <span className="sandbox__output-meta">
                <Clock size={12} /> {result.elapsedMs} ms
              </span>
            </div>

            {!result.ok ? (
              <div className="sandbox__error">
                <AlertCircle size={16} />
                <span>{result.error}</span>
              </div>
            ) : result.answers.length === 0 ? (
              <div className="sandbox__false">false (no).</div>
            ) : (
              <div className="sandbox__answers">
                {result.answers.map((ans, idx) => (
                  <div key={idx} className="sandbox__answer-row">
                    <CheckCircle2 size={14} className="icon-ok" />
                    <code>{ans.formatted}</code>
                  </div>
                ))}
                {result.hasMore && (
                  <div className="sandbox__more">
                    …altre soluzioni presenti (limite visualizzazione raggiunto).
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
