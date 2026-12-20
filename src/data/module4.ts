import type { LessonDef, ModuleDef } from '../types';

export const MODULE_4: ModuleDef = {
  id: 'mod-4',
  number: 4,
  title: 'Manipolazione di Liste e Cut',
  description:
    'Usi reversibili di append/3, inserimento e cancellazione (add/3, del/3, insert/3), semantica del cut (!), controllo del backtracking, schema if-then-else, intersection/3, del1/3 e del2/3.',
  sourceFile: 'Prolog 4 - Liste e cut.html',
  objectives: [
    'Usare append/3 in modo reversibile per concatenare, scomporre, dividere liste e ricavare l’ultimo elemento.',
    'Definire add/3, del/3 e sfruttare la reversibilità di del/3 per ottenere insert/3.',
    'Comprendere la semantica esatta del cut (!) e il suo effetto sui punti di scelta nell’albero di ricerca.',
    'Applicare il cut per fermare il backtracking su clausole mutuamente esclusive (fatt/2, schema if-then-else, intersection/3, del1/3 e del2/3).',
  ],
  lessonIds: ['lesson-4-1', 'lesson-4-2', 'lesson-4-3'],
};

export const MODULE_4_LESSONS: LessonDef[] = [
  {
    id: 'lesson-4-1',
    moduleId: 'mod-4',
    number: '4.1',
    title: 'Relazioni reversibili sulle liste: append, add, del e insert',
    subtitle:
      'Usare lo stesso predicato in più direzioni: scomporre liste con append/3, cancellare con del/3 e inserire con insert/3.',
    sourceRef: 'Lezione 4 · Sezioni 1–5',
    prerequisites: ['lesson-3-3'],
    theory: [
      {
        id: 't-4-1-1',
        title: 'append/3 come relazione reversibile',
        blocks: [
          {
            type: 'paragraph',
            text: 'In Prolog non esistono argomenti fissi di "ingresso" o "uscita": un predicato definisce una relazione che può essere interrogata con qualunque combinazione di argomenti noti e incogniti.',
          },
          {
            type: 'code',
            code: `append([], L, L).
append([X|L1], L2, [X|L3]) :- append(L1, L2, L3).`,
          },
          {
            type: 'table',
            headers: ['Uso', 'Query di esempio', 'Risultato'],
            rows: [
              ['Concatenare', '?- append([1,2], [3,4,5], L).', 'L = [1,2,3,4,5]'],
              ['Verifica', '?- append([1,3], [2,4], [1,2,3,4]).', 'false'],
              ['Scomporre (suffisso)', '?- append([1,2], L2, [1,2,4,5]).', 'L2 = [4,5]'],
              ['Scomporre (prefisso)', '?- append(X, [1,2,3], [a,b,1,2,3]).', 'X = [a,b]'],
              ['Dividere in due parti', '?- append(X, Y, [a,b,c]).', 'Tutte le 4 coppie: ([],[a,b,c]), ([a],[b,c]), ([a,b],[c]), ([a,b,c],[])'],
            ],
          },
          {
            type: 'callout',
            variant: 'tip',
            title: "Trovare l'ultimo elemento con append/3",
            text: 'Sfruttando la reversibilità di append/3, l’ultimo elemento X di una lista L si esprime in una sola riga: ultimo(L, X) :- append(_, [X], L).',
          },
        ],
      },
      {
        id: 't-4-1-2',
        title: 'Inserire in testa (add/3) e cancellare un’occorrenza (del/3)',
        blocks: [
          {
            type: 'code',
            code: `% Aggiunge X in testa a L
add(X, L, [X|L]).

% Elimina da L una qualsiasi occorrenza di X, con risultato L1
del(X, [X|L], L).
del(X, [T|C], [T|C1]) :- del(X, C, C1).`,
          },
          {
            type: 'list',
            items: [
              'Se X coincide con la testa di L, cancellarlo significa restituire la coda.',
              'Altrimenti (o su backtracking) lo si cancella ricorsivamente dalla coda, mantenendo la testa T.',
              'Con più occorrenze di X, del/3 genera via backtracking tutte le liste ottenute eliminando una occorrenza alla volta.',
            ],
          },
          {
            type: 'callout',
            variant: 'info',
            title: 'Nota su del(X, [], []) e SWI-Prolog',
            text: 'Aggiungere la clausola del(X, [], []). produrrebbe un’ulteriore risposta finale senza alcuna cancellazione (la lista intatta). Inoltre in SWI-Prolog esiste già un predicato di libreria delete/3 che elimina tutte le occorrenze: per questo si usa il nome del/3.',
          },
        ],
      },
      {
        id: 't-4-1-3',
        title: 'insert/3: usare del/3 "al contrario"',
        blocks: [
          {
            type: 'paragraph',
            text: 'Se interroghiamo del(z, L, [a,b,c]) lasciando variabile il secondo argomento e fissando il terzo, Prolog genera tutte le liste L da cui eliminando z si ottiene [a,b,c] — ovvero inserisce z in ogni posizione possibile!',
          },
          {
            type: 'code',
            code: `% Inserisce X in una qualsiasi posizione di L ottenendo L1
insert(X, L, L1) :- del(X, L1, L).`,
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex-4-1-1',
        title: 'Dividere una lista in due parti con append/3',
        description:
          'Interrogare append(X, Y, [a, b, c]) genera tutte le possibili scomposizioni di [a, b, c] in prefisso X e suffisso Y.',
        program: `append([], L, L).
append([X|L1], L2, [X|L3]) :- append(L1, L2, L3).

ultimo(L, X) :- append(_, [X], L).`,
        query: 'append(X, Y, [a, b, c]).',
        explanation:
          'La prima soluzione usa subito il caso base: X = [], Y = [a,b,c]. Su backtracking, il caso ricorsivo sposta un elemento alla volta da Y a X fino a X = [a,b,c], Y = [].',
      },
      {
        id: 'ex-4-1-2',
        title: 'Cancellare un’occorrenza (del/3) e inserire ovunque (insert/3)',
        description:
          'Come del/3 rimuove a turno ogni occorrenza di b, e come insert/3 riusa del/3 scambiando il secondo e il terzo argomento.',
        program: `del(X, [X|L], L).
del(X, [T|C], [T|C1]) :- del(X, C, C1).

insert(X, L, L1) :- del(X, L1, L).`,
        query: 'insert(z, [a, b, c], L).',
        explanation:
          'insert(z, [a,b,c], L) chiama del(z, L, [a,b,c]) generando le 4 liste: [z,a,b,c], [a,z,b,c], [a,b,z,c] e [a,b,c,z].',
      },
    ],
    interactions: [
      {
        id: 'int-4-1-1',
        topicTag: 'Reversibilità di append',
        prompt: 'Quante soluzioni restituisce la query ?- append(X, Y, [a, b, c]).?',
        options: [
          '4 soluzioni (da X=[] fino a X=[a,b,c]).',
          '3 soluzioni (una per ciascun elemento).',
          '1 sola soluzione.',
        ],
        correctIndex: 0,
        explanation:
          'Una lista di n elementi può essere divisa in prefisso e suffisso in n+1 modi diversi (per n=3: 0+3, 1+2, 2+1, 3+0).',
      },
      {
        id: 'int-4-1-2',
        topicTag: 'del e insert',
        prompt: 'Con del(X, [X|L], L). e del(X, [T|C], [T|C1]) :- del(X, C, C1)., cosa restituisce ?- del(b, [a, b, c, b], L).?',
        options: [
          'Due soluzioni: L = [a, c, b] e L = [a, b, c].',
          'Una sola soluzione: L = [a, c] (elimina tutte le occorrenze).',
          'Una sola soluzione: L = [a, c, b].',
        ],
        correctIndex: 0,
        explanation:
          'Senza cut, del/3 elimina una occorrenza alla volta: prima quella in seconda posizione ([a,c,b]), poi su backtracking quella in quarta posizione ([a,b,c]).',
      },
    ],
    lab: {
      title: 'Laboratorio 4.1 — Sperimenta con append, ultimo, del e insert',
      instructions:
        'Esegui le query suggerite e prova anche ad aggiungere del(X, [], []). per osservare la soluzione aggiuntiva senza cancellazioni.',
      starterCode: `append([], L, L).
append([X|L1], L2, [X|L3]) :- append(L1, L2, L3).

ultimo(L, X) :- append(_, [X], L).

add(X, L, [X|L]).

del(X, [X|L], L).
del(X, [T|C], [T|C1]) :- del(X, C, C1).

insert(X, L, L1) :- del(X, L1, L).`,
      suggestedQueries: [
        { label: 'Ultimo elemento di [a, b, c]', query: 'ultimo([a, b, c], X).' },
        { label: 'Trova prefisso con append', query: 'append(X, [1, 2, 3], [a, b, 1, 2, 3]).' },
        { label: 'del su occorrenze multiple', query: 'del(b, [a, b, c, b, d, b], L).' },
        { label: 'insert in tutte le posizioni', query: 'insert(z, [a, b, c], L).' },
      ],
      hints: [
        'Prova a interrogare ultimo([], X).: fallisce perché nessuna lista concatenata a [X] può dare [].',
      ],
    },
    verification: [
      {
        id: 'ver-4-1-q1',
        kind: 'quiz',
        topicTag: 'del e insert',
        prompt: 'Come si definisce insert(X, L, L1) ("inserisci X in una posizione qualsiasi di L ottenendo L1") riutilizzando del/3?',
        options: [
          'insert(X, L, L1) :- del(X, L1, L).',
          'insert(X, L, L1) :- del(X, L, L1).',
          'insert(X, L, L1) :- del(L, X, L1).',
        ],
        correctIndex: 0,
        explanation:
          'L1 è ottenuta inserendo X in L se e solo se L è ottenuta eliminando X da L1: cioè del(X, L1, L).',
      },
      {
        id: 'ver-4-1-ex1',
        kind: 'prolog-code',
        topicTag: 'Reversibilità di append',
        title: 'Definisci ultimo(L, X) usando append/3',
        prompt:
          'Definisci append/3 e usa la sua reversibilità per scrivere il predicato ultimo(L, X) vero quando X è l’ultimo elemento della lista non vuota L.',
        starterCode: `append([], L, L).
append([X|L1], L2, [X|L3]) :- append(L1, L2, L3).

% Scrivi qui ultimo(L, X):
`,
        solutionCode: `append([], L, L).
append([X|L1], L2, [X|L3]) :- append(L1, L2, L3).

ultimo(L, X) :- append(_, [X], L).`,
        hints: [
          'Una lista L termina con X se è la concatenazione di un qualunque prefisso _ con [X].',
        ],
        tests: [
          {
            id: 't1',
            description: 'ultimo([a, b, c], X) trova c',
            query: 'ultimo([a, b, c], X).',
            expect: 'bindings',
            expectedVariable: 'X',
            expectedValues: ['c'],
            exactCount: 1,
          },
          {
            id: 't2',
            description: 'ultimo([42], X) trova 42',
            query: 'ultimo([42], X).',
            expect: 'bindings',
            expectedVariable: 'X',
            expectedValues: ['42'],
            exactCount: 1,
          },
          {
            id: 't3',
            description: 'ultimo([], _) fallisce',
            query: 'ultimo([], _).',
            expect: 'false',
          },
        ],
      },
      {
        id: 'ver-4-1-ex2',
        kind: 'prolog-code',
        topicTag: 'del e insert',
        title: 'Definisci del(X, L, L1) e insert(X, L, L1)',
        prompt:
          'Implementa del(X, L, L1) (elimina una occorrenza di X da L) e insert(X, L, L1) (inserisce X in qualsiasi posizione di L usando del/3).',
        starterCode: `% Definisci del(X, L, L1) e insert(X, L, L1)\n`,
        solutionCode: `del(X, [X|L], L).
del(X, [T|C], [T|C1]) :- del(X, C, C1).

insert(X, L, L1) :- del(X, L1, L).`,
        hints: [
          'Caso base di del: del(X, [X|L], L).',
          'Caso ricorsivo di del: del(X, [T|C], [T|C1]) :- del(X, C, C1).',
          'insert(X, L, L1) :- del(X, L1, L).',
        ],
        tests: [
          {
            id: 't1',
            description: 'del(b, [a, b, c, b], L) genera entrambe le cancellazioni',
            query: 'del(b, [a, b, c, b], L).',
            expect: 'bindings',
            expectedVariable: 'L',
            expectedValues: ['[a,c,b]', '[a,b,c]'],
            exactCount: 2,
          },
          {
            id: 't2',
            description: 'insert(z, [a, b], L) genera tutte le 3 posizioni',
            query: 'insert(z, [a, b], L).',
            expect: 'bindings',
            expectedVariable: 'L',
            expectedValues: ['[z,a,b]', '[a,z,b]', '[a,b,z]'],
            exactOrder: true,
          },
        ],
      },
    ],
  },
  {
    id: 'lesson-4-2',
    moduleId: 'mod-4',
    number: '4.2',
    title: 'Il Cut (!): controllo del backtracking e semantica',
    subtitle:
      'Confermare la regola scelta (fatt/2), potare i punti di scelta nello stack di backtracking ed effetto sui goal precedenti.',
    sourceRef: 'Lezione 4 · Sezioni 6–9',
    prerequisites: ['lesson-4-1'],
    theory: [
      {
        id: 't-4-2-1',
        title: 'Uso 1 del cut: è stata trovata la regola giusta',
        blocks: [
          {
            type: 'paragraph',
            text: 'Il cut (!) comunica all’interprete Prolog che, se l’esecuzione ha raggiunto quel punto, la regola corrente è quella giusta e non deve più provare alternative per la chiamata corrente.',
          },
          {
            type: 'code',
            code: `fatt(0, 1) :- !.
fatt(N, X) :- M is N - 1, fatt(M, Y), X is Y * N.`,
          },
          {
            type: 'callout',
            variant: 'warning',
            title: 'Cosa succede in fatt/2 senza il cut (e senza N > 0)?',
            text: 'Senza il cut nella prima clausola, dopo aver trovato la risposta per fatt(2, X) (= 2), se si forza il backtracking Prolog riconsidera il sottogoal fatt(0, _) e tenta la seconda clausola: calcola M = -1, poi -2, -3, ... entrando in ricorsione infinita! Il cut in fatt(0, 1) :- !. elimina il punto di scelta sulla seconda clausola.',
          },
        ],
      },
      {
        id: 't-4-2-2',
        title: 'Semantica esatta del cut (!)',
        blocks: [
          {
            type: 'code',
            code: `p :- q1, q2, ..., qi, !, qi+1, qi+2, ..., qn.`,
          },
          {
            type: 'list',
            items: [
              'La valutazione di ! ha sempre successo (e in fase di backtracking ! viene semplicemente ignorato/superato fallendo la testa p).',
              'Tutte le scelte fatte per scegliere la clausola di p e per dimostrare i goal precedenti q1, ..., qi diventano definitive: i loro punti di scelta vengono rimossi dallo stack di backtracking.',
              'Le alternative relative ai goal successivi al cut (qi+1, ..., qn) NON vengono toccate: il backtracking all’interno di qi+1..qn continua a funzionare normalmente.',
            ],
          },
        ],
      },
      {
        id: 't-4-2-3',
        title: 'Attenzione: il cut taglia anche le scelte dei goal a sinistra!',
        blocks: [
          {
            type: 'paragraph',
            text: 'Un errore molto comune è dimenticare che ! non blocca solo le clausole successive di p, ma anche le soluzioni alternative dei goal prima del cut nella stessa clausola.',
          },
          {
            type: 'code',
            code: `% Senza cut: ?- p(X). -> X = 2
p(X) :- q(X), r(X).
q(1).
q(2).
r(2).

% Con cut: ?- p(X). -> false!
p(X) :- q(X), !, r(X).
q(1).
q(2).
r(2).`,
          },
          {
            type: 'paragraph',
            text: 'Nella versione con cut, q(X) trova subito X = 1; poi viene eseguito ! che elimina il punto di scelta q(2). Quando r(1) fallisce, Prolog non può più tornare indietro su q(X) per provare X = 2, quindi ?- p(X). restituisce false.',
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex-4-2-1',
        title: 'Fattoriale deterministico con cut',
        description:
          'Con fatt(0, 1) :- !., la query fatt(4, X) produce una sola risposta e termina in modo pulito anche cercando altre soluzioni.',
        program: `fatt(0, 1) :- !.
fatt(N, X) :- M is N - 1, fatt(M, Y), X is Y * N.`,
        query: 'fatt(4, X).',
        explanation:
          'Quando la ricorsione raggiunge fatt(0, 1), il cut rimuove il punto di scelta della seconda clausola: al termine del calcolo non ci sono rami infiniti su N < 0.',
      },
      {
        id: 'ex-4-2-2',
        title: 'Il cut taglia anche le scelte di q(X)',
        description:
          'Confronto diretto: in p(X) :- q(X), !, r(X)., il fallimento di r(1) non può più fare backtracking su q(2).',
        program: `p_senza_cut(X) :- q(X), r(X).
p_con_cut(X) :- q(X), !, r(X).

q(1).
q(2).
r(2).`,
        query: 'p_con_cut(X).',
        explanation:
          'p_con_cut(X) restituisce false perché ! fissa la scelta q(1) e scarta q(2) prima di verificare r(1). Prova p_senza_cut(X). nel laboratorio per vedere X = 2!',
      },
    ],
    interactions: [
      {
        id: 'int-4-2-1',
        topicTag: 'Semantica del cut',
        prompt: 'Data p(X) :- q(X), !, r(X). con fatti q(1)., q(2)., r(2)., qual è la risposta a ?- p(X).?',
        options: [
          'false, perché il cut congela X = 1 da q(1) e impedisce il backtracking su q(2) quando r(1) fallisce.',
          'X = 2.',
          'X = 1.',
        ],
        correctIndex: 0,
        explanation:
          'Il cut elimina i punti di scelta sia della clausola p/1 sia di tutti i goal alla sua sinistra (qui q(X)): persa l’alternativa q(2), il fallimento di r(1) fa fallire l’intera query.',
      },
      {
        id: 'int-4-2-2',
        topicTag: 'Semantica del cut',
        prompt: 'Nella clausola p :- q1, q2, !, q3, q4., quali punti di scelta NON vengono rimossi dal cut?',
        options: [
          'Quelli dei goal a destra del cut (q3 e q4).',
          'Quelli di q1 e q2.',
          'Le altre clausole di p.',
        ],
        correctIndex: 0,
        explanation:
          'Il cut rende definitive le scelte di p, q1 e q2, ma lascia completamente intatto il backtracking sui goal successivi q3 e q4.',
      },
    ],
    lab: {
      title: 'Laboratorio 4.2 — Sperimenta gli effetti del cut',
      instructions:
        'Confronta p_senza_cut(X) e p_con_cut(X), poi testa fatt(3, X) e prova a vedere cosa succede aggiungendo un’altra clausola r(1).',
      starterCode: `fatt(0, 1) :- !.
fatt(N, X) :- M is N - 1, fatt(M, Y), X is Y * N.

p_senza_cut(X) :- q(X), r(X).
p_con_cut(X) :- q(X), !, r(X).

q(1).
q(2).
r(2).`,
      suggestedQueries: [
        { label: 'p_senza_cut(X)', query: 'p_senza_cut(X).' },
        { label: 'p_con_cut(X)', query: 'p_con_cut(X).' },
        { label: 'fatt(5, X)', query: 'fatt(5, X).' },
      ],
      hints: [
        'Se sposti q(2). sopra q(1)., anche p_con_cut(X) troverà X = 2 perché q(2) viene scelto per primo!',
      ],
    },
    verification: [
      {
        id: 'ver-4-2-q1',
        kind: 'quiz',
        topicTag: 'Semantica del cut',
        prompt: 'Perché in fatt(0, 1) :- !. il cut evita una ricorsione infinita quando si chiedono soluzioni alternative?',
        options: [
          'Perché impedisce a Prolog di tornare su fatt(0, _) e applicare la seconda clausola con M = -1, -2, ...',
          'Perché trasforma automaticamente la ricorsione in un ciclo iterativo.',
          'Perché impedisce di chiamare fatt/2 con numeri maggiori di 0.',
        ],
        correctIndex: 0,
        explanation:
          'Senza il cut, la seconda clausola unifica anche con N = 0; il cut rimuove quel punto di scelta non appena si entra nel caso base fatt(0, 1).',
      },
      {
        id: 'ver-4-2-ex1',
        kind: 'prolog-code',
        topicTag: 'Controllo del backtracking',
        title: 'Fattoriale con cut sul caso base',
        prompt:
          'Scrivi fatt(N, X) usando il cut sul caso base (fatt(0, 1) :- !.) in modo che la ricerca di tutte le soluzioni di fatt(4, X) restituisca esattamente una soluzione (24) e termini senza ricorsione infinita.',
        starterCode: `% Definisci fatt(N, X) usando il cut sul caso base\n`,
        solutionCode: `fatt(0, 1) :- !.
fatt(N, X) :- N > 0, M is N - 1, fatt(M, Y), X is Y * N.`,
        hints: [
          'Prima clausola: fatt(0, 1) :- !.',
          'Seconda clausola: controlla opzionalmente N > 0, poi M is N - 1, fatt(M, Y), X is Y * N.',
        ],
        tests: [
          {
            id: 't1',
            description: 'fatt(0, X) restituisce esattamente 1 (una sola soluzione)',
            query: 'fatt(0, X).',
            expect: 'bindings',
            expectedVariable: 'X',
            expectedValues: ['1'],
            exactCount: 1,
          },
          {
            id: 't2',
            description: 'fatt(4, X) restituisce esattamente 24 (senza andare in loop al backtracking)',
            query: 'fatt(4, X).',
            expect: 'bindings',
            expectedVariable: 'X',
            expectedValues: ['24'],
            exactCount: 1,
          },
        ],
      },
    ],
  },
  {
    id: 'lesson-4-3',
    moduleId: 'mod-4',
    number: '4.3',
    title: 'Cut per mutua esclusione: if-then-else, intersection, del1 e del2',
    subtitle:
      'Rendere deterministiche le clausole mutuamente esclusive e capire dove collocare il cut per evitare risposte errate.',
    sourceRef: 'Lezione 4 · Sezioni 10–15',
    prerequisites: ['lesson-4-2'],
    theory: [
      {
        id: 't-4-3-1',
        title: 'Uso 2 del cut: schema if-then-else',
        blocks: [
          {
            type: 'paragraph',
            text: 'Quando due clausole devono essere mutuamente esclusive in base a una condizione a(X) — cioè "if a(X) then b else c" — si inserisce il cut subito dopo la condizione a(X):',
          },
          {
            type: 'code',
            code: `p(X) :- a(X), !, b.
p(X) :- c.`,
          },
          {
            type: 'list',
            items: [
              'Se a(X) è vera, viene eseguito !: il punto di scelta su p(X) viene rimosso e la seconda clausola (ramo else) non verrà mai tentata.',
              'Se a(X) fallisce, il backtracking scatta prima di raggiungere !, quindi Prolog passa regolarmente alla seconda clausola eseguendo c.',
            ],
          },
        ],
      },
      {
        id: 't-4-3-2',
        title: 'Esempio 1: intersezione di insiemi (intersection/3)',
        blocks: [
          {
            type: 'paragraph',
            text: 'Rappresentando due insiemi S1 e S2 come liste, intersection(S1, S2, S3) costruisce l’intersezione S3. La seconda e la terza clausola devono essere mutuamente esclusive in base alla condizione member(H, S2): il cut va messo subito dopo member(H, S2).',
          },
          {
            type: 'code',
            code: `member(X, [X|_]).
member(X, [_|Coda]) :- member(X, Coda).

intersection([], _, []).
intersection([H|T], S2, [H|T3]) :-
    member(H, S2), !,
    intersection(T, S2, T3).
intersection([_|T], S2, S3) :-
    intersection(T, S2, S3).`,
          },
          {
            type: 'callout',
            variant: 'warning',
            title: 'Cosa succede senza il cut in intersection/3?',
            text: 'Senza il cut, chiedendo altre soluzioni (;) Prolog entra nella terza clausola anche quando H appartiene a S2, scartando elementi che invece dovrebbero stare nell’intersezione e producendo risposte sbagliate (es. [a], [c], []).',
          },
        ],
      },
      {
        id: 't-4-3-3',
        title: 'Esempio 2: cancellare una occorrenza (del1/3) o tutte (del2/3)',
        blocks: [
          {
            type: 'code',
            code: `% Cancella SOLO la prima occorrenza di X
del1(_, [], []).
del1(X, [X|Coda], Coda) :- !.
del1(X, [Testa|Coda], [Testa|Coda1]) :-
    del1(X, Coda, Coda1).

% Cancella TUTTE le occorrenze di X
del2(_, [], []).
del2(X, [X|Coda], L) :- !, del2(X, Coda, L).
del2(X, [Testa|Coda], [Testa|L]) :-
    del2(X, Coda, L).`,
          },
          {
            type: 'paragraph',
            text: 'In entrambi i casi la condizione di mutua esclusione tra la seconda e la terza clausola è l’unificazione di X con la testa della lista, che avviene nella testa stessa della seconda clausola: per questo il cut va posto immediatamente all’inizio del corpo della seconda clausola.',
          },
          {
            type: 'callout',
            variant: 'info',
            title: 'Significato procedurale del cut',
            text: 'Il cut cambia il significato procedurale del programma: toglierlo o spostarlo può cambiare le risposte o renderle errate. Va sempre posizionato subito dopo la condizione che decide quale clausola usare.',
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex-4-3-1',
        title: 'Intersezione deterministica: intersection([a,b,c], [c,a], S)',
        description:
          'Con il cut dopo member(H, S2), Prolog calcola l’unica intersezione corretta S = [a, c].',
        program: `member(X, [X|_]).
member(X, [_|Coda]) :- member(X, Coda).

intersection([], _, []).
intersection([H|T], S2, [H|T3]) :-
    member(H, S2), !,
    intersection(T, S2, T3).
intersection([_|T], S2, S3) :-
    intersection(T, S2, S3).`,
        query: 'intersection([a, b, c], [c, a], S).',
        explanation:
          'a è in [c,a] -> cut, tenuto; b non è in [c,a] -> terza clausola, scartato; c è in [c,a] -> cut, tenuto. Risultato unico: S = [a, c].',
      },
      {
        id: 'ex-4-3-2',
        title: 'Confronto tra del1/3 (prima occorrenza) e del2/3 (tutte le occorrenze)',
        description:
          'Su [a, b, a], del1 rimuove solo la prima a dando [b, a], mentre del2 continua sulla coda rimuovendo tutte le a e dando [b].',
        program: `del1(_, [], []).
del1(X, [X|Coda], Coda) :- !.
del1(X, [Testa|Coda], [Testa|Coda1]) :- del1(X, Coda, Coda1).

del2(_, [], []).
del2(X, [X|Coda], L) :- !, del2(X, Coda, L).
del2(X, [Testa|Coda], [Testa|L]) :- del2(X, Coda, L).`,
        query: 'del1(a, [a, b, a], L1), del2(a, [a, b, a], L2).',
        explanation:
          'Entrambi i predicati sono deterministici grazie al cut: L1 = [b, a] e L2 = [b], con una sola risposta.',
      },
    ],
    interactions: [
      {
        id: 'int-4-3-1',
        topicTag: 'Cut e mutua esclusione',
        prompt: 'In intersection([H|T], S2, [H|T3]) :- member(H, S2), !, intersection(T, S2, T3)., perché il cut va dopo member(H, S2) e non prima?',
        options: [
          'Perché member(H, S2) è la condizione che decide la mutua esclusione: se fallisce deve poter scattare la terza clausola.',
          'Perché in Prolog non si può mai mettere un cut come primo goal di una clausola.',
          'Perché altrimenti member(H, S2) non viene valutato.',
        ],
        correctIndex: 0,
        explanation:
          'Se il cut fosse prima di member(H, S2), verrebbe eseguito sempre per qualsiasi lista non vuota, impedendo di passare alla terza clausola quando H non è in S2!',
      },
      {
        id: 'int-4-3-2',
        topicTag: 'del1 e del2',
        prompt: 'Qual è la differenza di comportamento tra del/3 (senza cut), del1/3 e del2/3 su ?- ...(a, [a, b, a], L).?',
        options: [
          'del genera [b,a] e [a,b]; del1 restituisce solo [b,a]; del2 restituisce solo [b].',
          'del1 e del2 restituiscono entrambi [b].',
          'del e del1 restituiscono entrambi tutte le possibili cancellazioni.',
        ],
        correctIndex: 0,
        explanation:
          'del/3 è non deterministico (cancella una occorrenza alla volta); del1/3 si ferma alla prima occorrenza grazie al cut; del2/3 scarta ogni occorrenza di X proseguendo ricorsivamente sulla coda.',
      },
    ],
    lab: {
      title: 'Laboratorio 4.3 — Sperimenta intersection, del1 e del2 con e senza cut',
      instructions:
        'Esegui le query suggerite, poi prova a togliere il ! da intersection/3 o da del2/3 per osservare le risposte errate prodotte dal backtracking!',
      starterCode: `member(X, [X|_]).
member(X, [_|Coda]) :- member(X, Coda).

intersection([], _, []).
intersection([H|T], S2, [H|T3]) :-
    member(H, S2), !,
    intersection(T, S2, T3).
intersection([_|T], S2, S3) :-
    intersection(T, S2, S3).

del1(_, [], []).
del1(X, [X|Coda], Coda) :- !.
del1(X, [Testa|Coda], [Testa|Coda1]) :- del1(X, Coda, Coda1).

del2(_, [], []).
del2(X, [X|Coda], L) :- !, del2(X, Coda, L).
del2(X, [Testa|Coda], [Testa|L]) :- del2(X, Coda, L).`,
      suggestedQueries: [
        { label: 'intersection([a,b,c], [c,a], S)', query: 'intersection([a, b, c], [c, a], S).' },
        { label: 'del1(a, [a,b,a], L)', query: 'del1(a, [a, b, a], L).' },
        { label: 'del2(a, [a,b,a], L)', query: 'del2(a, [a, b, a], L).' },
        { label: 'del2 su elemento assente', query: 'del2(z, [a, b, c], L).' },
      ],
      hints: [
        'Togliendo ! da intersection/3, ?- intersection([a,b,c], [c,a], S). produce 4 risposte: [a,c], [a], [c], [].',
      ],
    },
    verification: [
      {
        id: 'ver-4-3-q1',
        kind: 'quiz',
        topicTag: 'Cut e mutua esclusione',
        prompt: 'Nello schema if-then-else p(X) :- a(X), !, b. e p(X) :- c., cosa succede se a(X) riesce ma poi b fallisce?',
        options: [
          'p(X) fallisce senza provare la seconda clausola c, perché il cut ha già eliminato il punto di scelta.',
          'Prolog fa backtracking e prova la seconda clausola c.',
          'Prolog ignora b e restituisce true.',
        ],
        correctIndex: 0,
        explanation:
          'Una volta superato il cut dopo a(X), la scelta della prima clausola è definitiva: anche se b fallisce, il ramo else (c) non viene più tentato.',
      },
      {
        id: 'ver-4-3-ex1',
        kind: 'prolog-code',
        topicTag: 'Cut e mutua esclusione',
        title: 'Implementa intersection(S1, S2, S3) con cut',
        prompt:
          'Implementa member/2 e intersection(S1, S2, S3) usando il cut in modo che restituisca esattamente una sola soluzione corretta contenente gli elementi di S1 presenti anche in S2.',
        starterCode: `member(X, [X|_]).
member(X, [_|Coda]) :- member(X, Coda).

% Scrivi qui le 3 clausole di intersection(S1, S2, S3) con il cut:
`,
        solutionCode: `member(X, [X|_]).
member(X, [_|Coda]) :- member(X, Coda).

intersection([], _, []).
intersection([H|T], S2, [H|T3]) :- member(H, S2), !, intersection(T, S2, T3).
intersection([_|T], S2, S3) :- intersection(T, S2, S3).`,
        hints: [
          'Caso base: intersection([], _, []).',
          'Seconda clausola: se member(H, S2), metti ! e poi intersection(T, S2, T3).',
          'Terza clausola: scarta H e richiama intersection(T, S2, S3).',
        ],
        tests: [
          {
            id: 't1',
            description: 'intersection([a,b,c], [c,a], S) dà esattamente una soluzione [a,c]',
            query: 'intersection([a, b, c], [c, a], S).',
            expect: 'bindings',
            expectedVariable: 'S',
            expectedValues: ['[a,c]'],
            exactCount: 1,
          },
          {
            id: 't2',
            description: 'Insiemi disgiunti danno [] (una sola soluzione)',
            query: 'intersection([1, 2], [3, 4], S).',
            expect: 'bindings',
            expectedVariable: 'S',
            expectedValues: ['[]'],
            exactCount: 1,
          },
        ],
      },
      {
        id: 'ver-4-3-ex2',
        kind: 'prolog-code',
        topicTag: 'del1 e del2',
        title: 'Implementa del2(X, L, L1) con cut',
        prompt:
          'Definisci del2(X, L, L1) usando il cut affinché elimini tutte le occorrenze di X dalla lista L producendo esattamente una sola risposta L1.',
        starterCode: `% Definisci del2(X, L, L1) con il cut\n`,
        solutionCode: `del2(_, [], []).
del2(X, [X|Coda], L) :- !, del2(X, Coda, L).
del2(X, [Testa|Coda], [Testa|L]) :- del2(X, Coda, L).`,
        hints: [
          'Caso base: del2(_, [], []).',
          'Se la testa è X: del2(X, [X|Coda], L) :- !, del2(X, Coda, L).',
          'Altrimenti conserva Testa in [Testa|L] e richiama del2(X, Coda, L).',
        ],
        tests: [
          {
            id: 't1',
            description: 'del2(a, [a, b, a], L) dà esattamente [b] (una sola soluzione)',
            query: 'del2(a, [a, b, a], L).',
            expect: 'bindings',
            expectedVariable: 'L',
            expectedValues: ['[b]'],
            exactCount: 1,
          },
          {
            id: 't2',
            description: 'del2(b, [a, b, c, b, d, b], L) dà esattamente [a, c, d]',
            query: 'del2(b, [a, b, c, b, d, b], L).',
            expect: 'bindings',
            expectedVariable: 'L',
            expectedValues: ['[a,c,d]'],
            exactCount: 1,
          },
          {
            id: 't3',
            description: 'del2(z, [a, b], L) lascia la lista invariata [a, b]',
            query: 'del2(z, [a, b], L).',
            expect: 'bindings',
            expectedVariable: 'L',
            expectedValues: ['[a,b]'],
            exactCount: 1,
          },
        ],
      },
    ],
  },
];
