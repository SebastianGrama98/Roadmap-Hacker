---
id: l68
order: 68
title: C e C++: programmare vicino all'hardware
category: D
topics: D16
level: 2
minutes: 180
objectives: Capire la differenza tra linguaggi compilati e interpretati | Compilare ed eseguire un programma C con gcc | Usare tipi, array, funzioni e stringhe in C | Capire i puntatori a grandi linee | Riconoscere un buffer overflow e come si evita | Scrivere una classe semplice in C++
---

Python è comodo perché nasconde i dettagli: la memoria si gestisce da sola, le liste crescono quando serve. **C** e **C++** mostrano invece come funziona davvero il computer: quanta memoria occupa ogni dato, dove si trova, cosa succede quando si sbaglia. Sono i linguaggi dei sistemi operativi, dei firmware e dei microcontrollori: gli sketch di Arduino delle prossime lezioni sono C++. A scuola li incontrerai; qui ne prendi le basi con lo sguardo di chi lavora su sistemi e sicurezza.

## Perché ti serve

Il kernel Linux, buona parte di Windows, i driver, i firmware degli apparati di rete e dei PLC sono scritti in C o C++. Molte delle vulnerabilità più gravi della storia (Lezione 39) nascono da errori di memoria tipici di questi linguaggi. Per programmare un microcontrollore, leggere un avviso di sicurezza su un «buffer overflow» o capire perché Python è più lento, ti servono queste basi.

## Spiegazione da zero

