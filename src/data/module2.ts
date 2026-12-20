import type { LessonDef, ModuleDef } from '../types';

export const MODULE_2: ModuleDef = {
  id: 'mod-2',
  number: 2,
  title: 'Regole, Ricorsione e Motore di Inferenza',
  description:
    'Congiunzione e disgiunzione, quantificazione delle variabili, grafi, regole ricorsive, procedure, unificazione e backtracking.',
  sourceFile: 'Prolog · Lezione 2 — Regole, ricorsione e motore di inferenza.html',
  objectives: [
    'Scrivere regole con congiunzione (,) e disgiunzione (;) e interpretare la quantificazione delle variabili.',
    'Modellare relazioni come grafi orientati e definire predicati composti come nonno/2.',
    'Definire predicati ricorsivi (antenato/2) comprendendo lo scope locale delle variabili e il concetto di procedura.',
    'Prevedere e tracciare il comportamento del motore di inferenza (unificazione, strategia DFS e backtracking).',
  ],
  lessonIds: ['lesson-2-1', 'lesson-2-2', 'lesson-2-3'],
};

export const MODULE_2_LESSONS: LessonDef[] = [
  {
    id: 'lesson-2-1',
    moduleId: 'mod-2',
    number: '2.1',
    title: 'Congiunzione, disgiunzione, quantificazione e grafi',
    subtitle: 'Regole composte con , e ;, significato logico delle variabili e modellazione a grafi.',
    sourceRef: 'Lezione 2 · Sezioni 1–6',
    prerequisites: ['lesson-1-3'],
    theory: [
      {
        id: 't-2-1-1',
        title: 'Congiunzione (,) e disgiunzione (;)',
        blocks: [
          {
            type: 'paragraph',
            text: 'In una regola, la parte a sinistra di :- è la testa, mentre la parte a destra è il corpo. Nel corpo la virgola (,) rappresenta la congiunzione (∧), mentre il punto e virgola (;) rappresenta la disgiunzione (∨).',
          },
          {
            type: 'table',
            headers: ['Costrutto', 'Prolog', 'Logica'],
            rows: [
              ['Implicazione', 'A :- B', 'B → A'],
              ['Congiunzione', 'A , B', 'A ∧ B'],
              ['Disgiunzione', 'A ; B', 'A ∨ B'],
            ],
          },
          {
            type: 'code',
            code: `conosce(dario, enrico).
conosce(X, Y) :- amico(X, Y) ; amico(Y, X).
conosce(X, Y) :- amico(X, Qualcuno), amico(Qualcuno, Y).`,
          },
        ],
      },
      {
        id: 't-2-1-2',
        title: 'Cosa significano le variabili (quantificazione)',
        blocks: [
          {
            type: 'table',
            headers: ['Dove', 'Esempio', 'Significato logico'],
            rows: [
              [
                'In un fatto',
                'amico(antonio, X).',
                'Universale: antonio è amico di tutti (∀X amico(antonio, X)).',
              ],
              [
                'In una regola',
                'conosce(X,Y) :- amico(X,Qualcuno), amico(Qualcuno,Y).',
                '∀X ∀Y: X conosce Y se ∃Qualcuno tale che amico(X,Qualcuno) ∧ amico(Qualcuno,Y).',
              ],
              [
                'In una query',
                '?- conosce(bianca, X).',
                'Esistenziale: ∃X tale che conosce(bianca, X) è derivabile dal programma?',
              ],
            ],
          },
          {
            type: 'callout',
            variant: 'info',
            title: 'Classificazione delle clausole',
            text: 'I fatti hanno solo la testa (sempre veri); le domande hanno solo il corpo (cosa è vero?); le regole hanno sia testa sia corpo (vere sotto condizione). Le variabili sono quantificate universalmente, tranne quelle che compaiono solo nel corpo delle regole (esistenziali).',
          },
        ],
      },
      {
        id: 't-2-1-3',
        title: 'Relazioni come grafi e regola nonno/2',
        blocks: [
          {
            type: 'list',
            items: [
              'Nodi = oggetti (argomenti delle relazioni).',
              'Archi orientati = relazioni binarie, dal primo al secondo argomento.',
              "Relazioni unarie = si marca l'oggetto con il nome della relazione (es. maschio(X)).",
            ],
          },
          {
            type: 'code',
            code: `nonno(X, Y) :- genitore(X, Z), genitore(Z, Y), maschio(X).`,
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex-2-1-1',
        title: 'La rete di amicizie: amico/2 e conosce/2',
        description: 'Esempio completo dalla Lezione 2, incluso il fatto universale amico(antonio, Chiunque).',
        program: `amico(antonio, bianca).
amico(antonio, enrico).
amico(bianca, dario).
amico(dario, carla).
amico(enrico, bianca).
amico(antonio, Chiunque).

conosce(dario, enrico).
conosce(X, Y) :- amico(X, Y).
conosce(X, Y) :- amico(X, Qualcuno), amico(Qualcuno, Y).`,
        query: 'conosce(bianca, X).',
        explanation:
          'bianca conosce dario (perché è suo amico diretto, prima regola) e carla (tramite dario, seconda regola).',
      },
    ],
    interactions: [
      {
        id: 'int-2-1-1',
        topicTag: 'Quantificazione variabili',
        prompt: 'Che cosa significa il fatto amico(antonio, Chiunque). nella base di conoscenza?',
        options: [
          'antonio è amico di tutti (quantificazione universale: per ogni Chiunque).',
          'antonio è amico solo di una persona chiamata Chiunque.',
          'È un errore perché i fatti non possono contenere variabili.',
        ],
        correctIndex: 0,
        explanation:
          'Chiunque inizia con la maiuscola, quindi è una variabile: in un fatto è quantificata universalmente (es. amico(antonio, 100) restituisce true).',
      },
      {
        id: 'int-2-1-2',
        topicTag: 'Congiunzione e disgiunzione',
        prompt: 'Se definiamo conosce(X, Y) :- amico(X, Y) ; amico(Y, X). e abbiamo amico(enrico, bianca)., cosa risponde ?- conosce(bianca, enrico). ?',
        options: [
          'true, perché il punto e virgola (;) indica la disgiunzione e amico(enrico, bianca) è vero.',
          'false, perché bianca non è amica di enrico.',
          'Errore di sintassi.',
        ],
        correctIndex: 0,
        explanation:
          'Con la disgiunzione A ; B basta che uno dei due rami sia soddisfatto: enrico è amico di bianca, quindi bianca conosce enrico.',
      },
    ],
    lab: {
      title: 'Laboratorio 2.1 — Amicizie, disgiunzione e nonno/2',
      instructions:
        'Sperimenta con amico/2 e conosce/2. Prova ad aggiungere il ramo disgiuntivo ; amico(Y, X) e verifica come cambiano le risposte di conosce(bianca, X).',
      starterCode: `amico(antonio, bianca).
amico(bianca, dario).
amico(dario, carla).
amico(enrico, bianca).
amico(antonio, Chiunque).

conosce(dario, enrico).
conosce(X, Y) :- amico(X, Y).
conosce(X, Y) :- amico(X, Qualcuno), amico(Qualcuno, Y).`,
      suggestedQueries: [
        { label: 'Chi conosce bianca?', query: 'conosce(bianca, X).' },
        { label: 'antonio è amico di 100?', query: 'amico(antonio, 100).' },
        { label: 'bianca conosce carla?', query: 'conosce(bianca, carla).' },
      ],
      hints: [
        'Qualcuno compare solo nel corpo della regola: è quantificata esistenzialmente.',
        'Ricorda che amico(antonio, Chiunque) unifica con qualsiasi termine.',
      ],
    },
    verification: [
      {
        id: 'ver-2-1-q1',
        kind: 'quiz',
        topicTag: 'Quantificazione variabili',
        prompt: 'Nella regola conosce(X, Y) :- amico(X, Qualcuno), amico(Qualcuno, Y)., qual è la quantificazione della variabile Qualcuno?',
        options: [
          'Esistenziale (compare solo nel corpo della regola).',
          'Universale (come tutte le variabili nei fatti).',
          'Anonima (cambia valore a ogni occorrenza).',
        ],
        correctIndex: 0,
        explanation:
          'Le variabili che compaiono nella testa sono universali; quelle che compaiono solo nel corpo sono quantificate esistenzialmente («esiste Qualcuno tale che...»).',
      },
      {
        id: 'ver-2-1-ex1',
        kind: 'prolog-code',
        topicTag: 'Regole composte',
        title: 'Definisci nonno(X, Y) con vincolo di genere',
        prompt:
          'Scrivi la regola nonno(X, Y) usando genitore/2 e maschio/1: «X è nonno di Y se X è genitore di Z, Z è genitore di Y e X è maschio».',
        starterCode: `% Scrivi qui la regola nonno(X, Y)\n`,
        solutionCode: `nonno(X, Y) :- genitore(X, Z), genitore(Z, Y), maschio(X).`,
        hints: [
          'Usa una variabile intermedia Z per collegare i due genitore/2.',
          'Aggiungi maschio(X) in congiunzione con la virgola.',
        ],
        tests: [
          {
            id: 't1',
            description: 'tommaso (maschio) è nonno di bianca',
            setupCode:
              'maschio(tommaso). genitore(tommaso, francesca). genitore(francesca, linda). genitore(tommaso, vittorio). genitore(vittorio, bianca).',
            query: 'nonno(tommaso, bianca).',
            expect: 'true',
          },
          {
            id: 't2',
            description: 'lucia (non maschio) NON è nonno',
            setupCode:
              'maschio(tommaso). genitore(lucia, alfonso). genitore(alfonso, marcella).',
            query: 'nonno(lucia, marcella).',
            expect: 'false',
          },
          {
            id: 't3',
            description: 'Trova i nipoti di tommaso',
            setupCode:
              'maschio(tommaso). genitore(tommaso, francesca). genitore(francesca, linda). genitore(tommaso, vittorio). genitore(vittorio, bianca).',
            query: 'nonno(tommaso, Chi).',
            expect: 'bindings',
            expectedVariable: 'Chi',
            expectedValues: ['linda', 'bianca'],
          },
        ],
      },
    ],
  },
  {
    id: 'lesson-2-2',
    moduleId: 'mod-2',
    number: '2.2',
    title: 'Ricorsione, ambito delle variabili e procedure',
    subtitle: 'Definire una relazione in termini di se stessa, scope locale delle variabili e clausole con la stessa testa.',
    sourceRef: 'Lezione 2 · Sezioni 7–9',
    prerequisites: ['lesson-2-1'],
    theory: [
      {
        id: 't-2-2-1',
        title: 'Definire una relazione in termini di se stessa: la ricorsione',
        blocks: [
          {
            type: 'paragraph',
            text: 'Senza ricorsione dovremmo scrivere infinite regole per coprire 1, 2, 3... generazioni. Con la ricorsione definiamo antenato/2 con due clausole: un caso base e un passo ricorsivo.',
          },
          {
            type: 'code',
            code: `antenato(X, Y) :- genitore(X, Y).
antenato(X, Y) :- genitore(X, Z), antenato(Z, Y).`,
          },
          {
            type: 'paragraph',
            text: '«X è antenato di Y se X è genitore di Y oppure di un antenato Z di Y.» La ricorsione produce programmi più brevi e più generali, ed è uno dei principi fondamentali del Prolog.',
          },
        ],
      },
      {
        id: 't-2-2-2',
        title: "Il campo d'azione di una variabile è la sua clausola",
        blocks: [
          {
            type: 'paragraph',
            text: 'La stessa variabile usata in clausole diverse non implica alcun legame: il suo campo d’azione (scope) è locale alla singola clausola. Allo stesso modo, si possono usare nomi diversi in clausole diverse purché le posizioni degli argomenti siano coerenti.',
          },
          {
            type: 'code',
            code: `antenato(A, B) :- genitore(A, B).
antenato(X, Y) :- genitore(X, Z), antenato(Z, Y).`,
          },
          {
            type: 'callout',
            variant: 'warning',
            title: 'Attenzione alla riflessività in fratello/2',
            text: 'Scrivendo fratello(Y, X) :- genitore(Z, Y), genitore(Z, X). chiunque risulta fratello di se stesso! Occorre precisare che i due figli sono diversi: fratelli(Y, Z) :- genitore(X, Y), genitore(X, Z), diversi(Y, Z). (in Prolog standard anche Y \\= Z).',
          },
        ],
      },
      {
        id: 't-2-2-3',
        title: 'Clausole con la stessa testa: una procedura',
        blocks: [
          {
            type: 'paragraph',
            text: 'Un fatto è equivalente a una regola il cui corpo è true (es. amico(antonio, bianca) :- true.). Tutte le clausole con lo stesso predicato di testa e la stessa arità formano una procedura: rappresentano modi alternativi di risolvere lo stesso problema e generano i punti di scelta del backtracking.',
          },
          {
            type: 'code',
            code: `colore(tavolo, bianco).
colore(penna, rosso).
colore(X, Y) :- vicino(X, Z), colore(Z, Y).`,
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex-2-2-1',
        title: 'Ricorsione su antenato/2',
        description: 'Verifica di antenato a distanza di 3 generazioni: pietro → francesco → alfonso → carlo → stefano.',
        program: `genitore(carlo, stefano).
genitore(alfonso, carlo).
genitore(francesco, alfonso).
genitore(pietro, francesco).

antenato(X, Y) :- genitore(X, Y).
antenato(X, Y) :- genitore(X, Z), antenato(Z, Y).`,
        query: 'antenato(pietro, stefano).',
        explanation:
          'pietro non è genitore diretto di stefano, quindi la prima clausola fallisce; la seconda clausola trova Z = francesco e richiama ricorsivamente antenato(francesco, stefano) fino a raggiungere stefano.',
      },
    ],
    interactions: [
      {
        id: 'int-2-2-1',
        topicTag: 'Scope delle variabili',
        prompt: 'Se in due clausole diverse della stessa procedura compare la variabile X, le due X devono assumere lo stesso valore?',
        options: [
          'No: il campo d’azione di una variabile è locale alla singola clausola.',
          'Sì: una variabile con lo stesso nome è globale a tutto il programma.',
          'Solo se le due clausole sono consecutive.',
        ],
        correctIndex: 0,
        explanation:
          'Ogni clausola ha il proprio ambiente di variabili indipendente: X nella prima clausola non ha alcun legame con X nella seconda.',
      },
      {
        id: 'int-2-2-2',
        topicTag: 'Ricorsione',
        prompt: 'Perché nella definizione di fratelli(Y, Z) :- genitore(X, Y), genitore(X, Z). senza diversi(Y, Z) si ottiene un risultato errato?',
        options: [
          'Perché Y e Z possono unificarsi con la stessa persona, rendendo ognuno fratello di se stesso.',
          'Perché genitore/2 non può comparire due volte nella stessa regola.',
          'Perché la regola diventa ricorsiva infinita.',
        ],
        correctIndex: 0,
        explanation:
          'Se genitore(carlo, stefano) è vero, sia Y sia Z possono unificarsi con stefano a meno di escluderlo esplicitamente con diversi(Y, Z) o Y \\= Z.',
      },
    ],
    lab: {
      title: 'Laboratorio 2.2 — Ricorsione antenato/2 e fratelli/2',
      instructions:
        'Testa antenato/2 su più generazioni e prova a osservare cosa succede con fratello/2 senza e con il controllo di diversità.',
      starterCode: `genitore(pietro, francesco).
genitore(francesco, alfonso).
genitore(alfonso, carlo).
genitore(carlo, stefano).
genitore(anna, stefano).
genitore(alfonso, marcella).

antenato(X, Y) :- genitore(X, Y).
antenato(X, Y) :- genitore(X, Z), antenato(Z, Y).

fratelli(Y, Z) :- genitore(X, Y), genitore(X, Z), Y \\= Z.`,
      suggestedQueries: [
        { label: 'pietro è antenato di stefano?', query: 'antenato(pietro, stefano).' },
        { label: 'Tutti i discendenti di alfonso', query: 'antenato(alfonso, D).' },
        { label: 'Fratelli di carlo', query: 'fratelli(carlo, F).' },
      ],
      hints: [
        'In una procedura ricorsiva è fondamentale avere sempre almeno una clausola non ricorsiva (caso base).',
      ],
    },
    verification: [
      {
        id: 'ver-2-2-q1',
        kind: 'quiz',
        topicTag: 'Procedure Prolog',
        prompt: 'In Prolog, che cos’è una «procedura»?',
        options: [
          'L’insieme delle clausole (fatti e regole) che hanno la stessa testa (stesso predicato e stesso numero di argomenti).',
          'Una sequenza imperativa di comandi separati da punto e virgola.',
          'Un singolo fatto senza argomenti.',
        ],
        correctIndex: 0,
        explanation:
          'Le clausole con la stessa testa formano una procedura: rappresentano modi alternativi di risolvere lo stesso goal.',
      },
      {
        id: 'ver-2-2-ex1',
        kind: 'prolog-code',
        topicTag: 'Ricorsione',
        title: 'Implementa il predicato ricorsivo antenato/2',
        prompt:
          'Definisci la procedura ricorsiva antenato(X, Y) in termini di genitore/2 (senza aggiungere fatti antenato/2 a mano). I test forniranno una genealogia genitore/2 a più livelli.',
        starterCode: `% Definisci caso base e passo ricorsivo per antenato(X, Y)\n`,
        solutionCode: `antenato(X, Y) :- genitore(X, Y).\nantenato(X, Y) :- genitore(X, Z), antenato(Z, Y).`,
        hints: [
          'Caso base: X è antenato di Y se X è genitore di Y.',
          'Passo ricorsivo: X è antenato di Y se X è genitore di Z e Z è antenato di Y.',
        ],
        tests: [
          {
            id: 't1',
            description: 'Antenato diretto (1 generazione)',
            setupCode:
              'genitore(pietro, francesco). genitore(francesco, alfonso). genitore(alfonso, carlo). genitore(carlo, stefano).',
            query: 'antenato(pietro, francesco).',
            expect: 'true',
          },
          {
            id: 't2',
            description: 'Antenato a 4 generazioni di distanza',
            setupCode:
              'genitore(pietro, francesco). genitore(francesco, alfonso). genitore(alfonso, carlo). genitore(carlo, stefano).',
            query: 'antenato(pietro, stefano).',
            expect: 'true',
          },
          {
            id: 't3',
            description: 'La relazione non è simmetrica: stefano NON è antenato di pietro',
            setupCode:
              'genitore(pietro, francesco). genitore(francesco, alfonso). genitore(alfonso, carlo). genitore(carlo, stefano).',
            query: 'antenato(stefano, pietro).',
            expect: 'false',
          },
          {
            id: 't4',
            description: 'Tutti i discendenti di francesco',
            setupCode:
              'genitore(pietro, francesco). genitore(francesco, alfonso). genitore(alfonso, carlo). genitore(carlo, stefano).',
            query: 'antenato(francesco, D).',
            expect: 'bindings',
            expectedVariable: 'D',
            expectedValues: ['alfonso', 'carlo', 'stefano'],
          },
        ],
      },
    ],
  },
  {
    id: 'lesson-2-3',
    moduleId: 'mod-2',
    number: '2.3',
    title: 'Motore di inferenza: unificazione e backtracking',
    subtitle: 'Come Prolog risponde alle domande: strategia DFS, punti di scelta e albero di ricerca.',
    sourceRef: 'Lezione 2 · Sezioni 10–16',
    prerequisites: ['lesson-2-2'],
    theory: [
      {
        id: 't-2-3-1',
        title: 'La strategia in tre righe',
        blocks: [
          {
            type: 'paragraph',
            text: 'Il motore di inferenza estrae le conseguenze implicite del programma basandosi su unificazione e backtracking:',
          },
          {
            type: 'list',
            items: [
              'Goal: da sinistra a destra (se una congiunzione ha più goal, soddisfa prima il più a sinistra).',
              "Clausole: dall'alto in basso (se più clausole definiscono la stessa relazione, prova per prima quella che compare prima nel programma).",
              "Al fallimento: torna all'ultimo punto di scelta (backtracking), cioè il bivio più recente con alternative non ancora esplorate.",
            ],
          },
        ],
      },
      {
        id: 't-2-3-2',
        title: "Leggere l'albero di ricerca",
        blocks: [
          {
            type: 'list',
            items: [
              'Radice: la domanda iniziale; ogni nodo rappresenta il risolvente (la lista di goal ancora da dimostrare).',
              "Ogni arco è un passo di risoluzione: indica la clausola usata e i legami prodotti dall'unificazione.",
              "I figli di un nodo sono ordinati come le clausole nel programma: Prolog esplora l'albero in profondità (DFS), da sinistra a destra.",
              'Punto di scelta: nodo in cui restano clausole alternative; risolvente vuoto: trovata una soluzione; fallimento: nessuna clausola unifica.',
            ],
          },
        ],
      },
      {
        id: 't-2-3-3',
        title: 'Backtracking su una congiunzione: il caso likes/2',
        blocks: [
          {
            type: 'code',
            code: `likes(mary, food).   % clausola 1
likes(mary, wine).   % clausola 2
likes(john, beer).   % clausola 3
likes(john, wine).   % clausola 4
likes(john, mary).   % clausola 5

?- likes(mary, X), likes(john, X).`,
          },
          {
            type: 'paragraph',
            text: 'Prolog soddisfa il primo goal likes(mary, X) con la clausola 1 legando X = food, poi tenta likes(john, food) che fallisce (nessuna clausola per john e food). Torna allora indietro (backtracking) al punto di scelta di likes(mary, X), prova la clausola 2 legando X = wine, e verifica likes(john, wine) che ha successo con la clausola 4!',
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex-2-3-1',
        title: 'Albero di ricerca per nonno(tommaso, Chi)',
        description: "Ordine di esplorazione delle soluzioni guidato dall'ordine delle clausole nel programma.",
        program: `genitore(tommaso, francesca).
genitore(tommaso, vittorio).
genitore(francesca, linda).
genitore(francesca, leonardo).
genitore(vittorio, bianca).
genitore(vittorio, andrea).

nonno(X, Y) :- genitore(X, Z), genitore(Z, Y).`,
        query: 'nonno(tommaso, Chi).',
        explanation:
          'Prolog esplora prima il ramo Z = francesca trovando Chi = linda e (per backtracking) Chi = leonardo; esauriti i figli di francesca torna al primo punto di scelta su Z = vittorio e trova bianca e andrea.',
      },
      {
        id: 'ex-2-3-2',
        title: 'Backtracking su congiunzione: likes(mary, X), likes(john, X)',
        description: 'Come un fallimento sul secondo goal forza il backtracking sul primo.',
        program: `likes(mary, food).
likes(mary, wine).
likes(john, beer).
likes(john, wine).
likes(john, mary).`,
        query: 'likes(mary, X), likes(john, X).',
        explanation:
          'Il primo tentativo X = food fallisce sul secondo goal; il backtracking prova X = wine, che soddisfa entrambi i goal.',
      },
    ],
    interactions: [
      {
        id: 'int-2-3-1',
        topicTag: 'Backtracking',
        prompt: 'In ?- likes(mary, X), likes(john, X)., quale valore viene provato per primo per X e perché viene scartato?',
        options: [
          'food (clausola 1), scartato perché likes(john, food) fallisce.',
          'wine (clausola 2), scartato perché likes(john, wine) fallisce.',
          'beer (clausola 3), scartato perché likes(mary, beer) fallisce.',
        ],
        correctIndex: 0,
        explanation:
          'Prolog procede da sinistra a destra sui goal e dall’alto in basso sulle clausole: prova prima likes(mary, food), poi fallisce su likes(john, food) e fa backtracking.',
      },
      {
        id: 'int-2-3-2',
        topicTag: 'Albero di ricerca',
        prompt: 'In quale ordine Prolog esplora l’albero di ricerca delle soluzioni?',
        options: [
          'In profondità (depth-first), da sinistra a destra.',
          'In ampiezza (breadth-first), livello per livello.',
          'In ordine alfabetico rispetto ai nomi delle costanti.',
        ],
        correctIndex: 0,
        explanation:
          'La strategia di ricerca standard del Prolog è depth-first (in profondità) seguendo l’ordine delle clausole dall’alto in basso.',
      },
    ],
    lab: {
      title: 'Laboratorio 2.3 — Osserva ordine delle clausole e backtracking',
      instructions:
        'Prova a cambiare l’ordine delle clausole genitore/2 nel programma nonno3 e osserva come cambia l’ordine in cui Prolog restituisce i valori di Chi.',
      starterCode: `genitore(tommaso, francesca).
genitore(tommaso, vittorio).
genitore(francesca, linda).
genitore(francesca, leonardo).
genitore(vittorio, bianca).
genitore(vittorio, andrea).

nonno(X, Y) :- genitore(X, Z), genitore(Z, Y).`,
      suggestedQueries: [
        { label: 'Tutte le soluzioni di nonno(tommaso, Chi)', query: 'nonno(tommaso, Chi).' },
        { label: 'nonno(tommaso, bianca)', query: 'nonno(tommaso, bianca).' },
      ],
      hints: [
        'Spostando genitore(tommaso, vittorio) prima di genitore(tommaso, francesca), bianca e andrea compariranno prima di linda e leonardo.',
      ],
    },
    verification: [
      {
        id: 'ver-2-3-q1',
        kind: 'quiz',
        topicTag: 'Backtracking',
        prompt: 'Quando avviene il backtracking nel motore di inferenza Prolog?',
        options: [
          'Quando un goal fallisce (nessuna clausola unifica) oppure quando si richiede una soluzione alternativa (;).',
          'Solo quando il programma contiene un errore di sintassi.',
          'Prima di iniziare a valutare il primo goal della query.',
        ],
        correctIndex: 0,
        explanation:
          'Il backtracking si attiva in due casi: al fallimento di un goal (ritorno all’ultimo punto di scelta) oppure quando l’utente chiede altre soluzioni.',
      },
      {
        id: 'ver-2-3-ex1',
        kind: 'prolog-code',
        topicTag: 'Albero di ricerca',
        title: "Controlla l'ordine delle soluzioni tramite l'ordine delle clausole",
        prompt:
          'Scrivi una base di conoscenza likes/2 per mary e john in modo che la query ?- likes(mary, X), likes(john, X). restituisca nell’ordine esatto prima X = wine e poi X = musica (entrambi devono piacere sia a mary sia a john, e mary può avere anche altri gusti non condivisi come food).',
        starterCode: `% Definisci likes(mary, ...) e likes(john, ...) nell'ordine opportuno\n`,
        solutionCode: `likes(mary, food).\nlikes(mary, wine).\nlikes(mary, musica).\nlikes(john, wine).\nlikes(john, musica).`,
        hints: [
          'Prolog sceglie le clausole dall’alto in basso.',
          'Metti likes(mary, wine) prima di likes(mary, musica).',
        ],
        tests: [
          {
            id: 't1',
            description: 'Ordine esatto delle soluzioni comuni: prima wine, poi musica',
            query: 'likes(mary, X), likes(john, X).',
            expect: 'bindings',
            expectedVariable: 'X',
            expectedValues: ['wine', 'musica'],
            exactOrder: true,
          },
          {
            id: 't2',
            description: 'john non condivide tutti i gusti: almeno wine è condiviso',
            query: 'likes(john, wine).',
            expect: 'true',
          },
        ],
      },
    ],
  },
];
