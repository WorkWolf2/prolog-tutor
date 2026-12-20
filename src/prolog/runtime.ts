import pl from 'tau-prolog';
import type { PrologAnswer, PrologQueryResult } from '../types';

const DEFAULT_LIMIT = 5000;
const DEFAULT_MAX_ANSWERS = 50;

function getPl(): any {
  return (pl as any)?.create ? pl : (pl as any)?.default;
}

function normalizeQuery(query: string): string {
  let q = query.trim();
  if (q.startsWith('?-')) {
    q = q.slice(2).trim();
  }
  if (q && !q.endsWith('.')) {
    q += '.';
  }
  return q;
}

function formatError(err: any): string {
  if (!err) return 'Errore sconosciuto';
  if (typeof err === 'string') return err;
  try {
    const engine = getPl();
    if (engine?.format_answer) {
      return engine.format_answer(err);
    }
  } catch {
    // ignore
  }
  if (err.args && Array.isArray(err.args)) {
    return `${err.id || 'error'}(${err.args.map((a: any) => a?.toString?.() ?? String(a)).join(', ')})`;
  }
  return err.toString ? err.toString() : String(err);
}

/**
 * Extracts variable bindings from a tau-prolog Substitution object.
 */
function extractBindings(session: any, answer: any): PrologAnswer {
  const bindings: Record<string, string> = {};
  const engine = getPl();
  const formatted: string = session.format_answer(answer);

  if (answer && answer.links) {
    for (const [varName, term] of Object.entries<any>(answer.links)) {
      if (varName.startsWith('_')) continue;
      try {
        // Resolve the term in the substitution
        const resolved = answer.lookup ? answer.lookup(varName) : term;
        bindings[varName] = resolved && typeof resolved.toString === 'function'
          ? resolved.toString()
          : engine.format_answer
            ? String(resolved)
            : String(term);
      } catch {
        bindings[varName] = String(term);
      }
    }
  }

  return { bindings, formatted };
}

/**
 * Consults a Prolog program and executes a query using a real tau-prolog session.
 */
export async function runPrologQuery(
  program: string,
  rawQuery: string,
  options?: { maxAnswers?: number; stepLimit?: number }
): Promise<PrologQueryResult> {
  const start = performance.now();
  const engine = getPl();
  const maxAnswers = options?.maxAnswers ?? DEFAULT_MAX_ANSWERS;
  const stepLimit = options?.stepLimit ?? DEFAULT_LIMIT;

  const query = normalizeQuery(rawQuery);
  if (!query) {
    return {
      ok: false,
      answers: [],
      hasMore: false,
      error: 'Inserisci una query valida (es. genitore(X, marcella).).',
      elapsedMs: 0,
    };
  }

  const session = engine.create(stepLimit);
  const fullProgram = `:- set_prolog_flag(unknown, fail).\n${program || ''}`;

  // 1. Consult program
  const consultErr = await new Promise<string | null>((resolve) => {
    session.consult(fullProgram, {
      success: () => resolve(null),
      error: (err: any) => resolve(formatError(err)),
    });
  });

  if (consultErr) {
    return {
      ok: false,
      answers: [],
      hasMore: false,
      error: `Errore di sintassi nel programma: ${consultErr}`,
      elapsedMs: Math.round(performance.now() - start),
    };
  }

  // 2. Parse query
  const queryErr = await new Promise<string | null>((resolve) => {
    session.query(query, {
      success: () => resolve(null),
      error: (err: any) => resolve(formatError(err)),
    });
  });

  if (queryErr) {
    return {
      ok: false,
      answers: [],
      hasMore: false,
      error: `Errore nella query: ${queryErr}`,
      elapsedMs: Math.round(performance.now() - start),
    };
  }

  // 3. Collect answers up to maxAnswers
  const answers: PrologAnswer[] = [];
  let runtimeError: string | undefined;
  let hasMore = false;

  for (let i = 0; i <= maxAnswers; i++) {
    const step = await new Promise<{ type: 'answer' | 'fail' | 'limit' | 'error'; payload?: any }>((resolve) => {
      session.answer({
        success: (ans: any) => resolve({ type: 'answer', payload: ans }),
        fail: () => resolve({ type: 'fail' }),
        limit: () => resolve({ type: 'limit' }),
        error: (err: any) => resolve({ type: 'error', payload: err }),
      });
    });

    if (step.type === 'fail') {
      break;
    }
    if (step.type === 'limit') {
      runtimeError = 'Limite di inferenza raggiunto (possibile ricorsione infinita).';
      break;
    }
    if (step.type === 'error') {
      runtimeError = formatError(step.payload);
      break;
    }
    if (step.type === 'answer') {
      if (i === maxAnswers) {
        hasMore = true;
        break;
      }
      answers.push(extractBindings(session, step.payload));
    }
  }

  return {
    ok: !runtimeError,
    answers,
    hasMore,
    error: runtimeError,
    elapsedMs: Math.round(performance.now() - start),
  };
}