Python è **interpretato**: un programma (l'interprete) legge il tuo codice ed esegue le istruzioni mentre le legge. C e C++ sono **compilati**: un **compilatore** traduce tutto il codice, prima, in istruzioni macchina per quel processore, e produce un file eseguibile.

| | Python | C / C++ |
| --- | --- | --- |
| Esecuzione | interpretato | compilato in codice macchina |
| Tipi | decisi mentre il programma gira | dichiarati e controllati alla compilazione |
| Memoria | gestita automaticamente | gestita in buona parte da chi scrive il codice |
| Velocità | più lento | molto veloce |
| Errori di memoria | rari | frequenti e pericolosi |

Su Ubuntu il compilatore si installa con `sudo apt install build-essential`, che porta `gcc` (per C) e `g++` (per C++).

## Concetti fondamentali

### Il primo programma

```c
#include <stdio.h>

int main(void) {
    int pezzi = 12;
    double prezzo = 2.5;
    printf("Totale: %d pezzi, %.2f euro\n", pezzi, pezzi * prezzo);
    return 0;
}
```

```bash
gcc -Wall -Wextra -o ciao ciao.c
./ciao
```

- `#include <stdio.h>` include le dichiarazioni delle funzioni di input e output;
- `main` è il punto di partenza; `return 0` dice al sistema che è andato tutto bene (il codice di uscita della Lezione 43);
- ogni variabile ha un **tipo** dichiarato; le istruzioni finiscono con `;`, i blocchi stanno tra graffe;
- `printf` usa dei **segnaposto**: `%d` intero, `%f` decimale (`%.2f` con due cifre), `%s` stringa, `%c` carattere;
- `-Wall -Wextra` attiva gli avvisi del compilatore: leggili sempre, spesso segnalano errori veri.

### Tipi e dimensioni

| Tipo | Contiene | Dimensione tipica su un PC |
| --- | --- | --- |
| `char` | un carattere o un piccolo numero | 1 byte |
| `int` | intero | 4 byte |
| `long long` | intero grande | 8 byte |
| `double` | decimale | 8 byte |
| `bool` (da `stdbool.h`) | vero o falso | 1 byte |

Le dimensioni **non** sono uguali ovunque: su un microcontrollore a 8 bit come quello di Arduino UNO R3, un `int` occupa 2 byte e arriva solo a 32 767. `sizeof(tipo)` restituisce la dimensione. Attenzione anche alla divisione tra interi: `7 / 2` vale `3`; per avere `3.5` serve almeno un decimale, `(double)7 / 2`.

### Array e funzioni

```c
double media(const double valori[], int n) {
    double somma = 0.0;
    for (int i = 0; i < n; i++) {
        somma += valori[i];
    }
    return n > 0 ? somma / n : 0.0;
}
```

Un **array** in C ha una dimensione fissa e **non sa quanto è lungo**: per questo la funzione riceve anche `n`. Nessuno controlla che `i` resti dentro i limiti: leggere o scrivere `valori[10]` in un array di 4 elementi non dà un errore chiaro, ma accede alla memoria accanto. È l'origine di moltissimi bug e vulnerabilità.

### I puntatori, a grandi linee

Ogni variabile sta in memoria a un certo **indirizzo**. Un **puntatore** è una variabile che contiene un indirizzo.

```c
void scambia(int *a, int *b) {
    int tmp = *a;
    *a = *b;
    *b = tmp;
}

int x = 3, y = 7;
scambia(&x, &y);   /* ora x vale 7 e y vale 3 */
```

- `&x` è l'**indirizzo** di `x`;
- `int *a` dichiara un puntatore a un intero;
- `*a` è il valore che sta all'indirizzo contenuto in `a`.

In C gli argomenti delle funzioni sono **copie**: per far modificare una variabile a una funzione, le si passa il suo indirizzo. È anche così che funzionano array e stringhe: passarli a una funzione significa passare l'indirizzo del primo elemento.

### Stringhe e buffer overflow

In C una stringa è un array di `char` che termina con un carattere speciale, lo zero (`'\0'`). Nessuno controlla che il testo stia nello spazio riservato:

```c
char nome[8];
strcpy(nome, "Sebastiano Rossi");   /* 17 byte in uno spazio da 8! */
```

`strcpy` scrive oltre la fine dell'array e sovrascrive la memoria vicina: è un **buffer overflow**. Nel caso migliore il programma si blocca; nel peggiore un attaccante, scegliendo con cura il testo, riesce a far eseguire istruzioni sue. Le difese:

- usare funzioni che conoscono la dimensione dello spazio, come `snprintf(nome, sizeof nome, "%s", testo)`, che tronca invece di sforare;
- ascoltare gli avvisi del compilatore (gcc segnala questo caso);
- in fase di prova, compilare con `-fsanitize=address`, che ferma il programma al primo accesso fuori dai limiti e indica la riga;
- dove possibile, usare linguaggi o strumenti che gestiscono la memoria in modo sicuro: è uno dei motivi per cui molte organizzazioni spingono verso linguaggi con sicurezza della memoria, come Rust, per il software nuovo.

### C++: C con più strumenti

C++ è nato come estensione del C e aggiunge, tra molte cose, le **classi** (come in Python, Lezione 67) e una libreria standard ricca:

```cpp
#include <iostream>
#include <string>
#include <vector>

class Sensore {
public:
    explicit Sensore(std::string nome) : nome_(std::move(nome)) {}

    void aggiungi(double valore) { letture_.push_back(valore); }

    double media() const {
        if (letture_.empty()) return 0.0;
        double somma = 0.0;
        for (double v : letture_) somma += v;
        return somma / letture_.size();
    }

    const std::string& nome() const { return nome_; }

private:
    std::string nome_;
    std::vector<double> letture_;
};

int main() {
    Sensore s("Magazzino");
    for (double v : {21.5, 22.0, 23.4, 22.8}) {
        s.aggiungi(v);
    }
    std::cout << s.nome() << ": media " << s.media() << " gradi\n";
    return 0;
}
```

`std::string` e `std::vector` gestiscono da soli la propria memoria e la propria lunghezza: usandoli invece di array e `char[]` si eliminano molti errori. `public` e `private` dicono cosa è accessibile da fuori; `const` dopo un metodo promette che non modifica l'oggetto. Si compila con `g++ -Wall -Wextra -std=c++17 -o sensore media.cpp`.

## Esempi pratici

La media di un array in C, con la lunghezza calcolata dal compilatore:

```c
#include <stdio.h>

double media(const double valori[], int n) {
    double somma = 0.0;
    for (int i = 0; i < n; i++) {
        somma += valori[i];
    }
    return n > 0 ? somma / n : 0.0;
}

int main(void) {
    double temperature[] = {21.5, 22.0, 23.4, 22.8};
    int n = sizeof(temperature) / sizeof(temperature[0]);
    printf("Letture: %d, media: %.2f gradi\n", n, media(temperature, n));
    return 0;
}
```

`sizeof(temperature) / sizeof(temperature[0])` divide la dimensione dell'array (32 byte) per quella di un elemento (8 byte): 4 elementi. Funziona solo dove l'array è dichiarato, non dentro la funzione che lo riceve (lì c'è solo l'indirizzo): è il motivo del parametro `n`.

## Nella vita reale

::: vitareale
Molti degli avvisi di sicurezza su apparati di rete, telecamere e dispositivi industriali descrivono lo stesso problema: un campo di un pacchetto o di una pagina di configurazione copiato in un buffer di dimensione fissa senza controllare la lunghezza. Un tecnico che legge «stack-based buffer overflow nel servizio web di gestione, sfruttabile senza autenticazione» sa cosa significa: una richiesta costruita apposta può eseguire codice sull'apparato. Sa anche cosa fare: aggiornare il firmware con priorità, e nel frattempo togliere l'interfaccia di gestione dalla rete raggiungibile (Lezioni 49 e 52).
:::

## Schema riassuntivo

- C e C++ compilati (gcc, g++), Python interpretato; `build-essential`; compilare con `-Wall -Wextra`.
- `main`, tipi dichiarati, `;` e graffe; `printf` con `%d`, `%f`, `%s`, `%c`.
- Dimensioni dei tipi variabili tra piattaforme (`sizeof`); `7 / 2` = 3 tra interi.
- Array a dimensione fissa, senza lunghezza né controlli dei limiti: si passa anche `n`.
- Puntatori: `&x` indirizzo, `int *p` puntatore, `*p` valore puntato; argomenti passati per copia.
- Stringhe C terminate da `'\0'`; buffer overflow; difese: `snprintf`, avvisi, `-fsanitize=address`, linguaggi sicuri per la memoria.
- C++: classi, `public`/`private`, `std::string`, `std::vector`, `std::cout`.

## Esercizi guidati

::: esercizio divisione | Quanto vale?
In C, quanto valgono `7 / 2`, `7 % 2`, `7.0 / 2` e `(double)(7 / 2)`?
::: soluzione
`3` (divisione tra interi, si perde la parte decimale), `1` (il resto), `3.5` (un operando è decimale), `3.0` (la divisione intera avviene **prima** della conversione).
::: fine

::: esercizio puntatori | Leggi i puntatori
Dopo `int x = 5; int *p = &x; *p = 9;`, quanto vale `x`? E cosa contiene `p`?
::: soluzione
`x` vale 9: `*p = 9` scrive all'indirizzo contenuto in `p`, che è quello di `x`. `p` contiene l'indirizzo di `x` (un numero come `0x7ffe…`, diverso a ogni esecuzione).
::: fine

::: esercizio overflow | Dov'è il pericolo?
In un programma trovi `char codice[6]; scanf("%s", codice);`. Perché è pericoloso e come lo correggi?
::: soluzione
`scanf("%s", …)` legge una parola di **qualsiasi** lunghezza e la scrive in 6 byte: un codice più lungo di 5 caratteri (più il terminatore) sfora l'array. Si limita la lettura con `scanf("%5s", codice)`, oppure si legge una riga con `fgets(codice, sizeof codice, stdin)`, che non scrive mai oltre lo spazio indicato.
::: fine

## Esercizi autonomi

::: esercizio massimo | Il massimo di un array
Scrivi in C una funzione `double massimo(const double v[], int n)` e un `main` che stampi la temperatura massima tra cinque letture.
::: soluzione
```c
#include <stdio.h>

double massimo(const double v[], int n) {
    double m = v[0];
    for (int i = 1; i < n; i++) {
        if (v[i] > m) {
            m = v[i];
        }
    }
    return m;
}

int main(void) {
    double letture[] = {21.5, 24.1, 22.0, 23.4, 22.8};
    int n = sizeof(letture) / sizeof(letture[0]);
    printf("Massima: %.1f gradi\n", massimo(letture, n));
    return 0;
}
```
La funzione presuppone `n >= 1`: con un array vuoto `v[0]` non esisterebbe. In un programma vero, questa condizione si controlla o si documenta.
::: fine

::: esercizio minmax | Il sensore in C++
Aggiungi alla classe `Sensore` i metodi `minimo()` e `massimo()`, che restituiscono 0 se non ci sono letture.
::: suggerimento
`#include <algorithm>` offre `std::min_element` e `std::max_element`, che restituiscono un «iteratore»: il valore si legge con `*`.
::: soluzione
```cpp
double minimo() const {
    if (letture_.empty()) return 0.0;
    return *std::min_element(letture_.begin(), letture_.end());
}

double massimo() const {
    if (letture_.empty()) return 0.0;
    return *std::max_element(letture_.begin(), letture_.end());
}
```
Ricorda `#include <algorithm>` in cima al file.
::: fine

## Laboratorio

Obiettivo: compilare, eseguire, rompere e riparare programmi C e C++ nella VM Ubuntu. Tempo: 120 minuti in due sessioni.

**Parte 1 — l'ambiente (15 minuti).** `sudo apt install build-essential`, poi `gcc --version` e `g++ --version`.

**Parte 2 — C (45 minuti).**

1. Scrivi, compila ed esegui il primo programma e quello della media.
2. Scrivi il programma `scambia.c` con la funzione dei concetti fondamentali e un `main` che stampi i valori prima e dopo, più l'indirizzo di `x` con `printf("%p\n", (void *)&x)`. Eseguilo due volte: l'indirizzo cambia? (È una protezione del sistema operativo, chiamata ASLR, che rende più difficili gli attacchi.)
3. Togli il `&` nella chiamata a `scambia`: cosa dice il compilatore? Leggi il messaggio, poi rimettilo.
4. Scrivi l'esercizio autonomo «Il massimo di un array».

**Parte 3 — il buffer overflow (30 minuti).**

5. Scrivi il programma con `strcpy` dei concetti fondamentali. Compila con `-Wall -Wextra` e leggi l'avviso. Eseguilo: cosa succede?
6. Ricompila con `gcc -Wall -fsanitize=address -g -o overflow overflow.c` ed esegui: in quale riga indica il problema?
7. Correggi con `snprintf` e verifica che il nome venga troncato a 7 caratteri.

**Parte 4 — C++ (30 minuti).**

8. Compila ed esegui la classe `Sensore`, poi aggiungi `minimo()` e `massimo()`.
9. Confronta con la classe Python della Lezione 67: scrivi negli **Appunti** tre differenze che hai notato.

::: esercizio lab-c | Le domande del laboratorio
Rispondi: cosa ha detto il compilatore al punto 3? Cosa ha mostrato AddressSanitizer al punto 6?
::: soluzione
Al punto 3 gcc segnala che si passa un intero dove la funzione si aspetta un puntatore (un messaggio come «passing argument 1 of 'scambia' makes pointer from integer without a cast»). Le versioni recenti di gcc lo trattano come un errore e non producono l'eseguibile; quelle più vecchie davano solo un avviso, e il programma sarebbe quasi certamente andato in crash. Al punto 6 AddressSanitizer interrompe il programma con un errore `stack-buffer-overflow`, indica che è avvenuta una scrittura di 17 byte e la riga di `overflow.c` con `strcpy`. È lo strumento che si usa nelle prove per trovare questi errori prima che lo faccia qualcun altro.
::: fine

## Verifica finale

::: quiz l68

## Collegamenti

- Argomento: [C e C++](#/topic/D16).
- Prima: [Python: basi](#/lesson/l07), [minacce e vulnerabilità](#/lesson/l39), [programmazione a oggetti](#/lesson/l67).
- Dopo: [elettronica digitale e microcontrollori](#/lesson/l69).
