import type { ExamExerciseDef } from '../types';

const PROF_FACTS = `insegna(lorena, informatica).
insegna(aldo, informatica).
insegna(lorena, basi_di_dati).
insegna(alessia, matematica).
insegna(mario, basi_di_dati).

frequenta(andrea, matematica).
frequenta(carlo, informatica).
frequenta(paolo, basi_di_dati).
frequenta(elisa, informatica).
frequenta(carlo, basi_di_dati).`;

export const EXAM_EXERCISES: ExamExerciseDef[] = [
  // =========================================================================
  // LIVELLO BASE (1 - 3)
  // =========================================================================
  {
    id: 'exam-01-professore-base',
    order: 1,
    title: 'Relazione professore/2 e interrogazioni base',
    predicateSignature: 'professore/2',
    difficulty: 'base',
    difficultyReason:
      'Una sola regola non ricorsiva con congiunzione di due fatti e interrogazioni semplici con una variabile libera.',
    sourceTrace: 'Traccia_EMC_07_01_26.pdf (Prove A1, C1) e Traccia_EMC_07_01_26 AP.pdf',
    examDate: '7 Gennaio 2026',
    originalText:
      'Si scriva in PROLOG la relazione professore(X, Y) partendo dai fatti:\n• insegna(X, Y) vero se il professore X è titolare del corso Y, e\n• frequenta(X, Y) che è vero se lo studente X frequenta il corso Y.\nSi supponga che le relazioni insegna e frequenta contengano i fatti precaricati nell’editor.',
    constraints: [
      'Il primo argomento X di professore(X, Y) è il professore; il secondo argomento Y è lo studente.',
      'Mantieni i fatti insegna/2 e frequenta/2 già presenti nell’editor.',
    ],
    extraQueriesPrompt: [
      '(A1, C1) Come si interroga PROLOG per capire chi sono i professori dello studente "andrea"?',
      '(A1, C1) Come si interroga PROLOG per capire chi sono gli studenti della professoressa "lorena"?',
      '(AP) Come si interroga PROLOG per capire chi sono i professori dello studente "paolo"?',
      '(AP) Come si interroga PROLOG per capire chi sono gli studenti della professoressa "alessia"?',
    ],
    starterCode: `${PROF_FACTS}

% Scrivi qui la regola professore(X, Y):
`,
    suggestedQueries: [
      { label: 'Professori di andrea', query: 'professore(P, andrea).' },
      { label: 'Studenti di lorena', query: 'professore(lorena, S).' },
      { label: 'Professori di paolo', query: 'professore(P, paolo).' },
      { label: 'Studenti di alessia', query: 'professore(alessia, S).' },
    ],
    hints: [
      'X è professore dello studente Y se esiste un corso C (variabile condivisa nel corpo) che li collega.',
      'Nel corpo della regola devono valere contemporaneamente due condizioni in congiunzione (,): X insegna C e Y frequenta C.',
      'La forma della regola è professore(X, Y) :- insegna(X, C), frequenta(Y, C).',
    ],
    solutionCode: `${PROF_FACTS}

professore(X, Y) :-
    insegna(X, C),
    frequenta(Y, C).`,
    solutionExplanation:
      'La regola professore(X, Y) esprime una congiunzione con variabile esistenziale C (il corso): X è professore di Y se X insegna un corso C e Y frequenta lo stesso corso C.\n\nQuery richieste dalla traccia:\n• Professori di andrea: ?- professore(X, andrea). (risposta: X = alessia)\n• Studenti di lorena: ?- professore(lorena, X). (risposte: carlo, paolo, elisa, carlo)\n• Professori di paolo: ?- professore(X, paolo). (risposte: lorena, mario)\n• Studenti di alessia: ?- professore(alessia, X). (risposta: andrea)',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Professori dello studente andrea: [alessia]',
        query: 'professore(X, andrea).',
        expect: 'bindings',
        expectedVariable: 'X',
        expectedValues: ['alessia'],
      },
      {
        id: 't2',
        description: 'Studenti della professoressa lorena: {carlo, paolo, elisa}',
        query: 'professore(lorena, X).',
        expect: 'bindings',
        expectedVariable: 'X',
        expectedValues: ['carlo', 'paolo', 'elisa'],
      },
      {
        id: 't3',
        description: 'Professori dello studente paolo: {lorena, mario}',
        query: 'professore(X, paolo).',
        expect: 'bindings',
        expectedVariable: 'X',
        expectedValues: ['lorena', 'mario'],
      },
      {
        id: 't4',
        description: 'mario non è professore di andrea (caso negativo)',
        query: 'professore(mario, andrea).',
        expect: 'false',
      },
      {
        id: 't5',
        description: 'Funziona dinamicamente anche con nuovi fatti aggiunti',
        setupCode: 'insegna(luca, fisica). frequenta(sara, fisica).',
        query: 'professore(luca, sara).',
        expect: 'true',
      },
    ],
  },

  {
    id: 'exam-02-professore-avanzate',
    order: 2,
    title: 'Relazione professore/2: negazione, condivisione e cardinalità',
    predicateSignature: 'professore/2, stessa_materia/2, prof_in_comune/2',
    difficulty: 'base',
    difficultyReason:
      'Richiede di combinare la relazione professore/2 con negazione (\\+), disuguaglianza (\\=) per elementi distinti e backtracking su più corsi/studenti.',
    sourceTrace: 'Traccia_EMC_07_01_26.pdf (Prove B1, D1, A2, B2, C2, D2)',
    examDate: '7 Gennaio 2026',
    originalText:
      'Partendo dagli stessi fatti insegna(X, Y) e frequenta(X, Y) dell’Esercizio 1, si scriva la relazione professore(X, Y). Per verificare in modo automatico anche la logica delle query d’esame, definisci inoltre i predicati:\n• stessa_materia(P1, P2): vero se i professori P1 e P2 (distinti) insegnano la stessa materia;\n• prof_in_comune(S1, S2): vero se gli studenti S1 e S2 hanno almeno un professore in comune;\n• almeno_due_corsi(P, S): vero se il professore P insegna in almeno due corsi distinti frequentati dallo studente S.',
    constraints: [
      'Usa \\= per garantire che due corsi o due professori siano distinti.',
      'Nel terminale prova anche le query con negazione \\+ (es. \\+ professore(alessia, _).).',
    ],
    extraQueriesPrompt: [
      '(B1, D1) Come si interroga PROLOG per capire se "mario" è uno dei professori di "andrea"?',
      '(B1, D1) Come si interroga PROLOG per capire se "alessia" non ha studenti?',
      '(A2) Come si interroga PROLOG per capire se il corso in cui insegna "lorena" è frequentato da almeno tre studenti?',
      '(A2, C2) Come si interroga PROLOG per capire se "mario" e "lorena" insegnano la stessa materia?',
      '(B2, D2) Come si interroga PROLOG per capire se "andrea" ed "elisa" hanno almeno un professore in comune?',
      '(B2, D2) Come si interroga PROLOG per capire se "mario" insegna in almeno due corsi frequentati da "andrea"?',
    ],
    starterCode: `${PROF_FACTS}

% Definisci professore/2, stessa_materia/2, prof_in_comune/2 e almeno_due_corsi/2:
`,
    suggestedQueries: [
      { label: 'mario e lorena stessa materia?', query: 'stessa_materia(mario, lorena).' },
      { label: 'alessia senza studenti?', query: '\\+ professore(alessia, _).' },
      { label: 'carlo ed elisa prof in comune?', query: 'prof_in_comune(carlo, elisa).' },
      { label: 'lorena >= 2 corsi con carlo?', query: 'almeno_due_corsi(lorena, carlo).' },
    ],
    hints: [
      'Per stessa_materia(P1, P2): controlla insegna(P1, C), insegna(P2, C), P1 \\= P2.',
      'Per prof_in_comune(S1, S2): esiste un professore P tale che professore(P, S1) e professore(P, S2).',
      'Per almeno_due_corsi(P, S): esistono due corsi C1 e C2 tali che insegna(P, C1), frequenta(S, C1), insegna(P, C2), frequenta(S, C2), C1 \\= C2.',
    ],
    solutionCode: `${PROF_FACTS}

professore(X, Y) :-
    insegna(X, C),
    frequenta(Y, C).

stessa_materia(P1, P2) :-
    insegna(P1, C),
    insegna(P2, C),
    P1 \\= P2.

prof_in_comune(S1, S2) :-
    professore(P, S1),
    professore(P, S2).

almeno_due_corsi(P, S) :-
    insegna(P, C1), frequenta(S, C1),
    insegna(P, C2), frequenta(S, C2),
    C1 \\= C2.`,
    solutionExplanation:
      'Le query richieste nelle varie prove del 7 Gennaio 2026 si scrivono così:\n• mario è professore di andrea? -> ?- professore(mario, andrea).\n• alessia non ha studenti? -> ?- \\+ professore(alessia, _).\n• corso di lorena con almeno 3 studenti distinti -> ?- insegna(lorena, C), frequenta(S1, C), frequenta(S2, C), frequenta(S3, C), S1 \\= S2, S1 \\= S3, S2 \\= S3.\n• mario e lorena insegnano la stessa materia? -> ?- insegna(mario, C), insegna(lorena, C).\n• andrea ed elisa hanno un professore in comune? -> ?- professore(P, andrea), professore(P, elisa).\n• mario insegna in almeno due corsi frequentati da andrea? -> ?- insegna(mario, C1), frequenta(andrea, C1), insegna(mario, C2), frequenta(andrea, C2), C1 \\= C2.',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'stessa_materia(mario, lorena) è vero (basi_di_dati)',
        query: 'stessa_materia(mario, lorena).',
        expect: 'true',
      },
      {
        id: 't2',
        description: 'stessa_materia(alessia, mario) è falso',
        query: 'stessa_materia(alessia, mario).',
        expect: 'false',
      },
      {
        id: 't3',
        description: 'prof_in_comune(andrea, elisa) è falso',
        query: 'prof_in_comune(andrea, elisa).',
        expect: 'false',
      },
      {
        id: 't4',
        description: 'prof_in_comune(carlo, elisa) è vero (lorena/aldo)',
        query: 'prof_in_comune(carlo, elisa).',
        expect: 'true',
      },
      {
        id: 't5',
        description: 'almeno_due_corsi(lorena, carlo) è vero (informatica e basi_di_dati)',
        query: 'almeno_due_corsi(lorena, carlo).',
        expect: 'true',
      },
      {
        id: 't6',
        description: 'almeno_due_corsi(mario, andrea) è falso',
        query: 'almeno_due_corsi(mario, andrea).',
        expect: 'false',
      },
    ],
  },

  {
    id: 'exam-03-somma-succ-pred',
    order: 3,
    title: 'Somma ricorsiva mediante succ/2 e pred/2',
    predicateSignature: 'somma/3',
    difficulty: 'base',
    difficultyReason:
      'Ricorsione aritmetica pura (senza liste) con vincolo di utilizzare esclusivamente i predicati succ/2 e pred/2.',
    sourceTrace: 'Traccia_EMC_17_03_26 AP.pdf (Anni precedenti)',
    examDate: '18 Marzo 2026',
    originalText:
      'Siano dati i predicati Prolog succ(X, Y) che risulta VERO se e solo se Y = X + 1 e pred(X, Y) che risulta VERO se e solo se Y = X - 1. Si scriva un programma Prolog che utilizzi esclusivamente i predicati succ e pred per definire il predicato somma(X, Y, Z) che dovrà valere VERO se e solo se Z = X + Y.',
    constraints: [
      'Usa esclusivamente succ/2 e pred/2 (precaricati nell’editor) nella definizione di somma/3, evitando di calcolare direttamente Z is X + Y.',
      'Gestisci correttamente sia Y = 0 sia Y > 0 (e opzionalmente Y < 0 per gli interi negativi).',
    ],
    starterCode: `% Predicati dati dalla traccia (non modificare):
succ(X, Y) :- Y is X + 1.
pred(X, Y) :- Y is X - 1.

% Definisci somma(X, Y, Z) usando esclusivamente succ/2 e pred/2:
`,
    suggestedQueries: [
      { label: 'somma(3, 4, Z)', query: 'somma(3, 4, Z).' },
      { label: 'somma(5, 0, Z)', query: 'somma(5, 0, Z).' },
      { label: 'somma(5, -2, Z)', query: 'somma(5, -2, Z).' },
    ],
    hints: [
      'Qual è il caso base più semplice? Quando il secondo addendo Y vale 0, la somma è X stessa: somma(X, 0, X) :- !.',
      'Se Y > 0, decrementa Y di 1 con pred(Y, Y1), incrementa X di 1 con succ(X, X1) e richiama ricorsivamente somma(X1, Y1, Z) (oppure somma(X, Y1, Z1), succ(Z1, Z)).',
      'Per gestire anche Y < 0, aggiungi una terza clausola simmetrica: Y < 0, succ(Y, Y1), pred(X, X1), somma(X1, Y1, Z).',
    ],
    solutionCode: `succ(X, Y) :- Y is X + 1.
pred(X, Y) :- Y is X - 1.

somma(X, 0, X) :- !.
somma(X, Y, Z) :-
    Y > 0, !,
    pred(Y, Y1),
    succ(X, X1),
    somma(X1, Y1, Z).
somma(X, Y, Z) :-
    Y < 0,
    succ(Y, Y1),
    pred(X, X1),
    somma(X1, Y1, Z).`,
    solutionExplanation:
      'La somma si riduce ricorsivamente al caso base Y = 0 in cui X + 0 = X.\n• Se Y > 0: X + Y = (X + 1) + (Y - 1), espresso con pred(Y, Y1) e succ(X, X1).\n• Se Y < 0: X + Y = (X - 1) + (Y + 1), espresso con succ(Y, Y1) e pred(X, X1).\nIl cut (!) garantisce che la soluzione sia unica e deterministica.',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Caso base: somma(7, 0, Z) restituisce 7',
        query: 'somma(7, 0, Z).',
        expect: 'bindings',
        expectedVariable: 'Z',
        expectedValues: ['7'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'Interi positivi: somma(4, 5, Z) restituisce 9',
        query: 'somma(4, 5, Z).',
        expect: 'bindings',
        expectedVariable: 'Z',
        expectedValues: ['9'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Zero a sinistra: somma(0, 6, Z) restituisce 6',
        query: 'somma(0, 6, Z).',
        expect: 'bindings',
        expectedVariable: 'Z',
        expectedValues: ['6'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Verifica ground: somma(3, 4, 8) è falso',
        query: 'somma(3, 4, 8).',
        expect: 'false',
      },
      {
        id: 't5',
        description: 'Caso limite con secondo addendo negativo: somma(5, -2, Z) restituisce 3',
        query: 'somma(5, -2, Z).',
        expect: 'bindings',
        expectedVariable: 'Z',
        expectedValues: ['3'],
        exactCount: 1,
      },
    ],
  },

  // =========================================================================
  // LIVELLO INTERMEDIO (4 - 9)
  // =========================================================================
  {
    id: 'exam-04-avg2',
    order: 4,
    title: 'Media di coppie consecutive filtrata (Avg2)',
    predicateSignature: 'avg2/3',
    difficulty: 'intermedio',
    difficultyReason:
      'Ricorsione su liste consumando coppie [X, Y | T], calcolo aritmetico in virgola mobile e filtro condizionale deterministico.',
    sourceTrace: 'Traccia_EMC_14_07_26.pdf e Traccia_EMC_14_07_26 AP.pdf',
    examDate: '14 Luglio 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato Avg2 (nota tecnica: in sintassi Prolog eseguibile il nome del predicato deve iniziare con lettera minuscola, quindi avg2/3) che riceva una lista L contenente un numero pari di interi, un intero M, e restituisca una lista R che contenga la media tra ogni coppia di valori consecutivi presenti in L ma solo per quelle coppie per cui questa media è strettamente minore di M.',
    constraints: [
      'Usa il nome minuscolo avg2(L, M, R) (in Prolog i nomi con iniziale maiuscola sono variabili).',
      'La media va calcolata come (X + Y) / 2 e inclusa solo se strettamente minore di M (< M).',
      'Le coppie sono disgiunte: da [A, B, C, D] si valutano [A, B] e poi [C, D].',
    ],
    examples: [
      'L = [1, 3, 2, 4, 2, 6], M = 3  =>  R = [2] (coppie [1,3]->2 < 3; [2,4]->3 non < 3; [2,6]->4 non < 3)',
      'L = [4, 1, 4, 5], M = 7  =>  R = [2.5, 4.5]',
    ],
    extraQueriesPrompt: [
      'Come si interroga PROLOG per capire se la lista risultato sia vuota nel caso in cui la lista considerata sia [3, 2, 7, 4, 2, 4, 6, 2] e si abbia M = 7?',
      'Come si interroga PROLOG per capire se, considerando la lista [4, 1, 4, 5], si ottiene come risultato [2.5, 4.5] se M = 4 oppure M = 7?',
    ],
    starterCode: `% Definisci avg2(L, M, R):
`,
    suggestedQueries: [
      { label: 'Esempio traccia (M=3)', query: 'avg2([1, 3, 2, 4, 2, 6], 3, R).' },
      { label: 'Query 1 (vuota?)', query: 'avg2([3, 2, 7, 4, 2, 4, 6, 2], 7, []).' },
      { label: 'Query 2 (M=4 oppure M=7)', query: 'avg2([4, 1, 4, 5], 4, [2.5, 4.5]) ; avg2([4, 1, 4, 5], 7, [2.5, 4.5]).' },
    ],
    hints: [
      'Il caso base su lista vuota è avg2([], _, []).',
      'Estrai due elementi alla volta con il pattern [X, Y | T] e calcola Media is (X + Y) / 2.',
      'Usa due clausole mutuamente esclusive (con cut ! oppure con Media < M e Media >= M): se Media < M inserisci Media in testa al risultato [Media | R1], altrimenti scartala e prosegui su T.',
    ],
    solutionCode: `avg2([], _, []).
avg2([X, Y | T], M, [Media | R]) :-
    Media is (X + Y) / 2,
    Media < M, !,
    avg2(T, M, R).
avg2([_, _ | T], M, R) :-
    avg2(T, M, R).`,
    solutionExplanation:
      'Il pattern [X, Y | T] consuma esattamente due elementi consecutivi per volta.\n• Se Media = (X + Y) / 2 è strettamente minore di M, il cut (!) conferma la clausola e inserisce Media nel risultato [Media | R].\n• Altrimenti si passa alla terza clausola che scarta la coppia e prosegue sulla coda T.\n\nQuery richieste dalla traccia:\n1) ?- avg2([3, 2, 7, 4, 2, 4, 6, 2], 7, []).\n2) ?- avg2([4, 1, 4, 5], 4, [2.5, 4.5]) ; avg2([4, 1, 4, 5], 7, [2.5, 4.5]).',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Esempio traccia: avg2([1,3,2,4,2,6], 3, R) -> [2]',
        query: 'avg2([1, 3, 2, 4, 2, 6], 3, [A]), A =:= 2.',
        expect: 'true',
      },
      {
        id: 't2',
        description: 'Medie decimali: avg2([4,1,4,5], 7, R) -> [2.5, 4.5]',
        query: 'avg2([4, 1, 4, 5], 7, [A, B]), A =:= 2.5, B =:= 4.5.',
        expect: 'true',
      },
      {
        id: 't3',
        description: 'Strettamente minore: con M = 2 nessuna coppia di [1,3,2,4] passa -> []',
        query: 'avg2([1, 3, 2, 4], 2, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[]'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Caso limite lista vuota: avg2([], 5, R) -> []',
        query: 'avg2([], 5, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[]'],
        exactCount: 1,
      },
      {
        id: 't5',
        description: 'Determinismo: esattamente una sola soluzione per avg2([1,3,2,4,2,6], 3, R)',
        query: 'avg2([1, 3, 2, 4, 2, 6], 3, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        exactCount: 1,
      },
    ],
  },

  {
    id: 'exam-05-max3',
    order: 5,
    title: 'Massimo di triplette consecutive filtrato (Max3)',
    predicateSignature: 'max3/3',
    difficulty: 'intermedio',
    difficultyReason:
      'Richiede pattern matching su triplette [X, Y, Z | T], predicato ausiliario per il massimo di 3 numeri e filtraggio con cut.',
    sourceTrace: 'Traccia_EMC_19_06_26.pdf (Prova A) e Traccia_EMC_19_06_26 AP.pdf',
    examDate: '19 Giugno 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato Max3 (in sintassi Prolog eseguibile: max3/3) che riceva una lista L di 3n interi, un intero K, e restituisca una lista R che contenga il valore massimo di ogni successiva tripletta di valori in L sempre che tale valore sia strettamente maggiore di K.',
    constraints: [
      'Usa il nome minuscolo max3(L, K, R).',
      'Considera triplette disgiunte [X, Y, Z | T] e includi il massimo solo se strettamente maggiore di K (> K).',
    ],
    examples: [
      'L = [1, 3, 2, 4, 0, 6], K = 3  =>  R = [6] (max([1,3,2])=3 non > 3; max([4,0,6])=6 > 3)',
    ],
    extraQueriesPrompt: [
      'Come si interroga PROLOG per capire se la lista risultato sia vuota nel caso in cui la lista considerata sia [3, 2, 7, 4, 2, 4, 6] e si abbia K = 5?',
      'Come si interroga PROLOG per capire se, considerando la lista [4, 1, 4, 5, 7], si ottiene come risultato [8, 10] se K = 5 oppure K = 7?',
    ],
    starterCode: `% Definisci max3(L, K, R) (puoi usare un predicato ausiliario max_tre/4):
`,
    suggestedQueries: [
      { label: 'Esempio traccia (K=3)', query: 'max3([1, 3, 2, 4, 0, 6], 3, R).' },
      { label: 'Tutte le triplette sopra soglia', query: 'max3([5, 1, 2, 9, 4, 7, 0, 8, 3], 4, R).' },
      { label: 'Nessuna tripletta > K', query: 'max3([1, 2, 3, 4, 5, 6], 10, R).' },
    ],
    hints: [
      'Definisci prima un predicato ausiliario max_due(A, B, M) (o max_tre(A, B, C, Max)) per trovare il massimo di tre interi.',
      'Estrai tre elementi alla volta con [X, Y, Z | T]; il caso base è max3([], _, []).',
      'Se Max > K, inserisci Max in [Max | R] e usa il cut (!) per evitare che la terza clausola scarti Max in fase di backtracking.',
    ],
    solutionCode: `max_due(A, B, A) :- A >= B, !.
max_due(_, B, B).

max_tre(A, B, C, Max) :-
    max_due(A, B, M1),
    max_due(M1, C, Max).

max3([], _, []).
max3([X, Y, Z | T], K, [Max | R]) :-
    max_tre(X, Y, Z, Max),
    Max > K, !,
    max3(T, K, R).
max3([_, _, _ | T], K, R) :-
    max3(T, K, R).`,
    solutionExplanation:
      'Si decompone il problema in max_tre/4 (che calcola il massimo di 3 interi tramite max_due/3) e max3/3 che scorre la lista a passi di 3 elementi ([X, Y, Z | T]). Il cut dopo Max > K rende le due clausole ricorsive mutuamente esclusive.\n\nQuery richieste dalla traccia:\n1) ?- max3([3, 2, 7, 4, 2, 4, 6], 5, []).\n2) ?- max3([4, 1, 4, 5, 7], 5, [8, 10]) ; max3([4, 1, 4, 5, 7], 7, [8, 10]).',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Esempio traccia: max3([1,3,2,4,0,6], 3, R) -> [6]',
        query: 'max3([1, 3, 2, 4, 0, 6], 3, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[6]'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'Tre triplette tutte > 4: [5,1,2, 9,4,7, 0,8,3] -> [5,9,8]',
        query: 'max3([5, 1, 2, 9, 4, 7, 0, 8, 3], 4, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[5,9,8]'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Soglia alta: max3([1,2,3,4,5,6], 6, R) -> [] (strettamente maggiore)',
        query: 'max3([1, 2, 3, 4, 5, 6], 6, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[]'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Numeri negativi: max3([-5,-2,-9], -3, R) -> [-2]',
        query: 'max3([-5, -2, -9], -3, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[-2]'],
        exactCount: 1,
      },
      {
        id: 't5',
        description: 'Lista vuota: max3([], 0, R) -> []',
        query: 'max3([], 0, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[]'],
        exactCount: 1,
      },
    ],
  },

  {
    id: 'exam-06-listSumP',
    order: 6,
    title: 'Somme a distanza due pari e maggiori di K (listSumP)',
    predicateSignature: 'listSumP/3',
    difficulty: 'intermedio',
    difficultyReason:
      'Finestra scorrevole [X, Y, Z | T] con avanzamento di un solo elemento ([Y, Z | T]), casi base multipli per liste corte, controllo di parità (mod) e cut.',
    sourceTrace: 'Traccia_EMC_28_01_26.pdf (Prova A)',
    examDate: '28 Gennaio 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato listSumP che riceva una lista L di interi, un intero K, e restituisca una lista R che contenga ogni somma tra ciascun elemento ed il successore del suo successore sempre che la somma sia pari ed il suo valore sia maggiore di K.',
    constraints: [
      'Il successore del successore di X in [X, Y, Z | T] è Z: la ricorsione prosegue su [Y, Z | T] (non su T!).',
      'Se la lista ha meno di 3 elementi ([], [_], [_, _]), il risultato è [].',
      'Includi S is X + Z se e solo se 0 is S mod 2 e S > K.',
    ],
    examples: [
      'L = [4, 3, 2, 4, 0], K = 3  =>  R = [6] (4+2=6 pari e >3; 3+4=7 dispari; 2+0=2 non >3)',
    ],
    extraQueriesPrompt: [
      'Come si interroga PROLOG per capire se la lista risultato sia vuota nel caso in cui la lista considerata sia [3, 2, 7, 4, 2, 4, 6] e si abbia K = 5?',
      'Come si interroga PROLOG per capire se, considerando la lista [4, 1, 4, 5, 7], si ottiene come risultato [8, 10] se K = 5 oppure K = 7?',
    ],
    starterCode: `% Definisci listSumP(L, K, R):
`,
    suggestedQueries: [
      { label: 'Esempio traccia', query: 'listSumP([4, 3, 2, 4, 0], 3, R).' },
      { label: 'Query 1 (vuota?)', query: 'listSumP([3, 2, 7, 4, 2, 4, 6], 5, []).' },
      { label: 'Query 2 (K=5 oppure K=7)', query: 'listSumP([4, 1, 4, 5, 7], 5, [8, 10]) ; listSumP([4, 1, 4, 5, 7], 7, [8, 10]).' },
    ],
    hints: [
      'Una lista con 0, 1 o 2 elementi non ha alcun elemento con "successore del successore": definisci i casi base per [], [_] e [_, _].',
      'Nel caso ricorsivo fai pattern matching su [X, Y, Z | T], calcola S is X + Z e richiama sempre listSumP([Y, Z | T], K, R1).',
      'Verifica parità e soglia con 0 is S mod 2, S > K, ! e inserisci S in [S | R1]; nella clausola alternativa scarta S.',
    ],
    solutionCode: `listSumP([], _, []).
listSumP([_], _, []).
listSumP([_, _], _, []).
listSumP([X, Y, Z | T], K, [S | R]) :-
    S is X + Z,
    0 is S mod 2,
    S > K, !,
    listSumP([Y, Z | T], K, R).
listSumP([_, Y, Z | T], K, R) :-
    listSumP([Y, Z | T], K, R).`,
    solutionExplanation:
      'I tre casi base coprono tutte le liste di lunghezza < 3.\nNel passo ricorsivo si esamina la tripla (X, Y, Z) ma si scivola di una sola posizione passando [Y, Z | T] alla chiamata ricorsiva.\n\nQuery richieste dalla traccia:\n1) ?- listSumP([3, 2, 7, 4, 2, 4, 6], 5, []).\n2) ?- listSumP([4, 1, 4, 5, 7], 5, [8, 10]) ; listSumP([4, 1, 4, 5, 7], 7, [8, 10]).',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Esempio traccia: listSumP([4,3,2,4,0], 3, R) -> [6]',
        query: 'listSumP([4, 3, 2, 4, 0], 3, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[6]'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'Lista dalla Query 1: listSumP([3,2,7,4,2,4,6], 5, R) -> [10, 6, 8, 8]',
        query: 'listSumP([3, 2, 7, 4, 2, 4, 6], 5, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[10,6,8,8]'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Lista dalla Query 2 con K=5: listSumP([4,1,4,5,7], 5, R) -> [8, 6]',
        query: 'listSumP([4, 1, 4, 5, 7], 5, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[8,6]'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Caso limite lista corta (2 elementi): listSumP([4, 6], 1, R) -> []',
        query: 'listSumP([4, 6], 1, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[]'],
        exactCount: 1,
      },
      {
        id: 't5',
        description: 'Caso limite lista vuota: listSumP([], 0, R) -> []',
        query: 'listSumP([], 0, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[]'],
        exactCount: 1,
      },
    ],
  },

  {
    id: 'exam-07-listSumD',
    order: 7,
    title: 'Somme a distanza due dispari e maggiori di K (listSumD)',
    predicateSignature: 'listSumD/3',
    difficulty: 'intermedio',
    difficultyReason:
      'Finestra scorrevole [X, Y, Z | T], test di disparità sicuro anche sui negativi (S mod 2 =\\= 0) e query di confronto tra risultati.',
    sourceTrace: 'Traccia_EMC_28_01_26.pdf (Prova B)',
    examDate: '28 Gennaio 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato listSumD che riceva una lista L di interi, un intero K, e restituisca una lista R che contenga ogni somma tra ciascun elemento ed il successore del suo successore sempre che tale somma sia dispari ed il suo valore sia maggiore di K.',
    constraints: [
      'Includi S is X + Z se e solo se S è dispari (S mod 2 =\\= 0) e S > K.',
      'Gestisci correttamente liste con meno di 3 elementi.',
    ],
    examples: [
      'L = [4, 3, 2, 4, 1], K = 3  =>  R = [7] (4+2=6 pari; 3+4=7 dispari e >3; 2+1=3 non >3)',
    ],
    extraQueriesPrompt: [
      'Come si interroga PROLOG per capire se, considerando la lista [0, 2, 7, 3, 2], si ottiene lo stesso risultato sia con K = 4, sia con K = 5?',
      'Come si interroga PROLOG per capire se la lista risultato abbia esattamente due elementi nel caso in cui la lista considerata sia [3, 2, 7, 4, 2, 4, 6] e si abbia K = 5?',
    ],
    starterCode: `% Definisci listSumD(L, K, R):
`,
    suggestedQueries: [
      { label: 'Esempio traccia', query: 'listSumD([4, 3, 2, 4, 1], 3, R).' },
      { label: 'Query 1 (stesso risultato K=4, K=5)', query: 'listSumD([0, 2, 7, 3, 2], 4, R), listSumD([0, 2, 7, 3, 2], 5, R).' },
      { label: 'Query 2 (esattamente 2 elementi?)', query: 'listSumD([3, 2, 7, 4, 2, 4, 6], 5, [_, _]).' },
    ],
    hints: [
      'I tre casi base per liste con meno di 3 elementi sono identici a listSumP/3.',
      'Per verificare se un intero S è dispari in modo sicuro (anche se negativo) scrivi S mod 2 =\\= 0.',
      'Confronta S > K e inserisci il cut (!) prima della chiamata ricorsiva su [Y, Z | T].',
    ],
    solutionCode: `listSumD([], _, []).
listSumD([_], _, []).
listSumD([_, _], _, []).
listSumD([X, Y, Z | T], K, [S | R]) :-
    S is X + Z,
    S mod 2 =\\= 0,
    S > K, !,
    listSumD([Y, Z | T], K, R).
listSumD([_, Y, Z | T], K, R) :-
    listSumD([Y, Z | T], K, R).`,
    solutionExplanation:
      'Simmetrico a listSumP/3, ma controlla la disparità con S mod 2 =\\= 0 e la soglia S > K.\n\nQuery richieste dalla traccia:\n1) Stesso risultato per K=4 e K=5: ?- listSumD([0, 2, 7, 3, 2], 4, R), listSumD([0, 2, 7, 3, 2], 5, R).\n2) Esattamente due elementi: ?- listSumD([3, 2, 7, 4, 2, 4, 6], 5, [_, _]).',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Esempio traccia: listSumD([4,3,2,4,1], 3, R) -> [7]',
        query: 'listSumD([4, 3, 2, 4, 1], 3, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[7]'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'Query 1: listSumD([0,2,7,3,2], 4, R) -> [7, 5, 9]',
        query: 'listSumD([0, 2, 7, 3, 2], 4, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[7,5,9]'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Query 1 confronto: K=4 e K=5 danno risultati diversi su [0,2,7,3,2]',
        query: 'listSumD([0, 2, 7, 3, 2], 4, R), listSumD([0, 2, 7, 3, 2], 5, R).',
        expect: 'false',
      },
      {
        id: 't4',
        description: 'Query 2: listSumD([3,2,7,4,2,4,6], 5, R) -> [9] (un solo elemento)',
        query: 'listSumD([3, 2, 7, 4, 2, 4, 6], 5, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[9]'],
        exactCount: 1,
      },
      {
        id: 't5',
        description: 'Lista di 2 elementi: listSumD([1, 2], 0, R) -> []',
        query: 'listSumD([1, 2], 0, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[]'],
        exactCount: 1,
      },
    ],
  },

  {
    id: 'exam-08-listDiffP',
    order: 8,
    title: 'Differenze a distanza due pari e minori di K (listDiffP)',
    predicateSignature: 'listDiffP/3',
    difficulty: 'intermedio',
    difficultyReason:
      'Finestra scorrevole [X, Y, Z | T] con differenze potenzialmente negative (X - Z), test di parità su interi negativi e soglia < K.',
    sourceTrace: 'Traccia_EMC_28_01_26.pdf (Prova D) e Traccia_EMC_28_01_26 AP.pdf',
    examDate: '28 Gennaio 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato listDiffP che riceva una lista L di interi, un intero K, e restituisca una lista R che contenga ogni differenza tra ciascun elemento ed il successore del suo successore sempre che tale differenza abbia un valore pari e minore di K.',
    constraints: [
      'La differenza è D is X - Z (ordine: elemento meno successore del successore).',
      'Includi D se e solo se D è pari (0 is D mod 2) e strettamente minore di K (D < K).',
    ],
    examples: [
      'L = [4, 3, 0, 4, 2], K = 2  =>  R = [-2] (4-0=4 pari ma non < 2; 3-4=-1 dispari; 0-2=-2 pari e < 2)',
    ],
    extraQueriesPrompt: [
      'Come si interroga PROLOG per capire se la lista risultato sia vuota nel caso in cui la lista considerata sia [3, 2, 7, 4, 2, 4, 6] e si abbia K = 5?',
      'Come si interroga PROLOG per capire se, considerando la lista [4, 1, 4, 5, 7], si ottiene come risultato [8, 10] se K = 2 oppure per K = 5?',
    ],
    starterCode: `% Definisci listDiffP(L, K, R):
`,
    suggestedQueries: [
      { label: 'Esempio traccia', query: 'listDiffP([4, 3, 0, 4, 2], 2, R).' },
      { label: 'Query 1 (vuota?)', query: 'listDiffP([3, 2, 7, 4, 2, 4, 6], 5, []).' },
      { label: 'Query 2 (K=2 oppure K=5)', query: 'listDiffP([4, 1, 4, 5, 7], 2, [8, 10]) ; listDiffP([4, 1, 4, 5, 7], 5, [8, 10]).' },
    ],
    hints: [
      'Calcola la differenza nell’ordine corretto: D is X - Z (può essere negativa o zero).',
      'In Prolog 0 is D mod 2 è vero anche per interi negativi pari come -2 o -4.',
      'Confronta D < K e usa il cut (!) per evitare soluzioni spurie al backtracking.',
    ],
    solutionCode: `listDiffP([], _, []).
listDiffP([_], _, []).
listDiffP([_, _], _, []).
listDiffP([X, Y, Z | T], K, [D | R]) :-
    D is X - Z,
    0 is D mod 2,
    D < K, !,
    listDiffP([Y, Z | T], K, R).
listDiffP([_, Y, Z | T], K, R) :-
    listDiffP([Y, Z | T], K, R).`,
    solutionExplanation:
      'Come nelle varianti precedenti, si scorre la lista a finestra di 3 elementi avanzando di 1 ([Y, Z | T]). Si verifica D is X - Z, 0 is D mod 2 e D < K.\n\nQuery richieste dalla traccia:\n1) ?- listDiffP([3, 2, 7, 4, 2, 4, 6], 5, []).\n2) ?- listDiffP([4, 1, 4, 5, 7], 2, [8, 10]) ; listDiffP([4, 1, 4, 5, 7], 5, [8, 10]).',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Esempio traccia: listDiffP([4,3,0,4,2], 2, R) -> [-2]',
        query: 'listDiffP([4, 3, 0, 4, 2], 2, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[-2]'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'Differenze negative e zero: listDiffP([4,1,4,5,7], 2, R) -> [0, -4]',
        query: 'listDiffP([4, 1, 4, 5, 7], 2, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[0,-4]'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Soglia strettamente minore: con K=0, 0 non viene incluso -> [-4]',
        query: 'listDiffP([4, 1, 4, 5, 7], 0, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[-4]'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Caso limite lista con 1 elemento: listDiffP([10], 5, R) -> []',
        query: 'listDiffP([10], 5, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[]'],
        exactCount: 1,
      },
    ],
  },

  {
    id: 'exam-09-listDiffD',
    order: 9,
    title: 'Differenze a distanza due dispari e minori di K (listDiffD)',
    predicateSignature: 'listDiffD/3',
    difficulty: 'intermedio',
    difficultyReason:
      'Finestra scorrevole con differenze dispari anche negative (D mod 2 =\\= 0) e query su diversità tra liste e unicità degli elementi.',
    sourceTrace: 'Traccia_EMC_28_01_26.pdf (Prova C)',
    examDate: '28 Gennaio 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato listDiffD che riceva una lista L di interi, un intero K, e restituisca una lista R che contenga ogni differenza tra ciascun elemento ed il successore del suo successore sempre che tale differenza abbia valore dispari e minore di K.',
    constraints: [
      'Includi D is X - Z se e solo se D è dispari (D mod 2 =\\= 0) e strettamente minore di K (D < K).',
      'Nota: nell’esempio del PDF [4,3,1,4,0] con K=2 le differenze sono 4-1=3 (non < 2), 3-4=-1 (dispari e < 2) e 1-0=1 (dispari e < 2), quindi il risultato matematico è [-1, 1].',
    ],
    examples: [
      'L = [4, 3, 1, 4, 0], K = 2  =>  R = [-1, 1] (4-1=3 non < 2; 3-4=-1 dispari e < 2; 1-0=1 dispari e < 2)',
    ],
    extraQueriesPrompt: [
      'Come si interroga PROLOG per capire se, considerando la lista [3, 1, 6, 4, 5, 2], si ottengono risultati diversi per K = 0 e per K = 1?',
      'Come si interroga PROLOG per capire se la lista risultato contenga solo due elementi diversi nel caso in cui la lista considerata sia [3, 1, 6, 3, 4, 2] e si abbia K = 4?',
    ],
    starterCode: `% Definisci listDiffD(L, K, R):
`,
    suggestedQueries: [
      { label: 'Esempio con K=2', query: 'listDiffD([4, 3, 1, 4, 0], 2, R).' },
      { label: 'Query 1 (risultati diversi K=0, K=1)', query: 'listDiffD([3, 1, 6, 4, 5, 2], 0, R1), listDiffD([3, 1, 6, 4, 5, 2], 1, R2), R1 \\= R2.' },
      { label: 'Query 2 (due elementi diversi)', query: 'listDiffD([3, 1, 6, 3, 4, 2], 4, [A, B]), A \\= B.' },
    ],
    hints: [
      'Usa D is X - Z e testa la disparità con D mod 2 =\\= 0 (così funziona correttamente anche per D = -1, -3, ...).',
      'Verifica D < K e inserisci il cut (!) nella clausola di inclusione.',
      'Per la Query 2 ("solo due elementi diversi"): unifica il risultato con [A, B] e aggiungi A \\= B.',
    ],
    solutionCode: `listDiffD([], _, []).
listDiffD([_], _, []).
listDiffD([_, _], _, []).
listDiffD([X, Y, Z | T], K, [D | R]) :-
    D is X - Z,
    D mod 2 =\\= 0,
    D < K, !,
    listDiffD([Y, Z | T], K, R).
listDiffD([_, Y, Z | T], K, R) :-
    listDiffD([Y, Z | T], K, R).`,
    solutionExplanation:
      'L’uso di D mod 2 =\\= 0 è fondamentale perché le differenze X - Z possono essere negative.\n\nQuery richieste dalla traccia:\n1) Risultati diversi per K=0 e K=1: ?- listDiffD([3, 1, 6, 4, 5, 2], 0, R1), listDiffD([3, 1, 6, 4, 5, 2], 1, R2), R1 \\= R2.\n2) Esattamente due elementi diversi: ?- listDiffD([3, 1, 6, 3, 4, 2], 4, [A, B]), A \\= B.',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'listDiffD([4,3,1,4,0], 2, R) -> [-1, 1]',
        query: 'listDiffD([4, 3, 1, 4, 0], 2, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[-1,1]'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'listDiffD([4,3,2,4,0], 2, R) -> [-1]',
        query: 'listDiffD([4, 3, 2, 4, 0], 2, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[-1]'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Query 1: listDiffD([3,1,6,4,5,2], 0, R) -> [-3, -3]',
        query: 'listDiffD([3, 1, 6, 4, 5, 2], 0, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[-3,-3]'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Query 2: listDiffD([3,1,6,3,4,2], 4, R) -> [-3, 1] (due elementi diversi)',
        query: 'listDiffD([3, 1, 6, 3, 4, 2], 4, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[-3,1]'],
        exactCount: 1,
      },
      {
        id: 't5',
        description: 'Lista vuota: listDiffD([], 4, R) -> []',
        query: 'listDiffD([], 4, R).',
        expect: 'bindings',
        expectedVariable: 'R',
        expectedValues: ['[]'],
        exactCount: 1,
      },
    ],
  },

  // =========================================================================
  // LIVELLO AVANZATO (10 - 17)
  // =========================================================================
  {
    id: 'exam-10-minfilter-ge',
    order: 10,
    title: 'Filtro rispetto al minimo: minfilter/3 (>= min(R))',
    predicateSignature: 'minfilter/3',
    difficulty: 'avanzato',
    difficultyReason:
      'Decomposizione in due predicati ricorsivi distinti su due liste separate: calcolo del minimo di R (min_lista/2) e filtraggio deterministico di L rispetto al minimo.',
    sourceTrace: 'Traccia_EMC_07_01_26.pdf (Prova A1)',
    examDate: '7 Gennaio 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato minfilter che riceva due liste L e R di interi positivi e restituisca una lista K contenente tutti e soli i valori di L che siano maggiori o uguali del minimo valore della lista R.',
    constraints: [
      'Mantieni l’ordine originale degli elementi di L (inclusi eventuali duplicati).',
      'Garantisci una sola soluzione corretta (usa il cut ! per la mutua esclusione).',
    ],
    examples: [
      '?- minfilter([1,3,7,2], [3,8,4], K).   =>  K = [3,7]',
      '?- minfilter([4,2,1,2], [7,5,9], K).   =>  K = []',
      '?- minfilter([3,5,4,7,4], [4,2,5], K). =>  K = [3,5,4,7,4]',
    ],
    starterCode: `% Definisci minfilter(L, R, K) con predicati ausiliari min_lista/2 e filtra_ge/3:
`,
    suggestedQueries: [
      { label: 'Esempio 1 ([3,7])', query: 'minfilter([1, 3, 7, 2], [3, 8, 4], K).' },
      { label: 'Esempio 2 ([])', query: 'minfilter([4, 2, 1, 2], [7, 5, 9], K).' },
      { label: 'Esempio 3 ([3,5,4,7,4])', query: 'minfilter([3, 5, 4, 7, 4], [4, 2, 5], K).' },
    ],
    hints: [
      'Separa il problema in due passi: (1) trova Min = min(R) con un predicato min_lista(R, Min); (2) filtra L tenendo solo gli elementi H >= Min.',
      'Per min_lista/2: caso base min_lista([X], X). Nel passo ricorsivo min_lista([H|T], Min) trova il minimo della coda M1 e confronta H con M1.',
      'Nel filtraggio usa il cut (!) dopo H >= Min per evitare che al backtracking vengano scartati elementi validi.',
    ],
    solutionCode: `min_lista([X], X) :- !.
min_lista([H | T], Min) :-
    min_lista(T, M1),
    (H =< M1 -> Min = H ; Min = M1).

filtra_ge([], _, []).
filtra_ge([H | T], Min, [H | K]) :-
    H >= Min, !,
    filtra_ge(T, Min, K).
filtra_ge([_ | T], Min, K) :-
    filtra_ge(T, Min, K).

minfilter(L, R, K) :-
    min_lista(R, Min),
    filtra_ge(L, Min, K).`,
    solutionExplanation:
      'minfilter/3 prima calcola una sola volta il minimo Min della lista R tramite min_lista/2, poi delega a filtra_ge/3 la scansione di L.\nIl cut (!) dopo H >= Min assicura che gli elementi >= Min non vengano mai scartati in fase di backtracking, garantendo una risposta unica e deterministica.',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Esempio 1: minfilter([1,3,7,2], [3,8,4], K) -> [3,7]',
        query: 'minfilter([1, 3, 7, 2], [3, 8, 4], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[3,7]'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'Esempio 2: minfilter([4,2,1,2], [7,5,9], K) -> []',
        query: 'minfilter([4, 2, 1, 2], [7, 5, 9], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Esempio 3: minfilter([3,5,4,7,4], [4,2,5], K) -> [3,5,4,7,4]',
        query: 'minfilter([3, 5, 4, 7, 4], [4, 2, 5], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[3,5,4,7,4]'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Caso limite L vuota e R singoletto: minfilter([], [5], K) -> []',
        query: 'minfilter([], [5], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
    ],
  },

  {
    id: 'exam-11-minfilter-lt',
    order: 11,
    title: 'Filtro rispetto al minimo: minfilter/3 (< min(R))',
    predicateSignature: 'minfilter/3',
    difficulty: 'avanzato',
    difficultyReason:
      'Ricorsione su due liste: calcolo del minimo di R e filtro stretto (<) su L con mutua esclusione deterministica.',
    sourceTrace: 'Traccia_EMC_07_01_26.pdf (Prova B1)',
    examDate: '7 Gennaio 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato minfilter che riceva due liste L e R di interi positivi e restituisca una lista K contenente tutti e soli i valori di L che siano minori del minimo valore della lista R.',
    constraints: [
      'Il confronto è strettamente minore (<): gli elementi uguali al minimo di R vanno esclusi.',
      'Mantieni l’ordine originale e garantisci una sola soluzione.',
    ],
    examples: [
      '?- minfilter([1,3,7,2], [3,8,4], K).   =>  K = [1,2]',
      '?- minfilter([4,2,1,2], [7,5,9], K).   =>  K = [4,2,1,2]',
      '?- minfilter([3,5,4,7,4], [4,2,5], K). =>  K = []',
    ],
    starterCode: `% Definisci minfilter(L, R, K) per i valori strettamente minori del minimo di R:
`,
    suggestedQueries: [
      { label: 'Esempio 1 ([1,2])', query: 'minfilter([1, 3, 7, 2], [3, 8, 4], K).' },
      { label: 'Esempio 2 ([4,2,1,2])', query: 'minfilter([4, 2, 1, 2], [7, 5, 9], K).' },
      { label: 'Esempio 3 ([])', query: 'minfilter([3, 5, 4, 7, 4], [4, 2, 5], K).' },
    ],
    hints: [
      'Calcola prima il minimo Min di R con min_lista(R, Min).',
      'Nel predicato di filtro usa H < Min, ! per includere H in testa a K.',
      'Ricorda il caso base su lista L vuota: filtra_lt([], _, []).',
    ],
    solutionCode: `min_lista([X], X) :- !.
min_lista([H | T], Min) :-
    min_lista(T, M1),
    (H =< M1 -> Min = H ; Min = M1).

filtra_lt([], _, []).
filtra_lt([H | T], Min, [H | K]) :-
    H < Min, !,
    filtra_lt(T, Min, K).
filtra_lt([_ | T], Min, K) :-
    filtra_lt(T, Min, K).

minfilter(L, R, K) :-
    min_lista(R, Min),
    filtra_lt(L, Min, K).`,
    solutionExplanation:
      'Calcolato il minimo Min di R, filtra_lt/3 conserva tutti e soli gli elementi H di L strettamente minori di Min. Il cut (!) impedisce al backtracking di produrre sotto-liste incomplete.',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Esempio 1: minfilter([1,3,7,2], [3,8,4], K) -> [1,2]',
        query: 'minfilter([1, 3, 7, 2], [3, 8, 4], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[1,2]'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'Esempio 2: minfilter([4,2,1,2], [7,5,9], K) -> [4,2,1,2]',
        query: 'minfilter([4, 2, 1, 2], [7, 5, 9], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[4,2,1,2]'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Esempio 3: minfilter([3,5,4,7,4], [4,2,5], K) -> []',
        query: 'minfilter([3, 5, 4, 7, 4], [4, 2, 5], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Caso limite L vuota: minfilter([], [3,1], K) -> []',
        query: 'minfilter([], [3, 1], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
    ],
  },

  {
    id: 'exam-12-minfilter-gt',
    order: 12,
    title: 'Filtro rispetto al minimo: minfilter/3 (> min(R))',
    predicateSignature: 'minfilter/3',
    difficulty: 'avanzato',
    difficultyReason:
      'Ricorsione su due liste: calcolo del minimo di R e filtraggio stretto (>) su L con cut.',
    sourceTrace: 'Traccia_EMC_07_01_26.pdf (Prova C1)',
    examDate: '7 Gennaio 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato minfilter che riceva due liste L e R di interi positivi e restituisca una lista K contenente tutti e soli i valori di L che siano strettamente maggiori del minimo valore della lista R.',
    constraints: [
      'Confronto strettamente maggiore (>): elementi uguali a min(R) non vanno inclusi.',
    ],
    examples: [
      '?- minfilter([1,3,7,2], [3,8,4], K).   =>  K = [7]',
      '?- minfilter([4,2,1,2], [7,5,9], K).   =>  K = []',
      '?- minfilter([3,5,4,7,4], [4,2,5], K). =>  K = [3,5,4,7,4]',
    ],
    starterCode: `% Definisci minfilter(L, R, K) per i valori strettamente maggiori del minimo di R:
`,
    suggestedQueries: [
      { label: 'Esempio 1 ([7])', query: 'minfilter([1, 3, 7, 2], [3, 8, 4], K).' },
      { label: 'Esempio 2 ([])', query: 'minfilter([4, 2, 1, 2], [7, 5, 9], K).' },
      { label: 'Esempio 3 ([3,5,4,7,4])', query: 'minfilter([3, 5, 4, 7, 4], [4, 2, 5], K).' },
    ],
    hints: [
      'Usa min_lista(R, Min) per estrarre il minimo della seconda lista.',
      'Nel predicato di filtraggio verifica H > Min, ! per includere H.',
      'Verifica che il valore 3 in [1,3,7,2] con min([3,8,4])=3 venga escluso.',
    ],
    solutionCode: `min_lista([X], X) :- !.
min_lista([H | T], Min) :-
    min_lista(T, M1),
    (H =< M1 -> Min = H ; Min = M1).

filtra_gt([], _, []).
filtra_gt([H | T], Min, [H | K]) :-
    H > Min, !,
    filtra_gt(T, Min, K).
filtra_gt([_ | T], Min, K) :-
    filtra_gt(T, Min, K).

minfilter(L, R, K) :-
    min_lista(R, Min),
    filtra_gt(L, Min, K).`,
    solutionExplanation:
      'Calcolato Min = min(R), filtra_gt/3 trattiene ogni H di L tale che H > Min e scarta gli altri in modo deterministico grazie al cut.',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Esempio 1: minfilter([1,3,7,2], [3,8,4], K) -> [7]',
        query: 'minfilter([1, 3, 7, 2], [3, 8, 4], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[7]'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'Esempio 2: minfilter([4,2,1,2], [7,5,9], K) -> []',
        query: 'minfilter([4, 2, 1, 2], [7, 5, 9], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Esempio 3: minfilter([3,5,4,7,4], [4,2,5], K) -> [3,5,4,7,4]',
        query: 'minfilter([3, 5, 4, 7, 4], [4, 2, 5], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[3,5,4,7,4]'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Uguaglianza esclusa: minfilter([5,5], [5], K) -> []',
        query: 'minfilter([5, 5], [5], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
    ],
  },

  {
    id: 'exam-13-minfilter-le',
    order: 13,
    title: 'Filtro rispetto al minimo: minfilter/3 (=< min(R))',
    predicateSignature: 'minfilter/3',
    difficulty: 'avanzato',
    difficultyReason:
      'Ricorsione su due liste con operatore Prolog =< (minore o uguale) e gestione deterministica del filtro.',
    sourceTrace: 'Traccia_EMC_07_01_26.pdf (Prova D1)',
    examDate: '7 Gennaio 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato minfilter che riceva due liste L e R di interi positivi e restituisca una lista K contenente tutti e soli i valori di L che siano minori o uguali del minimo valore della lista R.',
    constraints: [
      'In Prolog "minore o uguale" si scrive =< (non <=).',
      'Nota sulla traccia: il primo esempio del PDF riportava [1,3] per un refuso di stampa, ma con min([3,8,4])=3 anche 2 è =< 3, quindi il risultato corretto è [1,3,2].',
    ],
    examples: [
      '?- minfilter([1,3,7,2], [3,8,4], K).   =>  K = [1,3,2]',
      '?- minfilter([4,2,1,2], [7,5,9], K).   =>  K = [4,2,1,2]',
      '?- minfilter([3,5,4,7,4], [4,2,5], K). =>  K = []',
    ],
    starterCode: `% Definisci minfilter(L, R, K) per i valori minori o uguali (=<) al minimo di R:
`,
    suggestedQueries: [
      { label: 'Esempio 1 ([1,3,2])', query: 'minfilter([1, 3, 7, 2], [3, 8, 4], K).' },
      { label: 'Esempio 2 ([4,2,1,2])', query: 'minfilter([4, 2, 1, 2], [7, 5, 9], K).' },
      { label: 'Esempio 3 ([])', query: 'minfilter([3, 5, 4, 7, 4], [4, 2, 5], K).' },
    ],
    hints: [
      'Ricorda che in Prolog l’operatore minore o uguale è =<.',
      'Calcola Min = min(R) con min_lista/2, poi filtra L con H =< Min, !.',
      'Controlla che l’uguaglianza sia inclusa: se H =:= Min, H deve comparire in K.',
    ],
    solutionCode: `min_lista([X], X) :- !.
min_lista([H | T], Min) :-
    min_lista(T, M1),
    (H =< M1 -> Min = H ; Min = M1).

filtra_le([], _, []).
filtra_le([H | T], Min, [H | K]) :-
    H =< Min, !,
    filtra_le(T, Min, K).
filtra_le([_ | T], Min, K) :-
    filtra_le(T, Min, K).

minfilter(L, R, K) :-
    min_lista(R, Min),
    filtra_le(L, Min, K).`,
    solutionExplanation:
      'min_lista/2 calcola il minimo di R; filtra_le/3 include ogni elemento H di L che soddisfa H =< Min e usa il cut (!) per evitare alternative errate al backtracking.',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Esempio 1: minfilter([1,3,7,2], [3,8,4], K) -> [1,3,2]',
        query: 'minfilter([1, 3, 7, 2], [3, 8, 4], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[1,3,2]'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'Esempio 2: minfilter([4,2,1,2], [7,5,9], K) -> [4,2,1,2]',
        query: 'minfilter([4, 2, 1, 2], [7, 5, 9], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[4,2,1,2]'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Esempio 3: minfilter([3,5,4,7,4], [4,2,5], K) -> []',
        query: 'minfilter([3, 5, 4, 7, 4], [4, 2, 5], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Uguaglianza inclusa: minfilter([2,3,2], [2,9], K) -> [2,2]',
        query: 'minfilter([2, 3, 2], [2, 9], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[2,2]'],
        exactCount: 1,
      },
    ],
  },

  {
    id: 'exam-14-maxfilter-lt',
    order: 14,
    title: 'Filtro rispetto al massimo: maxfilter/3 (< max(R))',
    predicateSignature: 'maxfilter/3',
    difficulty: 'avanzato',
    difficultyReason:
      'Decomposizione su due liste: calcolo ricorsivo del massimo di R (max_lista/2) e filtraggio stretto (<) su L con cut.',
    sourceTrace: 'Traccia_EMC_07_01_26.pdf (Prova A2)',
    examDate: '7 Gennaio 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato maxfilter che riceva due liste L e R di interi positivi e restituisca una lista K contenente tutti e soli i valori di L che siano minori del massimo valore della lista R.',
    constraints: [
      'Confronto strettamente minore (<) rispetto al massimo valore di R.',
    ],
    examples: [
      '?- maxfilter([1,3,7,2], [3,8,4], K).   =>  K = [1,3,7,2]',
      '?- maxfilter([4,2,5,2], [3,5,1], K).   =>  K = [4,2,2]',
      '?- maxfilter([3,5,4,7,4], [1,2,1], K). =>  K = []',
    ],
    starterCode: `% Definisci maxfilter(L, R, K) per i valori strettamente minori del massimo di R:
`,
    suggestedQueries: [
      { label: 'Esempio 1 ([1,3,7,2])', query: 'maxfilter([1, 3, 7, 2], [3, 8, 4], K).' },
      { label: 'Esempio 2 ([4,2,2])', query: 'maxfilter([4, 2, 5, 2], [3, 5, 1], K).' },
      { label: 'Esempio 3 ([])', query: 'maxfilter([3, 5, 4, 7, 4], [1, 2, 1], K).' },
    ],
    hints: [
      'Definisci max_lista([X], X) :- !. e il passo ricorsivo che confronta H con il massimo della coda.',
      'Chiama max_lista(R, Max) dentro maxfilter(L, R, K) e passa Max al predicato di filtro.',
      'Nel filtro usa H < Max, ! per trattenere solo gli elementi strettamente minori di Max.',
    ],
    solutionCode: `max_lista([X], X) :- !.
max_lista([H | T], Max) :-
    max_lista(T, M1),
    (H >= M1 -> Max = H ; Max = M1).

filtra_lt([], _, []).
filtra_lt([H | T], Max, [H | K]) :-
    H < Max, !,
    filtra_lt(T, Max, K).
filtra_lt([_ | T], Max, K) :-
    filtra_lt(T, Max, K).

maxfilter(L, R, K) :-
    max_lista(R, Max),
    filtra_lt(L, Max, K).`,
    solutionExplanation:
      'max_lista/2 ricava il massimo di R in una singola scansione; filtra_lt/3 conserva poi tutti gli elementi H di L con H < Max, escludendo in modo deterministico quelli >= Max.',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Esempio 1: maxfilter([1,3,7,2], [3,8,4], K) -> [1,3,7,2]',
        query: 'maxfilter([1, 3, 7, 2], [3, 8, 4], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[1,3,7,2]'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'Esempio 2: maxfilter([4,2,5,2], [3,5,1], K) -> [4,2,2]',
        query: 'maxfilter([4, 2, 5, 2], [3, 5, 1], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[4,2,2]'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Esempio 3: maxfilter([3,5,4,7,4], [1,2,1], K) -> []',
        query: 'maxfilter([3, 5, 4, 7, 4], [1, 2, 1], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Lista L vuota: maxfilter([], [9], K) -> []',
        query: 'maxfilter([], [9], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
    ],
  },

  {
    id: 'exam-15-maxfilter-ge',
    order: 15,
    title: 'Filtro rispetto al massimo: maxfilter/3 (>= max(R))',
    predicateSignature: 'maxfilter/3',
    difficulty: 'avanzato',
    difficultyReason:
      'Calcolo ricorsivo del massimo di R e filtraggio non stretto (>=) su L con controllo del backtracking.',
    sourceTrace: 'Traccia_EMC_07_01_26.pdf (Prova B2)',
    examDate: '7 Gennaio 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato maxfilter che riceva due liste L e R di interi positivi e restituisca una lista K contenente tutti e soli i valori di L che siano maggiori o uguali del massimo valore della lista R.',
    constraints: [
      'Confronto maggiore o uguale (>=) rispetto al massimo valore di R.',
    ],
    examples: [
      '?- maxfilter([1,3,7,2], [3,8,4], K).   =>  K = []',
      '?- maxfilter([4,2,5,2], [4,1,2], K).   =>  K = [4,5]',
      '?- maxfilter([3,5,4,7,4], [1,2,1], K). =>  K = [3,5,4,7,4]',
    ],
    starterCode: `% Definisci maxfilter(L, R, K) per i valori maggiori o uguali al massimo di R:
`,
    suggestedQueries: [
      { label: 'Esempio 1 ([])', query: 'maxfilter([1, 3, 7, 2], [3, 8, 4], K).' },
      { label: 'Esempio 2 ([4,5])', query: 'maxfilter([4, 2, 5, 2], [4, 1, 2], K).' },
      { label: 'Esempio 3 ([3,5,4,7,4])', query: 'maxfilter([3, 5, 4, 7, 4], [1, 2, 1], K).' },
    ],
    hints: [
      'Calcola il massimo Max di R con max_lista(R, Max).',
      'Filtra L con H >= Max, ! nella clausola di inclusione.',
      'Controlla che gli elementi uguali a Max vengano inclusi (come 4 in [4,2,5,2] con max([4,1,2])=4).',
    ],
    solutionCode: `max_lista([X], X) :- !.
max_lista([H | T], Max) :-
    max_lista(T, M1),
    (H >= M1 -> Max = H ; Max = M1).

filtra_ge([], _, []).
filtra_ge([H | T], Max, [H | K]) :-
    H >= Max, !,
    filtra_ge(T, Max, K).
filtra_ge([_ | T], Max, K) :-
    filtra_ge(T, Max, K).

maxfilter(L, R, K) :-
    max_lista(R, Max),
    filtra_ge(L, Max, K).`,
    solutionExplanation:
      'Calcolato Max = max(R) con max_lista/2, filtra_ge/3 trattiene ogni elemento H >= Max con mutua esclusione garantita dal cut.',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Esempio 1: maxfilter([1,3,7,2], [3,8,4], K) -> []',
        query: 'maxfilter([1, 3, 7, 2], [3, 8, 4], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'Esempio 2: maxfilter([4,2,5,2], [4,1,2], K) -> [4,5]',
        query: 'maxfilter([4, 2, 5, 2], [4, 1, 2], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[4,5]'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Esempio 3: maxfilter([3,5,4,7,4], [1,2,1], K) -> [3,5,4,7,4]',
        query: 'maxfilter([3, 5, 4, 7, 4], [1, 2, 1], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[3,5,4,7,4]'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Lista L vuota: maxfilter([], [4,1], K) -> []',
        query: 'maxfilter([], [4, 1], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
    ],
  },

  {
    id: 'exam-16-maxfilter-le',
    order: 16,
    title: 'Filtro rispetto al massimo: maxfilter/3 (=< max(R))',
    predicateSignature: 'maxfilter/3',
    difficulty: 'avanzato',
    difficultyReason:
      'Calcolo ricorsivo del massimo di R e filtraggio non stretto (=<) su L con cut.',
    sourceTrace: 'Traccia_EMC_07_01_26.pdf (Prova C2)',
    examDate: '7 Gennaio 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato maxfilter che riceva due liste L e R di interi positivi e restituisca una lista K contenente tutti e soli i valori di L che siano minori o uguali del massimo valore della lista R.',
    constraints: [
      'Usa l’operatore Prolog =< per il confronto minore o uguale rispetto al massimo di R.',
    ],
    examples: [
      '?- maxfilter([1,3,7,2], [3,8,4], K).   =>  K = [1,3,7,2]',
      '?- maxfilter([7,9,5,8], [2,1,4], K).   =>  K = []',
      '?- maxfilter([3,5,4,7,4], [1,3,1], K). =>  K = [3]',
    ],
    starterCode: `% Definisci maxfilter(L, R, K) per i valori minori o uguali (=<) al massimo di R:
`,
    suggestedQueries: [
      { label: 'Esempio 1 ([1,3,7,2])', query: 'maxfilter([1, 3, 7, 2], [3, 8, 4], K).' },
      { label: 'Esempio 2 ([])', query: 'maxfilter([7, 9, 5, 8], [2, 1, 4], K).' },
      { label: 'Esempio 3 ([3])', query: 'maxfilter([3, 5, 4, 7, 4], [1, 3, 1], K).' },
    ],
    hints: [
      'Calcola Max = max(R) tramite max_lista(R, Max).',
      'Nel filtro usa H =< Max, ! per includere H in testa a K.',
      'Verifica che il valore 3 in [3,5,4,7,4] con max([1,3,1])=3 venga incluso.',
    ],
    solutionCode: `max_lista([X], X) :- !.
max_lista([H | T], Max) :-
    max_lista(T, M1),
    (H >= M1 -> Max = H ; Max = M1).

filtra_le([], _, []).
filtra_le([H | T], Max, [H | K]) :-
    H =< Max, !,
    filtra_le(T, Max, K).
filtra_le([_ | T], Max, K) :-
    filtra_le(T, Max, K).

maxfilter(L, R, K) :-
    max_lista(R, Max),
    filtra_le(L, Max, K).`,
    solutionExplanation:
      'Calcolato Max = max(R), filtra_le/3 scorre L includendo ogni H =< Max. Il cut (!) impedisce al backtracking di generare soluzioni incomplete.',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Esempio 1: maxfilter([1,3,7,2], [3,8,4], K) -> [1,3,7,2]',
        query: 'maxfilter([1, 3, 7, 2], [3, 8, 4], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[1,3,7,2]'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'Esempio 2: maxfilter([7,9,5,8], [2,1,4], K) -> []',
        query: 'maxfilter([7, 9, 5, 8], [2, 1, 4], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Esempio 3: maxfilter([3,5,4,7,4], [1,3,1], K) -> [3]',
        query: 'maxfilter([3, 5, 4, 7, 4], [1, 3, 1], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[3]'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Duplicati sul bordo: maxfilter([3,3,4], [3], K) -> [3,3]',
        query: 'maxfilter([3, 3, 4], [3], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[3,3]'],
        exactCount: 1,
      },
    ],
  },

  {
    id: 'exam-17-maxfilter-gt',
    order: 17,
    title: 'Filtro rispetto al massimo: maxfilter/3 (> max(R))',
    predicateSignature: 'maxfilter/3',
    difficulty: 'avanzato',
    difficultyReason:
      'Calcolo ricorsivo del massimo di R e filtraggio stretto (>) su L con mutua esclusione deterministica.',
    sourceTrace: 'Traccia_EMC_07_01_26.pdf (Prova D2)',
    examDate: '7 Gennaio 2026',
    originalText:
      'Si definisca un predicato PROLOG chiamato maxfilter che riceva due liste L e R di interi positivi e restituisca una lista K contenente tutti e soli i valori di L che siano maggiori del massimo valore della lista R.',
    constraints: [
      'Confronto strettamente maggiore (>) rispetto al massimo valore di R.',
    ],
    examples: [
      '?- maxfilter([1,3,7,2], [3,8,4], K).   =>  K = []',
      '?- maxfilter([4,2,5,2], [1,4,2], K).   =>  K = [5]',
      '?- maxfilter([3,5,4,7,4], [1,2,1], K). =>  K = [3,5,4,7,4]',
    ],
    starterCode: `% Definisci maxfilter(L, R, K) per i valori strettamente maggiori del massimo di R:
`,
    suggestedQueries: [
      { label: 'Esempio 1 ([])', query: 'maxfilter([1, 3, 7, 2], [3, 8, 4], K).' },
      { label: 'Esempio 2 ([5])', query: 'maxfilter([4, 2, 5, 2], [1, 4, 2], K).' },
      { label: 'Esempio 3 ([3,5,4,7,4])', query: 'maxfilter([3, 5, 4, 7, 4], [1, 2, 1], K).' },
    ],
    hints: [
      'Trova Max = max(R) tramite max_lista(R, Max).',
      'Nel predicato di filtro usa H > Max, ! per includere solo gli elementi strettamente maggiori.',
      'Controlla che 4 in [4,2,5,2] con max([1,4,2])=4 venga escluso e resti solo [5].',
    ],
    solutionCode: `max_lista([X], X) :- !.
max_lista([H | T], Max) :-
    max_lista(T, M1),
    (H >= M1 -> Max = H ; Max = M1).

filtra_gt([], _, []).
filtra_gt([H | T], Max, [H | K]) :-
    H > Max, !,
    filtra_gt(T, Max, K).
filtra_gt([_ | T], Max, K) :-
    filtra_gt(T, Max, K).

maxfilter(L, R, K) :-
    max_lista(R, Max),
    filtra_gt(L, Max, K).`,
    solutionExplanation:
      'Calcolato Max = max(R), filtra_gt/3 conserva tutti e soli gli elementi H di L con H > Max, evitando risposte duplicate o errate tramite il cut.',
    maxGrade: 30,
    tests: [
      {
        id: 't1',
        description: 'Esempio 1: maxfilter([1,3,7,2], [3,8,4], K) -> []',
        query: 'maxfilter([1, 3, 7, 2], [3, 8, 4], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
      {
        id: 't2',
        description: 'Esempio 2: maxfilter([4,2,5,2], [1,4,2], K) -> [5]',
        query: 'maxfilter([4, 2, 5, 2], [1, 4, 2], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[5]'],
        exactCount: 1,
      },
      {
        id: 't3',
        description: 'Esempio 3: maxfilter([3,5,4,7,4], [1,2,1], K) -> [3,5,4,7,4]',
        query: 'maxfilter([3, 5, 4, 7, 4], [1, 2, 1], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[3,5,4,7,4]'],
        exactCount: 1,
      },
      {
        id: 't4',
        description: 'Lista L vuota: maxfilter([], [1,2], K) -> []',
        query: 'maxfilter([], [1, 2], K).',
        expect: 'bindings',
        expectedVariable: 'K',
        expectedValues: ['[]'],
        exactCount: 1,
      },
    ],
  },
];
