import type { LessonDef, ModuleDef } from '../types';

export const MODULE_1: ModuleDef = {
  id: 'mod-1',
  number: 1,
  title: 'Fondamenti della Programmazione Logica',
  description:
    'Dal paradigma dichiarativo alle clausole di Horn, fino a fatti, query, variabili, unificazione, setof e prime regole.',
  sourceFile: 'Prolog · Lezione 1 — Introduzione alla programmazione logica.html',
  objectives: [
    'Comprendere la differenza tra programmazione dichiarativa (cosa) e imperativa (come).',
    'Riconoscere letterali, clausole, FNC e clausole di Horn (definite e negative).',
    'Scrivere fatti sintatticamente corretti e interrogare la base di conoscenza con goal singoli e multipli.',
    'Usare variabili, unificazione, setof/3, variabile anonima _ e prime regole per evitare la ridondanza.',
  ],
  lessonIds: ['lesson-1-1', 'lesson-1-2', 'lesson-1-3'],
};

export const MODULE_1_LESSONS: LessonDef[] = [
  {
    id: 'lesson-1-1',
    moduleId: 'mod-1',
    number: '1.1',
    title: 'Paradigma dichiarativo e clausole di Horn',
    subtitle: 'Dalla logica formale al linguaggio Prolog: cosa descrivere e come tradurlo in clausole.',
    sourceRef: 'Lezione 1 · Sezioni 1–5',
    prerequisites: [],
    theory: [
      {
        id: 't-1-1-1',
        title: 'La nascita della programmazione logica',
        blocks: [
          {
            type: 'paragraph',
            text: "La programmazione logica nasce all'inizio degli anni '70 grazie soprattutto a due studiosi: Robert Kowalski (che ne elabora i fondamenti teorici) e Alain Colmerauer (che progetta e implementa il primo interprete di un linguaggio logico: il Prolog).",
          },
          {
            type: 'list',
            items: [
              '1981: il Giappone sceglie il Prolog come linguaggio per la V generazione di computer, caratterizzata da elevato parallelismo.',
              "Oggi: il Prolog è il linguaggio di programmazione logica per eccellenza in Intelligenza Artificiale e Ingegneria della Conoscenza.",
            ],
          },
        ],
      },
      {
        id: 't-1-1-2',
        title: 'Dichiarativo contro imperativo',
        blocks: [
          {
            type: 'table',
            headers: ['Aspetto', 'Programmazione Logica (Dichiarativa)', 'Programmazione Procedurale (Imperativa)'],
            rows: [
              [
                'Descrizione',
                'Insieme di formule logiche in forma dichiarativa.',
                'Rigorose sequenze di passi (algoritmi) dai dati ai risultati.',
              ],
              [
                'Separazione',
                'Il programmatore specifica solo il cosa (logica); il come (controllo) è affidato al sistema.',
                'Dati (cosa) e controllo (come) formano un agglomerato inscindibile.',
              ],
              [
                'Esecuzione',
                'Tecniche di dimostrazione di teoremi (motore di inferenza).',
                'Sequenza di operazioni eseguite dal calcolatore.',
              ],
            ],
          },
          {
            type: 'callout',
            variant: 'info',
            title: "Problema esempio: prendere l'ascensore",
            text: "In un linguaggio imperativo si elenca la sequenza di azioni (attendere, aprire, entrare, chiudere, spingere il tasto). In un linguaggio dichiarativo si descrivono le condizioni logiche: «Se l'ascensore è arrivato e la porta è aperta, allora si può entrare», «Se si è entrati e la porta è chiusa, allora si spinge il tasto del piano».",
          },
          {
            type: 'paragraph',
            text: "Si abbandona il modo di pensare orientato al processo. Il programma descrive l'area applicativa (oggetti concreti o astratti) e le relazioni/fatti che li riguardano: la base di conoscenza. I programmi si eseguono ponendo al sistema domande sugli oggetti del dominio e sulle loro relazioni.",
          },
        ],
      },
      {
        id: 't-1-1-3',
        title: 'Letterali, clausole e forma normale congiuntiva',
        blocks: [
          {
            type: 'list',
            items: [
              'Letterali: atomi o atomi negati (simboli proposizionali nel calcolo proposizionale, oppure formule atomiche in LPO).',
              'Forma normale negativa (FNN): formula in cui il segno di negazione ¬ compare solo davanti agli atomi.',
              'Clausola: disgiunzione di letterali L₁ ∨ L₂ ∨ … ∨ Lₙ.',
              'Forma normale congiuntiva (FNC / forma clausale): congiunzione di clausole C₁ ∧ C₂ ∧ … ∧ Cₘ.',
            ],
          },
        ],
      },
      {
        id: 't-1-1-4',
        title: 'Clausola di Horn: al più un letterale positivo',
        blocks: [
          {
            type: 'paragraph',
            text: 'Una clausola di Horn contiene al più un letterale positivo (n ≤ 1):',
          },
          {
            type: 'list',
            items: [
              'n = 1 → clausola definita: esattamente un letterale positivo. Le clausole di Horn definite sono le regole.',
              'n = 0 → clausola negativa: nessun letterale positivo.',
            ],
          },
          {
            type: 'paragraph',
            text: 'Ad esempio, la clausola P ∨ ¬Q ∨ ¬R corrisponde logicamente a Q ∧ R ⇒ P, che in Prolog si scrive:',
          },
          {
            type: 'code',
            code: 'p :- q, r.',
          },
          {
            type: 'callout',
            variant: 'tip',
            title: 'PROgramming in LOGic — Le tre componenti',
            text: 'Programmare in Prolog significa descrivere il dominio con fatti e regole sotto forma di clausole di Horn. Con fatti e regole si scrive il programma; con le domande (query) lo si esegue.',
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex-1-1-1',
        title: 'Dalla formula logica alla regola Prolog',
        description: 'Traduzione di Q ∧ R ⇒ P (clausola di Horn definita P ∨ ¬Q ∨ ¬R) con due fatti.',
        program: `q.
r.
p :- q, r.`,
        query: 'p.',
        explanation:
          'Poiché q ed r sono fatti presenti nella base di conoscenza, la regola p :- q, r. permette di dedurre che p è vero.',
      },
      {
        id: 'ex-1-1-2',
        title: 'Condizione non soddisfatta',
        description: 'Cosa succede se manca uno dei due letterali nel corpo della regola.',
        program: `q.
% r non è presente nella base di conoscenza
p :- q, r.`,
        query: 'p.',
        explanation:
          'Anche se q è vero, r non è dimostrabile nella base di conoscenza. Pertanto p :- q, r. fallisce e il sistema risponde false (no).',
      },
    ],
    interactions: [
      {
        id: 'int-1-1-1',
        topicTag: 'Paradigma dichiarativo',
        prompt: 'Nella programmazione logica, quale responsabilità spetta al programmatore?',
        options: [
          'Specificare solo la componente logica (il cosa), lasciando il controllo (il come) al sistema.',
          'Specificare sia la sequenza esatta di passi operativi sia i dati.',
          'Gestire manualmente la memoria e l’ordine di esecuzione delle istruzioni.',
        ],
        correctIndex: 0,
        explanation:
          'In Prolog il programmatore descrive il problema tramite fatti e regole (il cosa); il motore di inferenza si occupa del controllo (il come).',
      },
      {
        id: 'int-1-1-2',
        topicTag: 'Clausole di Horn',
        prompt: 'Quando una clausola di Horn si dice «definita»?',
        options: [
          'Quando contiene esattamente un letterale positivo (n = 1).',
          'Quando non contiene alcun letterale positivo (n = 0).',
          'Quando contiene almeno due letterali positivi.',
        ],
        correctIndex: 0,
        explanation:
          'Una clausola di Horn ha al più un letterale positivo: se n = 1 è una clausola definita (una regola o un fatto), se n = 0 è una clausola negativa.',
      },
      {
        id: 'int-1-1-3',
        topicTag: 'Clausole di Horn',
        prompt: 'A quale clausola Prolog corrisponde la formula logica (Q ∧ R) ⇒ P ?',
        codeSnippet: 'P ∨ ¬Q ∨ ¬R',
        options: ['p :- q, r.', 'q, r :- p.', 'p :- q ; r.'],
        correctIndex: 0,
        explanation:
          'In Prolog la testa (conseguente P) precede :- e il corpo (antecedente Q ∧ R) segue :- con la virgola per la congiunzione.',
      },
    ],
    lab: {
      title: 'Laboratorio 1.1 — Prime clausole di Horn',
      instructions:
        'Prova a modificare i fatti (ad esempio aggiungi o rimuovi r. oppure aggiungi s.) ed esegui query su p. per osservare come il motore di inferenza deduce la verità.',
      starterCode: `q.
r.
p :- q, r.`,
      suggestedQueries: [
        { label: 'Verifica p.', query: 'p.' },
        { label: 'Verifica q.', query: 'q.' },
        { label: 'Verifica s (non definito).', query: 's.' },
      ],
      hints: [
        'Ogni clausola termina sempre con il punto finale.',
        'Il simbolo :- si legge «se» (o «è vera a condizione che»).',
      ],
    },
    verification: [
      {
        id: 'ver-1-1-q1',
        kind: 'quiz',
        topicTag: 'Clausole di Horn',
        prompt: 'Quale delle seguenti affermazioni sulle clausole di Horn è corretta?',
        options: [
          'Una clausola di Horn definita ha esattamente un letterale positivo ed è usata come regola in Prolog.',
          'Una clausola di Horn può avere un numero qualsiasi di letterali positivi.',
          'Una clausola negativa ha sempre esattamente un letterale positivo.',
        ],
        correctIndex: 0,
        explanation:
          'Per definizione, una clausola di Horn ha al più un letterale positivo: n = 1 (definita) corrisponde alle regole/fatti, n = 0 (negativa) alle query.',
      },
      {
        id: 'ver-1-1-ex1',
        kind: 'prolog-code',
        topicTag: 'Clausole di Horn',
        title: 'Traduci le implicazioni in Prolog',
        prompt:
          'Scrivi un programma Prolog che rappresenti: (1) i fatti ascensore_arrivato. e porta_aperta.; (2) la regola entra :- ascensore_arrivato, porta_aperta. (corrispondente ad ascensore_arrivato ∧ porta_aperta ⇒ entra).',
        starterCode: `% Scrivi qui i fatti e la regola\n`,
        solutionCode: `ascensore_arrivato.\nporta_aperta.\nentra :- ascensore_arrivato, porta_aperta.`,
        hints: [
          'Usa nomi tutto in minuscolo con underscore (_) al posto degli spazi.',
          'Ricorda il punto finale al termine di ogni fatto e della regola.',
        ],
        tests: [
          {
            id: 't1',
            description: 'ascensore_arrivato. deve risultare vero',
            query: 'ascensore_arrivato.',
            expect: 'true',
          },
          {
            id: 't2',
            description: 'porta_aperta. deve risultare vero',
            query: 'porta_aperta.',
            expect: 'true',
          },
          {
            id: 't3',
            description: 'entra. deve essere deducibile dalla regola',
            query: 'entra.',
            expect: 'true',
          },
        ],
      },
    ],
  },
  {
    id: 'lesson-1-2',
    moduleId: 'mod-1',
    number: '1.2',
    title: 'Fatti, sintassi di base e query',
    subtitle: 'Scrivere fatti corretti, definire relazioni posizionali ed eseguire interrogazioni singole e multiple.',
    sourceRef: 'Lezione 1 · Sezioni 6–12',
    prerequisites: ['lesson-1-1'],
    theory: [
      {
        id: 't-1-2-1',
        title: 'I fatti: clausole di Horn non condizionali',
        blocks: [
          {
            type: 'paragraph',
            text: "Un fatto esprime un'affermazione compiuta che non dipende dalla verifica di alcuna condizione. Un fatto inserito nella base di conoscenza è considerato vero dall'interprete.",
          },
          {
            type: 'code',
            code: `p :- q, r.   % p è vera se valgono q ed r
p :- .       % p è vera a condizione che… (nessuna)
p.           % si scrive semplicemente così`,
          },
          {
            type: 'list',
            items: [
              'Fatti semplici (un singolo elemento): es. soleggiato.',
              'Fatti con argomenti (relazione fra elementi): es. rosso(sangue). rosso(neve). — la verità è responsabilità del programmatore: per il Prolog entrambe le affermazioni sono valide nella base di conoscenza.',
            ],
          },
        ],
      },
      {
        id: 't-1-2-2',
        title: 'Le quattro regole sintattiche di base',
        blocks: [
          {
            type: 'list',
            items: [
              'Regola 1: nomi di predicati e oggetti iniziano con una lettera minuscola (Genitore Carlo NO → genitore carlo SÌ).',
              "Regola 2: un'asserzione è il nome del predicato seguito immediatamente dagli argomenti fra parentesi tonde, separati da virgole: genitore(carlo, stefano).",
              'Regola 3: ogni asserzione termina con un punto (indica la fine di un elemento di conoscenza).',
              'Regola 4: il nome di un predicato o argomento è un blocco unico: niente spazi (part of NO → part_of, figlio_di, sposato_con SÌ).',
            ],
          },
        ],
      },
      {
        id: 't-1-2-3',
        title: 'Significato posizionale e base di conoscenza',
        blocks: [
          {
            type: 'paragraph',
            text: 'Una relazione è definita come l’insieme delle sue istanze (asserzioni con lo stesso predicato e numero di argomenti). Il Prolog la tratta come pura entità sintattica: il significato lo decide il programmatore e va rispettato sempre.',
          },
          {
            type: 'callout',
            variant: 'info',
            title: 'Convenzione per genitore(X, Y)',
            text: 'Interpretazione scelta: genitore(X, Y) = «X è genitore di Y». Va rispettata sempre: genitore in prima posizione, figlio in seconda.',
          },
        ],
      },
      {
        id: 't-1-2-4',
        title: 'Goal, query e interrogazioni multiple',
        blocks: [
          {
            type: 'paragraph',
            text: 'Dopo aver inserito la base di conoscenza la si interroga con il prompt ?-. Le domande si chiamano goal (obiettivi da dimostrare) o query.',
          },
          {
            type: 'paragraph',
            text: 'È possibile porre interrogazioni multiple separando i goal con virgole (che significano AND). Ai fini del risultato logico l’ordine dei goal non conta: a, b e b, a danno la stessa risposta.',
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex-1-2-1',
        title: 'Base di conoscenza genitore/2',
        description: 'La genealogia completa presentata a lezione, con interrogazione multipla (AND).',
        program: `genitore(carlo, stefano).
genitore(alfonso, marcella).
genitore(anna, stefano).
genitore(francesco, alfonso).
genitore(lucia, alfonso).
genitore(iginia, carlo).
genitore(alfonso, carlo).
genitore(iginia, marcella).
genitore(pietro, francesco).
genitore(giovanni, anna).
genitore(immacolata, anna).`,
        query: 'genitore(carlo, stefano), genitore(alfonso, carlo).',
        explanation:
          'Entrambi i goal sono presenti nei fatti, quindi la congiunzione ha successo (true / yes).',
      },
      {
        id: 'ex-1-2-2',
        title: 'Chi mangia cosa ed età (mangia/2, age/2)',
        description: 'Esempi con atomi e numeri interi come argomenti.',
        program: `mangia(fred, arance).
mangia(fred, bistecche).
mangia(tony, mele).
mangia(john, mele).
mangia(john, pompelmo).

age(john, 32).
age(agnes, 41).
age(george, 72).
age(ian, 2).
age(thomas, 25).`,
        query: 'mangia(john, mele), age(ian, 2).',
        explanation:
          'Sia mangia(john, mele) sia age(ian, 2) corrispondono ai fatti. Nota che age(ian, due) fallirebbe perché due (atomo) e 2 (numero) sono diversi.',
      },
    ],
    interactions: [
      {
        id: 'int-1-2-1',
        topicTag: 'Sintassi dei fatti',
        prompt: 'Quale dei seguenti fatti è sintatticamente corretto in Prolog (come fatto semplice/atomo)?',
        options: ['tomsRedCar.', 'Hazlenuts.', '2Ideas.'],
        correctIndex: 0,
        explanation:
          'tomsRedCar inizia con una lettera minuscola (le maiuscole interne sono ammesse). Hazlenuts inizia con maiuscola e 2Ideas con una cifra.',
      },
      {
        id: 'int-1-2-2',
        topicTag: 'Sintassi dei fatti',
        prompt: 'Dato age(ian, 2)., quale risposta produce la query ?- age(ian, due). ?',
        options: [
          'no / false, perché due (atomo) e 2 (numero) sono diversi.',
          'yes / true, perché Prolog converte i numeri scritti in lettere.',
          'Errore di sintassi.',
        ],
        correctIndex: 0,
        explanation:
          'Prolog tratta gli identificatori come entità puramente sintattiche: due e 2 sono termini distinti.',
      },
      {
        id: 'int-1-2-3',
        topicTag: 'Relazioni posizionali',
        prompt: 'Con la convenzione genitore(X, Y) = «X è genitore di Y», come si scrive «Iginia è genitore di Marcella»?',
        options: [
          'genitore(iginia, marcella).',
          'genitore(marcella, iginia).',
          'genitore(Iginia, Marcella).',
        ],
        correctIndex: 0,
        explanation:
          'Il genitore va in prima posizione e il figlio in seconda, entrambi con iniziale minuscola perché sono costanti (atomi).',
      },
    ],
    lab: {
      title: 'Laboratorio 1.2 — Fatti e query multiple',
      instructions:
        'Sperimenta con i fatti di blue_box, mangia e age. Prova a scrivere nuove query con la virgola (AND) e osserva quando falliscono.',
      starterCode: `blue_box.
red_box.
green_circle.
blue_circle.
orange_triangle.

mangia(fred, arance).
mangia(john, mele).
age(ian, 2).`,
      suggestedQueries: [
        { label: 'green_circle.', query: 'green_circle.' },
        { label: 'circle_green (ordine diverso).', query: 'circle_green.' },
        { label: 'Query multipla vera', query: 'red_box, mangia(john, mele).' },
        { label: 'age(ian, due).', query: 'age(ian, due).' },
      ],
      hints: [
        'Attenzione alle maiuscole: orange_Triangle è diverso da orange_triangle.',
        'Ogni query nella console può terminare con il punto.',
      ],
    },
    verification: [
      {
        id: 'ver-1-2-q1',
        kind: 'quiz',
        topicTag: 'Sintassi dei fatti',
        prompt: 'Data la base di conoscenza: blue_box. red_box. green_circle. orange_triangle., quale query ha successo?',
        options: [
          '?- green_circle, red_box.',
          '?- orange_Triangle.',
          '?- circle_green.',
        ],
        correctIndex: 0,
        explanation:
          'green_circle e red_box sono fatti esatti. orange_Triangle ha la T maiuscola (variabile!) e circle_green ha le parole invertite.',
      },
      {
        id: 'ver-1-2-ex1',
        kind: 'prolog-code',
        topicTag: 'Relazioni posizionali',
        title: 'Costruisci la base di conoscenza genealogica',
        prompt:
          'Scrivi i fatti genitore/2 (primo argomento genitore, secondo argomento figlio) per esprimere: Carlo è genitore di Stefano; Anna è genitore di Stefano; Alfonso è genitore di Carlo; Iginia è genitore di Marcella.',
        starterCode: `% Inserisci i 4 fatti genitore/2 rispettando la sintassi\n`,
        solutionCode: `genitore(carlo, stefano).\ngenitore(anna, stefano).\ngenitore(alfonso, carlo).\ngenitore(iginia, marcella).`,
        hints: [
          'Tutti i nomi propri devono iniziare con la lettera minuscola.',
          'Usa il predicato genitore(Genitore, Figlio).',
        ],
        tests: [
          {
            id: 't1',
            description: 'Carlo è genitore di Stefano',
            query: 'genitore(carlo, stefano).',
            expect: 'true',
          },
          {
            id: 't2',
            description: 'Anna è genitore di Stefano',
            query: 'genitore(anna, stefano).',
            expect: 'true',
          },
          {
            id: 't3',
            description: 'Alfonso è genitore di Carlo e Iginia di Marcella',
            query: 'genitore(alfonso, carlo), genitore(iginia, marcella).',
            expect: 'true',
          },
          {
            id: 't4',
            description: 'Stefano NON è genitore di Carlo (ordine degli argomenti)',
            query: 'genitore(stefano, carlo).',
            expect: 'false',
          },
        ],
      },
    ],
  },
  {
    id: 'lesson-1-3',
    moduleId: 'mod-1',
    number: '1.3',
    title: 'Variabili, unificazione, setof e prime regole',
    subtitle: 'Interrogazioni parametriche, raccolta di tutte le soluzioni, regole e variabile anonima _.',
    sourceRef: 'Lezione 1 · Sezioni 13–19',
    prerequisites: ['lesson-1-2'],
    theory: [
      {
        id: 't-1-3-1',
        title: '«Tutti» e «qualcuno»: le variabili',
        blocks: [
          {
            type: 'paragraph',
            text: 'In Prolog i pronomi indefiniti («tutti», «qualcuno», «chi») si esprimono con le variabili. Il nome di una variabile inizia con una lettera maiuscola oppure con _ (es. X, VaRiAbLe, My_name).',
          },
          {
            type: 'code',
            code: `mangia(fred, mele).

?- mangia(fred, what).   % no: what è un atomo ≠ mele
?- mangia(fred, What).   % What = mele, yes`,
          },
          {
            type: 'paragraph',
            text: "L'abbinamento di termini e variabili si chiama unificazione: What viene associata a mele, e Prolog stampa nome e valore della variabile.",
          },
        ],
      },
      {
        id: 't-1-3-2',
        title: 'Risposte multiple e setof/3',
        blocks: [
          {
            type: 'paragraph',
            text: 'Se ci sono più risposte, Prolog fornisce la prima e permette di cercarne altre (;). Quando non ce ne sono più si ferma (false/no).',
          },
          {
            type: 'paragraph',
            text: 'Per ottenere tutte le soluzioni insieme in una lista ordinata si usa il predicato predefinito setof/3:',
          },
          {
            type: 'code',
            code: `?- setof(X, genitore(X, marcella), Z).
Z = [alfonso, iginia].`,
          },
        ],
      },
      {
        id: 't-1-3-3',
        title: 'Le regole evitano la ridondanza',
        blocks: [
          {
            type: 'paragraph',
            text: 'Per definire figlio sulla stessa genealogia non serve riscrivere tutte le coppie invertite. Basta dire: «Se Y è genitore di X, allora X è figlio di Y».',
          },
          {
            type: 'code',
            code: `figlio(X, Y) :- genitore(Y, X).`,
          },
          {
            type: 'list',
            items: [
              'Un fatto è sempre, incondizionatamente, vero.',
              'Una regola è vera a patto che la condizione (il corpo) sia soddisfatta.',
              'Il corpo è una congiunzione di obiettivi da soddisfare in sequenza perché la testa sia vera.',
            ],
          },
        ],
      },
      {
        id: 't-1-3-4',
        title: 'La variabile anonima _',
        blocks: [
          {
            type: 'paragraph',
            text: 'Una variabile che inizia con _ è considerata sempre nuova, anche se compare più volte nella stessa clausola. Serve quando non importa quale oggetto specifico soddisfi una condizione.',
          },
          {
            type: 'code',
            code: `da_lavare(X) :- sporco(X), nero(X).   % la cosa sporca e quella nera coincidono
da_lavare(X) :- sporco(X), nero(_).   % qualcosa è sporco ed esiste qualcosa di nero (anche diverse)`,
          },
        ],
      },
    ],
    examples: [
      {
        id: 'ex-1-3-1',
        title: 'Raccolta soluzioni con setof/3 su genitore/2',
        description: 'Trovare tutti i genitori di marcella in un’unica lista.',
        program: `genitore(carlo, stefano).
genitore(alfonso, marcella).
genitore(iginia, marcella).
genitore(francesco, alfonso).`,
        query: 'setof(X, genitore(X, marcella), Z).',
        explanation:
          'setof/3 raccoglie nella lista Z tutti gli X che soddisfano genitore(X, marcella): il risultato è Z = [alfonso, iginia].',
      },
      {
        id: 'ex-1-3-2',
        title: 'Catalogo CD con variabili multiple',
        description: 'Unificazione simultanea di più variabili in una singola query.',
        program: `cd(1, van_morrison, astral_weeks, madam_george).
cd(2, beatles, sgt_pepper, a_day_in_the_life).
cd(3, beatles, abbey_road, something).
cd(4, rolling_stones, sticky_fingers, brown_sugar).
cd(5, eagles, hotel_california, new_kid_in_town).`,
        query: 'cd(5, Artist, Album, Fav_Song).',
        explanation:
          'Artist unifica con eagles, Album con hotel_california e Fav_Song con new_kid_in_town.',
      },
    ],
    interactions: [
      {
        id: 'int-1-3-1',
        topicTag: 'Variabili e unificazione',
        prompt: 'Dato ama(john, mary)., cosa restituisce la query ?- ama(john, who). ?',
        options: [
          'no / false, perché who inizia con la minuscola ed è un atomo diverso da mary.',
          'who = mary.',
          'yes / true.',
        ],
        correctIndex: 0,
        explanation:
          'Le variabili devono iniziare con una lettera maiuscola o _. who minuscolo è trattato come costante (atomo).',
      },
      {
        id: 'int-1-3-2',
        topicTag: 'Variabile anonima',
        prompt: 'Qual è la differenza tra da_lavare(X) :- sporco(X), nero(X). e da_lavare(X) :- sporco(X), nero(_). ?',
        options: [
          'Nel primo caso X deve essere sia sporco sia nero; nel secondo X è sporco ed è sufficiente che esista un oggetto nero qualsiasi.',
          'Non c’è alcuna differenza: _ è solo un altro nome per X.',
          'La seconda regola richiede che X non sia nero.',
        ],
        correctIndex: 0,
        explanation:
          'Ogni occorrenza della variabile anonima _ rappresenta una variabile distinta e indipendente da X.',
      },
      {
        id: 'int-1-3-3',
        topicTag: 'Regole e setof',
        prompt: 'Se genitore(alfonso, marcella). e genitore(iginia, marcella)., cosa restituisce ?- setof(X, genitore(X, marcella), Z). ?',
        options: [
          'Z = [alfonso, iginia]',
          'X = alfonso',
          'Z = marcella',
        ],
        correctIndex: 0,
        explanation:
          'setof(X, Goal, Z) raccoglie tutte le istanze di X che soddisfano Goal in una lista ordinata Z.',
      },
    ],
    lab: {
      title: 'Laboratorio 1.3 — Variabili, setof e regola figlio/2',
      instructions:
        'Esplora le query con variabili sul catalogo CD e sulla genealogia. Prova a interrogare figlio(stefano, Chi). e setof.',
      starterCode: `genitore(carlo, stefano).
genitore(anna, stefano).
genitore(alfonso, marcella).
genitore(iginia, marcella).

figlio(X, Y) :- genitore(Y, X).

cd(4, rolling_stones, sticky_fingers, brown_sugar).
cd(5, eagles, hotel_california, new_kid_in_town).`,
      suggestedQueries: [
        { label: 'Genitori di marcella (setof)', query: 'setof(X, genitore(X, marcella), Z).' },
        { label: 'Di chi è figlio stefano?', query: 'figlio(stefano, Chi).' },
        { label: 'Canzone del CD 4', query: 'cd(4, rolling_stones, sticky_fingers, Song).' },
      ],
      hints: [
        'Usa la maiuscola iniziale per tutte le variabili.',
        'Puoi invertire l’ordine della regola figlio/2? Attento a non invertire testa e corpo!',
      ],
    },
    verification: [
      {
        id: 'ver-1-3-q1',
        kind: 'quiz',
        topicTag: 'Variabile anonima',
        prompt: 'Dato interessante(mondo) :- bello(_), divertente(_)., se nella base di conoscenza ci sono bello(tramonto). e divertente(gioco)., il mondo è interessante?',
        options: [
          'Sì, perché i due _ sono variabili sempre nuove e possono unificarsi con oggetti diversi.',
          'No, perché lo stesso oggetto deve essere sia bello sia divertente.',
          'No, perché _ non può mai comparire due volte nella stessa regola.',
        ],
        correctIndex: 0,
        explanation:
          'Ogni _ è una variabile indipendente: il primo _ unifica con tramonto, il secondo con gioco.',
      },
      {
        id: 'ver-1-3-ex1',
        kind: 'prolog-code',
        topicTag: 'Regole e setof',
        title: 'Definisci la regola figlio/2 senza ridondanza',
        prompt:
          'Scrivi la regola figlio(X, Y) in termini di genitore/2 («X è figlio di Y se Y è genitore di X»). Non aggiungere fatti figlio/2 a mano: i test aggiungeranno nuovi fatti genitore/2 durante la verifica.',
        starterCode: `% Scrivi la regola figlio(X, Y) usando genitore/2\n`,
        solutionCode: `figlio(X, Y) :- genitore(Y, X).`,
        hints: [
          'La testa della regola è figlio(X, Y).',
          'Nel corpo devi invertire l’ordine degli argomenti in genitore(Y, X).',
        ],
        tests: [
          {
            id: 't1',
            description: 'stefano è figlio di carlo (con fatti di test)',
            setupCode: 'genitore(carlo, stefano). genitore(anna, stefano).',
            query: 'figlio(stefano, carlo).',
            expect: 'true',
          },
          {
            id: 't2',
            description: 'Trova tutti i genitori di cui stefano è figlio',
            setupCode: 'genitore(carlo, stefano). genitore(anna, stefano).',
            query: 'figlio(stefano, Y).',
            expect: 'bindings',
            expectedVariable: 'Y',
            expectedValues: ['carlo', 'anna'],
          },
          {
            id: 't3',
            description: 'carlo NON è figlio di stefano',
            setupCode: 'genitore(carlo, stefano).',
            query: 'figlio(carlo, stefano).',
            expect: 'false',
          },
        ],
      },
      {
        id: 'ver-1-3-ex2',
        kind: 'prolog-code',
        topicTag: 'Variabile anonima',
        title: 'Usa la variabile anonima _',
        prompt:
          'Definisci la regola da_lavare(X) secondo la seconda formulazione vista a lezione: «X va lavato se X è sporco ed esiste qualcosa di nero (anche diverso da X)». Scrivi solo la regola (i fatti sporco/1 e nero/1 vengono iniettati dai test).',
        starterCode: `% Definisci da_lavare(X) usando sporco/1 e nero/1 con _\n`,
        solutionCode: `da_lavare(X) :- sporco(X), nero(_).`,
        hints: [
          'Usa sporco(X) per legare l’oggetto da lavare.',
          'Usa nero(_) per verificare che esista un oggetto nero qualsiasi.',
        ],
        tests: [
          {
            id: 't1',
            description: 'La maglia sporca va lavata se esiste un cappello nero',
            setupCode: 'sporco(maglia). nero(cappello).',
            query: 'da_lavare(maglia).',
            expect: 'true',
          },
          {
            id: 't2',
            description: 'Se nulla è nero, da_lavare(maglia) fallisce',
            setupCode: 'sporco(maglia).',
            query: 'da_lavare(maglia).',
            expect: 'false',
          },
        ],
      },
    ],
  },
];
