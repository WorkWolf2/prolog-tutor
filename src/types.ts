export interface TheoryBlock {
  type: 'paragraph' | 'list' | 'code' | 'table' | 'callout';
  title?: string;
  text?: string;
  items?: string[];
  code?: string;
  headers?: string[];
  rows?: string[][];
  variant?: 'info' | 'warning' | 'tip';
}

export interface TheorySection {
  id: string;
  title: string;
  blocks: TheoryBlock[];
}

export interface LessonExample {
  id: string;
  title: string;
  description: string;
  program: string;
  query: string;
  explanation: string;
}

export interface InteractionQuestion {
  id: string;
  topicTag: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LabConfig {
  title: string;
  instructions: string;
  starterCode: string;
  suggestedQueries: { label: string; query: string }[];
  hints: string[];
}

export interface PrologTestCase {
  id: string;
  description: string;
  /** Optional extra facts/rules appended only during test evaluation */
  setupCode?: string;
  query: string;
  expect: 'true' | 'false' | 'bindings';
  /** For 'bindings': expected variable values across all returned answers (order-insensitive unless exactOrder is true) */
  expectedVariable?: string;
  expectedValues?: string[];
  exactCount?: number;
  exactOrder?: boolean;
}

export interface VerificationExercise {
  id: string;
  kind: 'prolog-code';
  topicTag: string;
  title: string;
  prompt: string;
  starterCode: string;
  solutionCode: string;
  hints: string[];
  tests: PrologTestCase[];
}

export interface VerificationQuiz {
  id: string;
  kind: 'quiz';
  topicTag: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type VerificationItem = VerificationExercise | VerificationQuiz;

export interface LessonDef {
  id: string;
  moduleId: string;
  number: string;
  title: string;
  subtitle: string;
  sourceRef: string;
  prerequisites: string[];
  theory: TheorySection[];
  examples: LessonExample[];
  interactions: InteractionQuestion[];
  lab: LabConfig;
  verification: VerificationItem[];
}

export interface ModuleDef {
  id: string;
  number: number;
  title: string;
  description: string;
  sourceFile: string;
  objectives: string[];
  lessonIds: string[];
}

export interface PrologAnswer {
  bindings: Record<string, string>;
  formatted: string;
}

export interface PrologQueryResult {
  ok: boolean;
  answers: PrologAnswer[];
  hasMore: boolean;
  error?: string;
  elapsedMs: number;
}

export interface TestCaseResult {
  testId: string;
  description: string;
  passed: boolean;
  details: string;
}

export interface ExerciseEvalResult {
  passed: boolean;
  compileError?: string;
  testResults: TestCaseResult[];
}

export interface TopicStat {
  attempts: number;
  errors: number;
  lastErrorAt?: number;
}

export interface LessonProgress {
  theoryRead: boolean;
  interactionsSolved: Record<string, boolean>;
  labVisited: boolean;
  verificationPassed: Record<string, boolean>;
  verificationScore: number; // 0..100
  completed: boolean;
  savedCode: Record<string, string>; // keyed by lab or exerciseId
}

export type ExamDifficulty = 'base' | 'intermedio' | 'avanzato';

export interface ExamExerciseDef {
  id: string;
  order: number;
  title: string;
  predicateSignature: string;
  difficulty: ExamDifficulty;
  difficultyReason: string;
  sourceTrace: string;
  examDate: string;
  originalText: string;
  constraints?: string[];
  examples?: string[];
  extraQueriesPrompt?: string[];
  starterCode: string;
  suggestedQueries: { label: string; query: string }[];
  hints: string[];
  solutionCode: string;
  solutionExplanation: string;
  maxGrade: number;
  tests: PrologTestCase[];
}

export interface ExamEvaluationResult {
  grade: number;
  maxGrade: number;
  passed: boolean;
  fullScore: boolean;
  passedTests: number;
  totalTests: number;
  motivation: string;
  evalResult: ExerciseEvalResult;
  evaluatedAt: number;
}

export interface ExamExerciseProgress {
  code?: string;
  unlockedHints: number;
  lastGrade?: number;
  bestGrade?: number;
  lastMotivation?: string;
  passedTests?: number;
  totalTests?: number;
  completed: boolean;
  attempts: number;
}

export interface UserProgress {
  lessons: Record<string, LessonProgress>;
  topicStats: Record<string, TopicStat>;
  examExercises: Record<string, ExamExerciseProgress>;
  playgroundCode: string;
  lastUpdated: number;
}
