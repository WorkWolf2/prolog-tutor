import { runPrologQuery } from '../prolog/runtime';
import type {
  ExamEvaluationResult,
  ExamExerciseDef,
  ExerciseEvalResult,
  PrologTestCase,
  TestCaseResult,
  VerificationExercise,
} from '../types';

function normalizeTerm(val: string): string {
  return val.replace(/\s+/g, '');
}

async function runSingleTest(program: string, test: PrologTestCase): Promise<TestCaseResult> {
  const fullProgram = test.setupCode ? `${program}\n\n${test.setupCode}` : program;
  const res = await runPrologQuery(fullProgram, test.query, { maxAnswers: 50, stepLimit: 3000 });

  if (!res.ok) {
    return {
      testId: test.id,
      description: test.description,
      passed: false,
      details: res.error || 'Errore durante l\'esecuzione del test.',
    };
  }

  if (test.expect === 'true') {
    const passed = res.answers.length > 0;
    return {
      testId: test.id,
      description: test.description,
      passed,
      details: passed
        ? 'La query ha restituito true/yes come atteso.'
        : 'Atteso true/yes, ma la query ha fallito (false/no).',
    };
  }

  if (test.expect === 'false') {
    const passed = res.answers.length === 0;
    return {
      testId: test.id,
      description: test.description,
      passed,
      details: passed
        ? 'La query ha restituito false/no come atteso.'
        : `Atteso false/no, ma sono state trovate ${res.answers.length} soluzioni (${res.answers.map(a => a.formatted).join('; ')}).`,
    };
  }

  // expect === 'bindings'
  const varName = test.expectedVariable;
  if (!varName) {
    return {
      testId: test.id,
      description: test.description,
      passed: false,
      details: 'Configurazione test non valida: variabile attesa mancante.',
    };
  }

  const actualValues = res.answers
    .map((a) => a.bindings[varName])
    .filter((v): v is string => v !== undefined)
    .map(normalizeTerm);

  if (test.exactCount !== undefined && actualValues.length !== test.exactCount) {
    return {
      testId: test.id,
      description: test.description,
      passed: false,
      details: `Attese ${test.exactCount} soluzioni per ${varName}, trovate ${actualValues.length} (${actualValues.join(', ') || 'nessuna'}).`,
    };
  }

  if (test.expectedValues) {
    const expectedNorm = test.expectedValues.map(normalizeTerm);
    if (test.exactOrder) {
      const passed =
        actualValues.length === expectedNorm.length &&
        actualValues.every((v, idx) => v === expectedNorm[idx]);
      return {
        testId: test.id,
        description: test.description,
        passed,
        details: passed
          ? `Soluzioni corrette nell'ordine atteso: ${actualValues.join(', ')}.`
          : `Atteso [${expectedNorm.join(', ')}], ottenuto [${actualValues.join(', ') || 'nessuna'}].`,
      };
    } else {
      const actualSet = new Set(actualValues);
      const expectedSet = new Set(expectedNorm);
      const missing = expectedNorm.filter((x) => !actualSet.has(x));
      const extra = actualValues.filter((x) => !expectedSet.has(x));
      const passed = missing.length === 0 && extra.length === 0;
      return {
        testId: test.id,
        description: test.description,
        passed,
        details: passed
          ? `Tutte le soluzioni attese trovate: ${[...actualSet].join(', ')}.`
          : [
              missing.length ? `Mancanti: ${missing.join(', ')}` : '',
              extra.length ? `Inattese: ${extra.join(', ')}` : '',
            ]
              .filter(Boolean)
              .join(' · '),
      };
    }
  }

  const passed = actualValues.length > 0;
  return {
    testId: test.id,
    description: test.description,
    passed,
    details: passed ? `Trovato ${varName} = ${actualValues.join(', ')}.` : `Nessun valore trovato per ${varName}.`,
  };
}

export async function evaluatePrologExercise(
  studentCode: string,
  exercise: VerificationExercise
): Promise<ExerciseEvalResult> {
  if (!studentCode.trim()) {
    return {
      passed: false,
      compileError: 'Scrivi almeno un fatto o una regola nell\'editor prima di eseguire i test.',
      testResults: [],
    };
  }

  const testResults: TestCaseResult[] = [];
  for (const test of exercise.tests) {
    const result = await runSingleTest(studentCode, test);
    testResults.push(result);
  }

  const passed = testResults.length > 0 && testResults.every((r) => r.passed);
  return {
    passed,
    testResults,
  };
}

/**
 * Evaluates an exam exercise behaviorally against all test cases and assigns
 * a university grade in /30 (trentesimi) with a concise motivation.
 */
export async function evaluateExamExercise(
  studentCode: string,
  exercise: ExamExerciseDef
): Promise<ExamEvaluationResult> {
  const maxGrade = exercise.maxGrade || 30;
  const evalResult = await evaluatePrologExercise(studentCode, {
    id: exercise.id,
    kind: 'prolog-code',
    topicTag: `Esame · ${exercise.difficulty}`,
    title: exercise.title,
    prompt: exercise.originalText,
    starterCode: exercise.starterCode,
    solutionCode: exercise.solutionCode,
    hints: exercise.hints,
    tests: exercise.tests,
  });

  const totalTests = exercise.tests.length;
  if (evalResult.compileError) {
    return {
      grade: 0,
      maxGrade,
      passed: false,
      fullScore: false,
      passedTests: 0,
      totalTests,
      motivation: `Insufficiente (0/${maxGrade}): impossibile eseguire i test (${evalResult.compileError})`,
      evalResult,
      evaluatedAt: Date.now(),
    };
  }

  const passedTests = evalResult.testResults.filter((t) => t.passed).length;
  const grade = totalTests > 0 ? Math.round((passedTests / totalTests) * maxGrade) : 0;
  const passed = grade >= 18;
  const fullScore = passedTests === totalTests && totalTests > 0;

  let motivation: string;
  if (fullScore) {
    motivation = `Eccellente (${maxGrade}/${maxGrade}): tutti i ${totalTests}/${totalTests} test comportamentali e i casi limite sono stati superati correttamente.`;
  } else if (grade >= 24) {
    motivation = `Buono (${grade}/${maxGrade}): superati ${passedTests} test su ${totalTests}. La struttura principale è corretta, ma alcuni casi limite o condizioni di bordo falliscono.`;
  } else if (grade >= 18) {
    motivation = `Sufficiente (${grade}/${maxGrade}): superati ${passedTests} test su ${totalTests}. Il comportamento di base è presente, ma occorre rivedere i casi falliti per raggiungere la piena correttezza.`;
  } else if (passedTests > 0) {
    motivation = `Insufficiente (${grade}/${maxGrade}): superati solo ${passedTests} test su ${totalTests}. Controlla i dettagli degli errori nei test falliti e consulta i suggerimenti progressivi.`;
  } else {
    motivation = `Insufficiente (0/${maxGrade}): nessun test superato (0/${totalTests}). Verifica il nome del predicato (${exercise.predicateSignature}), la sintassi Prolog e i casi base.`;
  }

  return {
    grade,
    maxGrade,
    passed,
    fullScore,
    passedTests,
    totalTests,
    motivation,
    evalResult,
    evaluatedAt: Date.now(),
  };
}
