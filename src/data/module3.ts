import type { LessonDef, ModuleDef } from '../types';

export const MODULE_3: ModuleDef = {
  id: 'mod-3',
  number: 3,
  title: 'Termini, Unificazione, Aritmetica e Liste',
  description:
    'Classificazione dei termini, tipizzazione dinamica, strutture ad albero, algoritmo di unificazione e occur check, aritmetica con is, confronti, funzioni ricorsive e liste.',
  sourceFile: 'Prolog 3 - Termini unificazione aritmetica e liste.html',
  objectives: [
    'Classificare i termini Prolog (costanti, variabili, strutture, liste) e riconoscerli tramite i predicati di tipo predefiniti.',
    "Applicare l'unificazione (=) passo per passo e comprendere il ruolo dell'occur check.",
    "Valutare espressioni aritmetiche con is, usare gli operatori relazionali (=:=, =\\=, <, =<, >, >=) e tradurre funzioni matematiche in predicati a n+1 argomenti.",
    'Manipolare liste tramite la notazione [Testa|Coda] e implementare i predicati fondamentali is_list/1, member/2, length/2 e append/3.',
  ],
  lessonIds: ['lesson-3-1', 'lesson-3-2', 'lesson-3-3'],
};

export const MODULE_3_LESSONS: LessonDef[] = [
  {
    id: 'lesson-3-1',
    moduleId: 'mod-3',
    number: '3.1',
    title: 'Termini, tipizzazione dinamica, strutture e unificazione',
    subtitle:
      'Atomi, numeri, variabili, strutture come alberi, algoritmo di unificazione (=) e occur check.',
    sourceRef: 'Lezione 3 · Sezioni 1–8',
    prerequisites: ['lesson-2-3'],
    theory: [
      {
        id: 't-3-1-1',
        title: 'I termini di Prolog: costanti e variabili',
        blocks: [
          {
            type: 'paragraph',
            text: 'In Prolog fatti, regole e query sono tutti costruiti a partire da termini. I termini si dividono in quattro categorie: costanti (atomi e numeri), variabili, strutture e liste.',
          },
          {
            type: 'table',
            headers: ['Categoria', 'Regola sintattica', 'Esempi'],
            rows: [
              [
                'Atomi (parole)',
                'Lettere/cifre/underscore che iniziano con minuscola, oppure racchiusi tra apici singoli',
                "tommaso, toMMaso_27, 'Tommaso d''Aquino'",
              ],
              [
                'Atomi (simboli)',
                'Sequenze di caratteri speciali',
                ':   ;   .   :-',
              ],
              [
                'Numeri',
                'Interi o decimali, anche con segno',
                '12, -34, 345.01, -0.328',
              ],
              [
                'Variabili',
                'Iniziano con lettera maiuscola oppure con _',
                'X, Pippo, _temp, _',
              ],
            ],
          },
        ],
      },
      {
        id: 't-3-1-2',
        title: 'Tipizzazione dinamica e predicati di tipo',
        blocks: [
          {
            type: 'paragraph',
            text: 'Il Prolog è un linguaggio a tipizzazione dinamica: non si dichiarano i tipi delle variabili, ma esistono predicati predefiniti per verificare il tipo di un termine a tempo di esecuzione.',
          },
          {
            type: 'table',
            headers: ['Predicato', 'Significato', 'Esempi'],
            rows: [
              ['var(T) / nonvar(T)', 'Verifica se T è (o non è) una variabile libera', 'var(X) -> true · nonvar(X) -> false'],
              ['integer(T), float(T), number(T)', 'Verifica se T è intero, decimale o numerico', 'integer(3) -> true · number(-0.5) -> true'],
              ['atom(T)', 'Verifica se T è un atomo (non numero né variabile)', "atom(pippo) -> true · atom(3) -> false · atom('3') -> true · atom(:-) -> true"],
              ['atomic(T)', 'Verifica se T è una costante (atomo oppure numero)', 'atomic(pippo) -> true · atomic(3) -> true · atomic(Pippo) -> false'],
            ],
          },
        ],
      },
      {
        id: 't-3-1-3',
        title: 'Strutture come alberi',
        blocks: [
          {
            type: 'paragraph',
            text: 'Una struttura ha la forma funtore(termine1, ..., termineN), dove il funtore è un atomo e gli argomenti sono altri termini, semplici o composti. Ogni struttura corrisponde a un albero con il funtore alla radice e gli argomenti come rami.',
          },
          {
            type: 'code',
            code: `libro('Le tigri di Mompracem', autore(emilio, salgari))
padre(padre(antonio))
3+2
impiegato(rossi, indirizzo(via(pietroBucci), numero(32)))`,
          },
          {
            type: 'callout',
            variant: 'info',
            title: 'Uniformità sintattica del Prolog',
            text: 'Anche i fatti sono strutture; anche una sequenza di goal è una struttura con la virgola (,) come funtore principale; anche una regola è una struttura con funtore principale :-. Non esiste differenza sintattica tra dati (strutture) e codice (fatti, regole, goal).',
          },
        ],
      },
      {
        id: 't-3-1-4',
        title: 'Unificazione (=), occur check e buona programmazione',
        blocks: [
          {
            type: 'paragraph',
            text: 'Due termini sono unificabili se sono già identici oppure se contengono variabili che possono essere istanziate in modo da renderli uguali. In Prolog l’operatore = verifica l’unificabilità: non è un assegnamento e non valuta espressioni aritmetiche (2+3 = 5 restituisce false perché 2+3 è la struttura +(2,3)).',
          },
          {
            type: 'table',
            headers: ['Termine 1', 'Termine 2', 'Risultato'],
            rows: [
              ['tommaso', 'X', 'Unificabili: X = tommaso'],
              ['nonno(X, Y)', 'nonno(tommaso, Z)', 'Unificabili: X = tommaso, Y = Z'],
              ['nonno(tommaso, X)', 'nonno(Y, linda)', 'Unificabili: Y = tommaso, X = linda'],
              ['nonno(tommaso, X)', 'nonno(X, linda)', 'Non unificabili: X dovrebbe valere sia tommaso sia linda'],
              ['p(X, f(e), X)', 'p(f(Y), Y, Z)', 'Unificabili: X = f(f(e)), Y = f(e), Z = f(f(e))'],
            ],
          },
          {
            type: 'callout',
            variant: 'warning',
            title: 'Occur check e termini ciclici',
            text: 'In teoria una variabile X non può unificare con un termine che la contiene (es. X = padre(X)) perché genererebbe un termine infinito. Per efficienza Prolog omette l’occur check in =; per forzarlo si usa il predicato predefinito unify_with_occurs_check(X, padre(X)), che restituisce false.',
          },
          {
            type: 'list',
            items: [
              'Strategia di ricerca: clausole valutate dall’alto in basso, goal da sinistra a destra, backtracking sulle scelte errate.',
              'Buona programmazione (1): in una procedura metti prima i fatti e poi le regole.',
              'Buona programmazione (2): nel corpo di una regola metti prima i goal più facili da dimostrare o da refutare.',
            ],
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex-3-1-1',
        title: 'Unificazione passo per passo su strutture annidate',
        description:
          'Confronto tra p(X, f(e), X) e p(f(Y), Y, Z): ogni legame scoperto viene applicato subito a entrambi i termini.',
        program: `% Nessun fatto necessario: usiamo direttamente l'operatore di unificazione =`,
        query: 'p(X, f(e), X) = p(f(Y), Y, Z).',
        explanation:
          '1° argomento: X = f(Y). 2° argomento: Y = f(e), quindi X diventa f(f(e)). 3° argomento: Z = X = f(f(e)).',
      },
      {
        id: 'ex-3-1-2',
        title: 'Estrarre dati da strutture annidate con pattern matching',
        description:
          'Uso di strutture composte (libro/2 con autore/2) per interrogare il cognome di un autore tramite unificazione.',
        program: `libro('Le tigri di Mompracem', autore(emilio, salgari)).
libro('Il nome della rosa', autore(umberto, eco)).
libro('I promessi sposi', autore(alessandro, manzoni)).`,
        query: 'libro(Titolo, autore(_, salgari)).',
        explanation:
          'La variabile anonima _ ignora il nome proprio mentre salgari unifica solo con il secondo argomento di autore/2, trovando Titolo = \'Le tigri di Mompracem\'.',
      },
    ],
    interactions: [
      {
        id: 'int-3-1-1',
        topicTag: 'Tipizzazione dinamica',
        prompt: "Quale di queste query restituisce true in Prolog?",
        options: [
          "atom('3') e atomic(3)",
          'atom(3) e atom(X)',
          'atomic(Pippo) e var(pippo)',
        ],
        correctIndex: 0,
        explanation:
          "'3' tra apici è un atomo (quindi atom('3') è true), mentre 3 è un numero (atom(3) è false, ma atomic(3) è true perché atomic riconosce sia atomi sia numeri).",
      },
      {
        id: 'int-3-1-2',
        topicTag: 'Unificazione',
        prompt: 'Che cosa risponde Prolog alla query ?- 2+3 = 5.?',
        options: [
          'false, perché = non valuta espressioni aritmetiche: 2+3 è la struttura +(2,3), diversa dal numero 5.',
          'true, perché 2+3 vale 5.',
          'Errore di istanziazione.',
        ],
        correctIndex: 0,
        explanation:
          'L’operatore = esegue solo unificazione sintattica tra termini: +(2,3) e 5 hanno funtori/tipi diversi e non unificano.',
      },
      {
        id: 'int-3-1-3',
        topicTag: 'Occur check',
        prompt: 'Qual è la differenza tra ?- X = padre(X). e ?- unify_with_occurs_check(X, padre(X)).?',
        options: [
          'La prima omette l’occur check per efficienza, mentre la seconda lo esegue e fallisce (false) perché X occorre dentro padre(X).',
          'Entrambe falliscono sempre allo stesso modo.',
          'Entrambe hanno successo e legano X = padre.',
        ],
        correctIndex: 0,
        explanation:
          'Prolog standard non esegue l’occur check nell’unificazione = per ragioni di prestazioni; unify_with_occurs_check/2 forza il controllo ed evita termini infiniti.',
      },
    ],
    lab: {
      title: 'Laboratorio 3.1 — Predicati di tipo, strutture e unificazione',
      instructions:
        'Esplora i predicati di tipo (atom/1, atomic/1, var/1) e prova a unificare strutture annidate come impiegato/2 e libro/2.',
      starterCode: `libro('Le tigri di Mompracem', autore(emilio, salgari)).
libro('Il nome della rosa', autore(umberto, eco)).

impiegato(rossi, indirizzo(via(pietroBucci), numero(32))).
impiegato(bianchi, indirizzo(via(garibaldi), numero(10))).`,
      suggestedQueries: [
        { label: 'Unificazione passo per passo', query: 'p(X, f(e), X) = p(f(Y), Y, Z).' },
        { label: 'Trova la via di rossi', query: 'impiegato(rossi, indirizzo(via(V), numero(N))).' },
        { label: 'Controllo tipo: atom(:-)', query: 'atom(:-).' },
        { label: 'Occur check', query: 'unify_with_occurs_check(X, padre(X)).' },
      ],
      hints: [
        "Prova anche ?- nonno(tommaso, X) = nonno(X, linda). per verificare perché fallisce.",
        "Prova ?- X = 2+3. per vedere che X si lega alla struttura 2+3 senza valutarla.",
      ],
    },
    verification: [
      {
        id: 'ver-3-1-q1',
        kind: 'quiz',
        topicTag: 'Unificazione',
        prompt: 'Quale sostituzione produce ?- nonno(tommaso, X) = nonno(Y, linda).?',
        options: [
          'Y = tommaso, X = linda',
          'Fallisce perché X e Y sono variabili diverse',
          'X = tommaso, Y = linda',
        ],
        correctIndex: 0,
        explanation:
          'Confrontando argomento per argomento: il primo argomento lega Y = tommaso, il secondo lega X = linda.',
      },
      {
        id: 'ver-3-1-ex1',
        kind: 'prolog-code',
        topicTag: 'Strutture',
        title: 'Estrai informazioni da strutture annidate',
        prompt:
          'Data la struttura libro(Titolo, autore(Nome, Cognome)), scrivi una regola cognome_autore(Titolo, Cognome) che, dato un titolo, restituisca il cognome dell’autore tramite unificazione. Includi anche almeno due fatti libro/2, tra cui uno con titolo tigri e autore(emilio, salgari).',
        starterCode: `libro(tigri, autore(emilio, salgari)).
libro(rosa, autore(umberto, eco)).

% Scrivi qui la regola cognome_autore(Titolo, Cognome):
`,
        solutionCode: `libro(tigri, autore(emilio, salgari)).
libro(rosa, autore(umberto, eco)).

cognome_autore(Titolo, Cognome) :- libro(Titolo, autore(_, Cognome)).`,
        hints: [
          'Usa libro(Titolo, autore(_, Cognome)) nel corpo della regola.',
          'La variabile anonima _ permette di ignorare il nome dell’autore.',
        ],
        tests: [
          {
            id: 't1',
            description: 'cognome_autore(tigri, C) trova salgari',
            query: 'cognome_autore(tigri, C).',
            expect: 'bindings',
            expectedVariable: 'C',
            expectedValues: ['salgari'],
          },
          {
            id: 't2',
            description: 'Funziona su un nuovo fatto aggiunto a runtime',
            setupCode: 'libro(divina, autore(dante, alighieri)).',
            query: 'cognome_autore(divina, C).',
            expect: 'bindings',
            expectedVariable: 'C',
            expectedValues: ['alighieri'],
          },
          {
            id: 't3',
            description: 'Titolo inesistente fallisce',
            query: 'cognome_autore(inesistente, _).',
            expect: 'false',
          },
        ],
      },
    ],
  },
  {
    id: 'lesson-3-2',
    moduleId: 'mod-3',
    number: '3.2',
    title: 'Aritmetica, operatore is, confronti e funzioni',
    subtitle:
      'Valutazione di espressioni con is, variabili write-once, operatori relazionali e predicati ricorsivi aritmetici.',
    sourceRef: 'Lezione 3 · Sezioni 9–14',
    prerequisites: ['lesson-3-1'],
    theory: [
      {
        id: 't-3-2-1',
        title: "Le espressioni sono termini; l'operatore is le valuta",
        blocks: [
          {
            type: 'paragraph',
            text: 'Gli operatori aritmetici (+, -, *, /, mod, ...) sono simboli funzionali predefiniti: 2+3*5 è una struttura equivalente a +(2, *(3, 5)). Per valutare numericamente un’espressione si usa l’operatore infisso T is Expr: Expr viene valutata e il risultato viene unificato con T.',
          },
          {
            type: 'code',
            code: `?- X is 2+3.
X = 5.
?- 0 is 3-3.
true.
?- X is Y-1.
% ERRORE: le variabili in Expr devono essere già istanziate!`,
          },
          {
            type: 'callout',
            variant: 'warning',
            title: "Con is l'ordine dei goal conta",
            text: 'La query ?- X is 2+3, Y is X+1. riesce (X = 5, Y = 6), mentre ?- Y is X+1, X is 2+3. genera un errore di istanziazione perché al momento di valutare X+1 la variabile X non ha ancora un valore numerico.',
          },
        ],
      },
      {
        id: 't-3-2-2',
        title: 'Variabili write-once e valutazione differita',
        blocks: [
          {
            type: 'paragraph',
            text: 'In Prolog le variabili sono write-once (si istanziano una sola volta lungo un ramo di calcolo): X is X+1 non è un assegnamento imperativo. Se X vale già 5, allora X is X+1 significa "5 unifica con 6", che fallisce (false).',
          },
          {
            type: 'code',
            code: `?- X is 2+3, X is 4+1.   % true: X = 5
?- X is 2+3, X is X+1.   % false!

p(a, 2+3*5).
q(X, Y) :- p(a, Y), X is Y.
% ?- q(X, Y). -> X = 17 (valutato), Y = 2+3*5 (termine non valutato)`,
          },
        ],
      },
      {
        id: 't-3-2-3',
        title: 'Operatori relazionali vs uguaglianza di termini',
        blocks: [
          {
            type: 'table',
            headers: ['Operatore', 'Significato', 'Valuta le espressioni?'],
            rows: [
              ['X < Y', 'Minore', 'Sì (entrambi gli operandi devono essere istanziati)'],
              ['X > Y', 'Maggiore', 'Sì'],
              ['X =< Y', 'Minore o uguale (nota l’ordine =<, non <=)', 'Sì'],
              ['X >= Y', 'Maggiore o uguale', 'Sì'],
              ['X =:= Y', 'Uguaglianza aritmetica (di valori)', 'Sì: 2+3 =:= 1+4 -> true'],
              ['X =\\= Y', 'Disuguaglianza aritmetica (di valori)', 'Sì: 2+3 =\\= 6 -> true'],
              ['X == Y', 'Identità sintattica di termini', 'No: 2+3 == 1+4 -> false'],
            ],
          },
        ],
      },
      {
        id: 't-3-2-4',
        title: 'Calcolo di funzioni: da n argomenti a predicati a n+1 argomenti',
        blocks: [
          {
            type: 'paragraph',
            text: 'In Prolog non esistono funzioni con valore di ritorno: una funzione matematica f(x1, ..., xn) = y diventa una relazione f(X1, ..., Xn, Y) in cui l’ultimo argomento rappresenta il risultato.',
          },
          {
            type: 'code',
            code: `% Fattoriale: fatt(0)=1, fatt(n)=n*fatt(n-1) per n>0
fatt(0, 1).
fatt(N, Y) :- N > 0, N1 is N-1, fatt(N1, Y1), Y is N*Y1.

% Valore assoluto
abs(X, X) :- X >= 0.
abs(X, Y) :- X < 0, Y is -X.

% Ricorsione mutua: pari e dispari
pari(0).
pari(X) :- X > 0, X1 is X-1, dispari(X1).
dispari(X) :- X > 0, X1 is X-1, pari(X1).`,
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex-3-2-1',
        title: 'Fattoriale ricorsivo: fatt(4, Y)',
        description:
          'Calcolo del fattoriale con caso base fatt(0, 1) e passo ricorsivo che usa N1 is N-1 e Y is N*Y1.',
        program: `fatt(0, 1).
fatt(N, Y) :-
    N > 0,
    N1 is N - 1,
    fatt(N1, Y1),
    Y is N * Y1.`,
        query: 'fatt(4, Y).',
        explanation:
          'Prolog scende da 4 a 3, 2, 1, 0 (trovando Y=1), poi risale moltiplicando 1*1=1, 2*1=2, 3*2=6, 4*6=24.',
      },
      {
        id: 'ex-3-2-2',
        title: 'Valore assoluto e ricorsione mutua (pari/dispari)',
        description:
          'Due esempi classici dalla Lezione 3: abs/2 con operatori relazionali e pari/1–dispari/1 con ricorsione mutua.',
        program: `abs(X, X) :- X >= 0.
abs(X, Y) :- X < 0, Y is -X.

pari(0).
pari(X) :- X > 0, X1 is X - 1, dispari(X1).
dispari(X) :- X > 0, X1 is X - 1, pari(X1).`,
        query: 'abs(-7, A), pari(6).',
        explanation:
          'abs(-7, A) usa la seconda clausola (-7 < 0) calcolando A = 7; pari(6) alterna pari e dispari fino al caso base pari(0).',
      },
    ],
    interactions: [
      {
        id: 'int-3-2-1',
        topicTag: 'Aritmetica e is',
        prompt: 'Che cosa produce la query ?- X is 2+3, X is X+1.?',
        options: [
          'false, perché X è già istanziata a 5 e non può unificare con 6 (variabili write-once).',
          'X = 6.',
          'X = 5.',
        ],
        correctIndex: 0,
        explanation:
          'In Prolog le variabili non si riassegnano: dopo X is 2+3, X vale 5; il secondo goal valuta 5+1=6 e tenta 5 = 6, fallendo.',
      },
      {
        id: 'int-3-2-2',
        topicTag: 'Operatori relazionali',
        prompt: 'Qual è il risultato di ?- 2+3 =:= 1+4. rispetto a ?- 2+3 == 1+4.?',
        options: [
          'La prima dà true (confronta i valori 5 e 5), la seconda dà false (confronta i termini +(2,3) e +(1,4)).',
          'Entrambe danno true.',
          'Entrambe danno false.',
        ],
        correctIndex: 0,
        explanation:
          '=:= valuta entrambe le espressioni aritmetiche prima di confrontarle; == confronta la struttura sintattica senza valutare.',
      },
      {
        id: 'int-3-2-3',
        topicTag: 'Aritmetica e is',
        prompt: 'Perché ?- Y is X+1, X is 2+3. fallisce con errore?',
        options: [
          'Perché nel primo goal X non è ancora istanziata quando is tenta di valutare X+1.',
          'Perché in Prolog non si possono usare due is nella stessa query.',
          'Perché 2+3 non è un numero intero.',
        ],
        correctIndex: 0,
        explanation:
          'I goal sono valutati da sinistra a destra e il secondo argomento di is deve essere completamente istanziato al momento della valutazione.',
      },
    ],
    lab: {
      title: 'Laboratorio 3.2 — Funzioni aritmetiche e confronti',
      instructions:
        'Testa fatt/2, abs/2, pari/1 e dispari/1. Prova poi a scrivere una regola somma_fino(N, S) che calcoli 1 + 2 + ... + N.',
      starterCode: `fatt(0, 1).
fatt(N, Y) :- N > 0, N1 is N - 1, fatt(N1, Y1), Y is N * Y1.

abs(X, X) :- X >= 0.
abs(X, Y) :- X < 0, Y is -X.

pari(0).
pari(X) :- X > 0, X1 is X - 1, dispari(X1).
dispari(X) :- X > 0, X1 is X - 1, pari(X1).`,
      suggestedQueries: [
        { label: 'fatt(5, Y)', query: 'fatt(5, Y).' },
        { label: 'abs(-12, Y)', query: 'abs(-12, Y).' },
        { label: 'dispari(5)', query: 'dispari(5).' },
        { label: 'Confronto valori: 2+3 =:= 1+4', query: '2+3 =:= 1+4.' },
      ],
      hints: [
        'Ricorda che per minore o uguale si scrive =< e non <=.',
        'Per somma_fino(N, S): caso base somma_fino(0, 0). e passo ricorsivo con N > 0, N1 is N-1, somma_fino(N1, S1), S is S1 + N.',
      ],
    },
    verification: [
      {
        id: 'ver-3-2-q1',
        kind: 'quiz',
        topicTag: 'Operatori relazionali',
        prompt: 'Quale operatore Prolog verifica il "minore o uguale" aritmetico?',
        options: ['=<', '<=', '=\\='],
        correctIndex: 0,
        explanation:
          'In Prolog il minore o uguale si scrive =< (per non confonderlo con una freccia <=).',
      },
      {
        id: 'ver-3-2-ex1',
        kind: 'prolog-code',
        topicTag: 'Calcolo di funzioni',
        title: 'Implementa il fattoriale fatt(N, Y)',
        prompt:
          'Scrivi il predicato ricorsivo fatt(N, Y) che calcola il fattoriale di un intero non negativo N (fatt(0, 1) e per N > 0, Y = N * fatt(N-1)).',
        starterCode: `% Definisci fatt(N, Y) con caso base N = 0 e caso ricorsivo N > 0\n`,
        solutionCode: `fatt(0, 1).\nfatt(N, Y) :- N > 0, N1 is N - 1, fatt(N1, Y1), Y is N * Y1.`,
        hints: [
          'Caso base: fatt(0, 1).',
          'Nel caso ricorsivo controlla N > 0 prima di calcolare N1 is N - 1.',
        ],
        tests: [
          {
            id: 't1',
            description: 'fatt(0, Y) restituisce 1',
            query: 'fatt(0, Y).',
            expect: 'bindings',
            expectedVariable: 'Y',
            expectedValues: ['1'],
          },
          {
            id: 't2',
            description: 'fatt(5, Y) restituisce 120',
            query: 'fatt(5, Y).',
            expect: 'bindings',
            expectedVariable: 'Y',
            expectedValues: ['120'],
          },
          {
            id: 't3',
            description: 'fatt(-1, _) fallisce senza andare in loop',
            query: 'fatt(-1, _).',
            expect: 'false',
          },
        ],
      },
      {
        id: 'ver-3-2-ex2',
        kind: 'prolog-code',
        topicTag: 'Aritmetica e is',
        title: 'Implementa il valore assoluto abs(X, Y)',
        prompt:
          'Scrivi il predicato abs(X, Y) vero quando Y è il valore assoluto del numero X (usando gli operatori relazionali >=, < e is).',
        starterCode: `% Definisci abs(X, Y)\n`,
        solutionCode: `abs(X, X) :- X >= 0.\nabs(X, Y) :- X < 0, Y is -X.`,
        hints: [
          'Se X >= 0, il risultato è X stesso.',
          'Se X < 0, calcola Y is -X.',
        ],
        tests: [
          {
            id: 't1',
            description: 'abs(7, Y) restituisce 7',
            query: 'abs(7, Y).',
            expect: 'bindings',
            expectedVariable: 'Y',
            expectedValues: ['7'],
          },
          {
            id: 't2',
            description: 'abs(-9, Y) restituisce 9',
            query: 'abs(-9, Y).',
            expect: 'bindings',
            expectedVariable: 'Y',
            expectedValues: ['9'],
          },
          {
            id: 't3',
            description: 'abs(0, Y) restituisce 0',
            query: 'abs(0, Y).',
            expect: 'bindings',
            expectedVariable: 'Y',
            expectedValues: ['0'],
          },
        ],
      },
    ],
  },
  {
    id: 'lesson-3-3',
    moduleId: 'mod-3',
    number: '3.3',
    title: 'Liste: [Testa|Coda] e predicati fondamentali',
    subtitle:
      'Struttura delle liste, unificazione con [H|T] e predicati ricorsivi is_list/1, member/2, length/2 e append/3.',
    sourceRef: 'Lezione 3 · Sezioni 15–21',
    prerequisites: ['lesson-3-2'],
    theory: [
      {
        id: 't-3-3-1',
        title: 'Liste: testa e coda [H|T]',
        blocks: [
          {
            type: 'paragraph',
            text: 'La lista è la struttura dati fondamentale del Prolog: una sequenza finita di termini tra parentesi quadre separati da virgole, senza vincoli di tipo e con annidamento arbitrario. Ogni lista non vuota si divide in testa (primo elemento) e coda (la lista dei rimanenti elementi) con la notazione [Testa|Coda].',
          },
          {
            type: 'table',
            headers: ['Lista', 'Testa (H)', 'Coda (T)'],
            rows: [
              ['[genova, milano, roma]', 'genova', '[milano, roma]'],
              ['[10, 20, [30, 40], cinquanta]', '10', '[20, [30, 40], cinquanta]'],
              ['[a]', 'a', '[]'],
              ['[[a, b, c]]', '[a, b, c]', '[]'],
              ['[]', '— (non esiste)', '— (non esiste)'],
            ],
          },
          {
            type: 'callout',
            variant: 'info',
            title: 'Regole chiave su testa e coda',
            text: 'La coda è sempre una lista (per una lista di un solo elemento la coda è []). La lista vuota [] non ha né testa né coda, quindi [H|T] = [] fallisce sempre.',
          },
        ],
      },
      {
        id: 't-3-3-2',
        title: 'Accedere alle liste tramite unificazione',
        blocks: [
          {
            type: 'table',
            headers: ['Pattern', 'Lista', 'Istanziazione'],
            rows: [
              ['[X, Y | Z]', '[rossi, verdi]', 'X = rossi, Y = verdi, Z = []'],
              ['[X, Y | Z]', '[prolog, lisp, pascal]', 'X = prolog, Y = lisp, Z = [pascal]'],
              ['[X, Y, Z]', '[prolog, lisp, pascal]', 'X = prolog, Y = lisp, Z = pascal'],
              ['[studenti, [Y, Z]]', '[X, [mario, giovanni]]', 'X = studenti, Y = mario, Z = giovanni'],
            ],
          },
        ],
      },
      {
        id: 't-3-3-3',
        title: 'Predicati ricorsivi: is_list/1 e member/2',
        blocks: [
          {
            type: 'paragraph',
            text: 'La definizione induttiva delle liste (o [] oppure [H|T]) si riflette direttamente nei predicati ricorsivi: un caso base per [] (o per l’elemento in testa) e un passo ricorsivo sulla coda.',
          },
          {
            type: 'code',
            code: `% Verifica se il termine è una lista
is_list([]).
is_list([_|L]) :- is_list(L).

% Appartenenza: X è un elemento di L
member(X, [X|_]).
member(X, [_|Coda]) :- member(X, Coda).`,
          },
          {
            type: 'paragraph',
            text: 'Il predicato member(X, L) è bidirezionale: con X istanziato verifica l’appartenenza (?- member(2, [1,2,3]).), mentre con X variabile genera tutti gli elementi della lista uno alla volta tramite backtracking (?- member(X, [a,b,c]).).',
          },
        ],
      },
      {
        id: 't-3-3-4',
        title: 'Lunghezza (length/2) e concatenazione (append/3)',
        blocks: [
          {
            type: 'code',
            code: `% Lunghezza di una lista (ricorsione "in salita")
length([], 0).
length([_|Coda], N) :- length(Coda, M), N is M + 1.

% Concatenazione: L3 è la concatenazione di L1 e L2
append([], L, L).
append([X|L1], L2, [X|L3]) :- append(L1, L2, L3).`,
          },
          {
            type: 'callout',
            variant: 'tip',
            title: 'Ricorsione "in salita" in length/2',
            text: 'In length([a,b,c], N), Prolog riduce prima la lista fino al caso base length([], 0), poi in fase di ritorno esegue gli incrementi 0+1=1, 1+1=2, 2+1=3.',
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex-3-3-1',
        title: 'Pattern matching su liste annidate (e_una_lista/1)',
        description:
          'Estrazione del primo elemento della quarta componente (che è una sottolista) tramite variabili anonime.',
        program: `e_una_lista([questo, e, un, paragrafo, sulle, liste]).
e_una_lista([la, vispa, teresa, [avea, tra, l, erbetta]]).`,
        query: 'e_una_lista([_, _, _, [X|_]]).',
        explanation:
          'La prima clausola non unifica perché il quarto elemento (paragrafo) non è una lista. La seconda unifica con il quarto elemento [avea, tra, l, erbetta], legando X = avea.',
      },
      {
        id: 'ex-3-3-2',
        title: 'Generare elementi con member/2 e misurare con length/2',
        description:
          'Uso di member/2 per generare tutti gli elementi di una lista e di length/2 per calcolarne la lunghezza.',
        program: `member(X, [X|_]).
member(X, [_|Coda]) :- member(X, Coda).

length([], 0).
length([_|Coda], N) :- length(Coda, M), N is M + 1.`,
        query: 'member(X, [a, b, c]).',
        explanation:
          'La prima clausola restituisce X = a; tramite backtracking sulla seconda clausola, Prolog accede alla coda [b, c] e poi [c], producendo X = b e X = c.',
      },
    ],
    interactions: [
      {
        id: 'int-3-3-1',
        topicTag: 'Liste e [H|T]',
        prompt: 'Che cosa restituisce ?- [[a, b, c]] = [X|Y].?',
        options: [
          'X = [a, b, c], Y = []',
          'X = a, Y = [b, c]',
          'false',
        ],
        correctIndex: 0,
        explanation:
          '[[a, b, c]] è una lista con un solo elemento (la lista [a, b, c]): quindi la testa è [a, b, c] e la coda è la lista vuota [].',
      },
      {
        id: 'int-3-3-2',
        topicTag: 'Liste e [H|T]',
        prompt: 'Qual è la differenza tra [X, Y | Z] e [X, Y, Z]?',
        options: [
          '[X, Y | Z] unifica con liste di almeno 2 elementi (Z è la coda, una lista), mentre [X, Y, Z] unifica solo con liste di esattamente 3 elementi.',
          'Sono esattamente equivalenti.',
          '[X, Y | Z] richiede almeno 3 elementi.',
        ],
        correctIndex: 0,
        explanation:
          'Dopo la barra | c’è sempre la coda (che può essere anche []): quindi [X, Y | Z] unifica per esempio con [rossi, verdi] dando Z = [].',
      },
      {
        id: 'int-3-3-3',
        topicTag: 'Predicati su liste',
        prompt: 'Che cosa succede eseguendo ?- [Testa|Coda] = [].?',
        options: [
          'false, perché la lista vuota non ha né testa né coda.',
          'Testa = [], Coda = [].',
          'Errore di sintassi.',
        ],
        correctIndex: 0,
        explanation:
          'Il costruttore [H|T] rappresenta esclusivamente liste non vuote; non può unificare con [].',
      },
    ],
    lab: {
      title: 'Laboratorio 3.3 — Sperimenta con is_list, member, length e append',
      instructions:
        'Prova a interrogare i quattro predicati fondamentali sulle liste, sia per verificare proprietà sia per generare valori.',
      starterCode: `is_list([]).
is_list([_|L]) :- is_list(L).

member(X, [X|_]).
member(X, [_|Coda]) :- member(X, Coda).

length([], 0).
length([_|Coda], N) :- length(Coda, M), N is M + 1.

append([], L, L).
append([X|L1], L2, [X|L3]) :- append(L1, L2, L3).`,
      suggestedQueries: [
        { label: 'Genera elementi con member', query: 'member(X, [a, b, c]).' },
        { label: 'Lunghezza di [a, b, c]', query: 'length([a, b, c], N).' },
        { label: 'Concatena [1, 2] e [3, 4, 5]', query: 'append([1, 2], [3, 4, 5], L).' },
        { label: 'Verifica is_list([1, [2, 3]])', query: 'is_list([1, [2, 3]]).' },
      ],
      hints: [
        'Prova ?- append(X, [3, 4], [1, 2, 3, 4]). per anticipare l’uso reversibile di append!',
      ],
    },
    verification: [
      {
        id: 'ver-3-3-q1',
        kind: 'quiz',
        topicTag: 'Liste e [H|T]',
        prompt: 'Quali valori assumono X, Y, Z in ?- [X, Y | Z] = [rossi, verdi].?',
        options: [
          'X = rossi, Y = verdi, Z = []',
          'false, perché mancano elementi per Z',
          'X = rossi, Y = [verdi], Z = []',
        ],
        correctIndex: 0,
        explanation:
          'I primi due elementi si legano a X e Y, e la lista rimanente (vuota) si lega alla coda Z = [].',
      },
      {
        id: 'ver-3-3-ex1',
        kind: 'prolog-code',
        topicTag: 'Predicati su liste',
        title: 'Implementa member(X, L)',
        prompt:
          'Definisci il predicato ricorsivo member(X, L) che è vero se X appartiene alla lista L (e genera tutti gli elementi di L se X è una variabile).',
        starterCode: `% Definisci member(X, L)\n`,
        solutionCode: `member(X, [X|_]).\nmember(X, [_|Coda]) :- member(X, Coda).`,
        hints: [
          'Caso base: X è la testa della lista: member(X, [X|_]).',
          'Passo ricorsivo: cerca X nella coda.',
        ],
        tests: [
          {
            id: 't1',
            description: 'member(2, [1, 2, 3]) è vero',
            query: 'member(2, [1, 2, 3]).',
            expect: 'true',
          },
          {
            id: 't2',
            description: 'member(9, [1, 2, 3]) è falso',
            query: 'member(9, [1, 2, 3]).',
            expect: 'false',
          },
          {
            id: 't3',
            description: 'member(X, [a, b, c]) genera a, b, c nell’ordine',
            query: 'member(X, [a, b, c]).',
            expect: 'bindings',
            expectedVariable: 'X',
            expectedValues: ['a', 'b', 'c'],
            exactOrder: true,
          },
        ],
      },
      {
        id: 'ver-3-3-ex2',
        kind: 'prolog-code',
        topicTag: 'Predicati su liste',
        title: 'Implementa length(L, N)',
        prompt:
          'Definisci il predicato ricorsivo length(L, N) che lega N al numero di elementi della lista L.',
        starterCode: `% Definisci length(L, N)\n`,
        solutionCode: `length([], 0).\nlength([_|Coda], N) :- length(Coda, M), N is M + 1.`,
        hints: [
          'La lista vuota ha lunghezza 0: length([], 0).',
          'Per [_|Coda], calcola prima length(Coda, M) e poi N is M + 1.',
        ],
        tests: [
          {
            id: 't1',
            description: 'length([], N) restituisce 0',
            query: 'length([], N).',
            expect: 'bindings',
            expectedVariable: 'N',
            expectedValues: ['0'],
          },
          {
            id: 't2',
            description: 'length([a, b, c, d], N) restituisce 4',
            query: 'length([a, b, c, d], N).',
            expect: 'bindings',
            expectedVariable: 'N',
            expectedValues: ['4'],
          },
          {
            id: 't3',
            description: 'length([[1, 2], 3], N) conta gli elementi di primo livello (2)',
            query: 'length([[1, 2], 3], N).',
            expect: 'bindings',
            expectedVariable: 'N',
            expectedValues: ['2'],
          },
        ],
      },
    ],
  },
];
