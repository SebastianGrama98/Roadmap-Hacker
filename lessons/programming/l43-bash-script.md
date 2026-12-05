---
id: l43
order: 43
title: Script Bash: automatizzare il lavoro sul server
category: C
topics: C27
level: 2
minutes: 210
objectives: Scrivere ed eseguire uno script con shebang e permessi | Usare variabili, argomenti e codici di uscita | Scrivere condizioni con if e case e cicli con for e while | Evitare gli errori classici con le virgolette e set -euo pipefail | Leggere un file riga per riga | Automatizzare backup e controlli pianificandoli
---

Nella Lezione 17 hai scritto i primi script in PowerShell, e da mesi scrivi Python. Oggi impari la terza lingua dell'automazione: **Bash**, la shell di Linux. Uno script Bash è un file con i comandi che già conosci, più variabili, condizioni e cicli. È lo strumento più rapido per automatizzare un server: backup, controlli, piccole manutenzioni.

## Perché ti serve

Ogni server Linux ha Bash, e ogni sistemista ne legge e ne scrive. Quando un'attività si ripete (il backup di ogni notte, il controllo dello spazio, la creazione di dieci utenti) uno script la rende veloce, uguale ogni volta e documentata. In più, molti script che troverai al lavoro sono già scritti: devi saperli leggere prima di modificarli.

## Spiegazione da zero

Uno script è un file di testo:

```bash
#!/usr/bin/env bash
# Saluta l'utente e mostra qualche informazione
nome="${1:-ospite}"
echo "Ciao, $nome!"
echo "Oggi è $(date +%A) e sono le $(date +%H:%M)."
echo "Sei su $(hostname), collegato come $(whoami)."
```

- La prima riga, lo **shebang** (`#!`), dice quale programma deve eseguire il file.
- Le righe con `#` sono commenti.
- Per eseguirlo: `chmod +x saluta.sh` (Lezione 8) e poi `./saluta.sh` oppure `./saluta.sh Seba`. Il `./` serve perché la cartella corrente non è tra quelle in cui Linux cerca i comandi.

Python resta migliore per logica complessa e dati strutturati; Bash è imbattibile per **mettere in fila comandi di sistema**. Regola pratica: se lo script supera un centinaio di righe o deve elaborare dati complicati, passa a Python (Lezione 44).

## Concetti fondamentali

### Variabili e virgolette

```bash
nome="Seba"
cartella="/srv/backup"
echo "Ciao $nome, i backup sono in $cartella"
oggi=$(date +%F)
```

- **Nessuno spazio** intorno all'uguale: `nome = "Seba"` è un errore (Bash cerca un comando chiamato `nome`).
- `$(comando)` inserisce l'output di un comando.
- Le virgolette doppie permettono di usare le variabili dentro; quelle singole no: `'$nome'` resta letteralmente `$nome`.

La regola che evita metà dei problemi: **metti sempre le variabili tra virgolette doppie**. Con un file chiamato `relazione finale.txt`, `ls $f` cerca due file, `relazione` e `finale.txt`; `ls "$f"` cerca quello giusto.

### Argomenti e valori predefiniti

| Scrittura | Significato |
| --- | --- |
| `$1`, `$2`… | primo, secondo argomento |
| `$#` | numero di argomenti |
| `"$@"` | tutti gli argomenti, ciascuno intatto |
| `$0` | nome dello script |
| `${1:-ospite}` | il primo argomento, o `ospite` se manca |
| `${1:?messaggio}` | il primo argomento, o esce con errore se manca |

### Codici di uscita

Ogni comando termina con un **codice**: `0` significa successo, qualsiasi altro numero è un errore. L'ultimo codice è in `$?`. Gli script comunicano allo stesso modo, con `exit 0` o `exit 1`. Per questo puoi concatenare: `comando1 && comando2` esegue il secondo solo se il primo riesce; `comando1 || comando2` solo se fallisce.

### Condizioni

```bash
if [[ -f "/etc/nginx/nginx.conf" ]]; then
    echo "nginx è configurato"
elif [[ -d "/etc/nginx" ]]; then
    echo "c'è la cartella ma non il file"
else
    echo "nginx non c'è"
fi
```

| Test | Vero se |
| --- | --- |
| `-f file` / `-d cartella` / `-e percorso` | esiste un file / una cartella / qualcosa |
| `-z "$x"` / `-n "$x"` | la stringa è vuota / non è vuota |
| `"$a" == "$b"` / `!=` | stringhe uguali / diverse |
| `$a -eq $b`, `-ne`, `-lt`, `-le`, `-gt`, `-ge` | confronti tra numeri |
| `(( a >= b ))` | confronto numerico in stile matematico |
| `"$x" =~ ^[0-9]+$` | la stringa corrisponde all'espressione regolare |

Puoi mettere un comando direttamente dopo `if`: `if systemctl is-active --quiet nginx; then …` usa il suo codice di uscita.

Il `case` sceglie tra molti valori:

```bash
case "$reparto" in
    contabilita|magazzino) echo "reparto noto" ;;
    *) echo "reparto sconosciuto" ;;
esac
```

### Cicli

```bash
for s in ssh nginx cron; do
    echo "Controllo $s"
done

for f in /var/log/*.log; do
    echo "$f: $(wc -l < "$f") righe"
done

while read -r riga; do
    echo "Letto: $riga"
done < elenco.txt
```

`while read -r` legge un file **riga per riga**; con `IFS=,` divide ogni riga in campi separati da virgole. I calcoli si fanno con `$(( ))`: `totale=$((totale + 1))`. Nota che Bash conosce solo numeri interi: `$((7 / 2))` dà `3`.

### Funzioni

```bash
log() {
    echo "$(date '+%F %T') $*" | tee -a /var/tmp/script.log
}
log "Inizio backup"
```

### La rete di sicurezza: `set -euo pipefail`

Di serie, Bash **continua** anche dopo un errore. In uno script che cancella file è pericoloso. All'inizio degli script metti:

```bash
set -euo pipefail
```

- `-e`: esce al primo comando che fallisce;
- `-u`: errore se usi una variabile mai definita (un nome scritto male non diventa una stringa vuota);
- `-o pipefail`: una catena `a | b` fallisce se fallisce uno qualsiasi dei comandi.

Il caso da manuale: `rm -rf "$cartella/"*` con `cartella` scritta male. Senza `-u` diventa `rm -rf /*`. Con `-u` lo script si ferma.

### Messaggi d'errore e verifica

I messaggi d'errore vanno sull'**errore standard** con `>&2`, così non si mescolano all'output normale. Prima di usare uno script: `bash -n script.sh` controlla la sintassi senza eseguirlo, e **ShellCheck** (`sudo apt install shellcheck`, poi `shellcheck script.sh`) segnala gli errori tipici, come le virgolette mancanti.

## Esempi pratici

Un controllo dello spazio su disco, con argomento, verifica dell'input e codice di uscita:

```bash
#!/usr/bin/env bash
# Avvisa se una partizione supera la soglia (default 80%)
set -euo pipefail

soglia="${1:-80}"

if ! [[ "$soglia" =~ ^[0-9]+$ ]]; then
    echo "Uso: $0 [soglia-percentuale]" >&2
    exit 2
fi

problemi=0
while read -r uso punto; do
    uso="${uso%\%}"
    if (( uso >= soglia )); then
        echo "ATTENZIONE: $punto è al ${uso}%"
        problemi=$((problemi + 1))
    fi
done < <(df --output=pcent,target -x tmpfs -x devtmpfs | tail -n +2)

if (( problemi == 0 )); then
    echo "Tutto ok: nessuna partizione oltre la soglia del ${soglia}%."
fi
exit "$problemi"
```

Cose nuove: `${uso%\%}` toglie il simbolo `%` finale dal valore; `< <(comando)` passa l'output di un comando al ciclo `while`; il codice di uscita è il numero di partizioni oltre la soglia, utile se un altro programma lo richiama.

Un backup con rotazione, che tiene solo gli ultimi N archivi:

```bash
#!/usr/bin/env bash
# Backup di una cartella con rotazione: tiene gli ultimi N archivi
set -euo pipefail

sorgente="${1:?Uso: $0 cartella [destinazione] [quanti-tenere]}"
destinazione="${2:-/srv/backup}"
tenere="${3:-7}"

if [[ ! -d "$sorgente" ]]; then
    echo "Errore: $sorgente non è una cartella" >&2
    exit 1
fi

mkdir -p "$destinazione"
nome="$(basename "$sorgente")"
archivio="$destinazione/$nome-$(date +%F-%H%M%S).tar.gz"

tar -czf "$archivio" -C "$(dirname "$sorgente")" "$nome"
echo "Creato $archivio ($(du -h "$archivio" | cut -f1))"

# Rotazione: elenca dal più recente e cancella dal numero tenere+1 in poi
ls -1t "$destinazione/$nome"-*.tar.gz | tail -n +"$((tenere + 1))" | while read -r vecchio; do
    echo "Cancello $vecchio"
    rm -- "$vecchio"
done
```

Si usa così: `sudo ./backup.sh /var/www/html /srv/backup 7`.

## Nella vita reale

::: vitareale
In un'azienda di logistica un tecnico eredita un vecchio script di pulizia che cancella i file temporanei di un'applicazione. Senza `set -u` e senza virgolette, la riga è `rm -rf $DIR_TEMP/*`. Un giorno, dopo una migrazione, la variabile `DIR_TEMP` non viene più impostata: lo script cancella il contenuto della radice del server, finché i permessi glielo permettono. Il server si ferma e si riparte dal backup. Il tecnico riscrive lo script con `set -euo pipefail`, le virgolette, un controllo che la cartella esista e non sia vuota, e una prova a secco con `echo` prima di ogni `rm`.
:::

## Schema riassuntivo

- Shebang `#!/usr/bin/env bash`, `chmod +x`, `./script.sh`.
- Variabili senza spazi intorno a `=`; **sempre tra virgolette doppie**; `$(comando)`.
- Argomenti: `$1`, `$#`, `"$@"`, `${1:-default}`, `${1:?errore}`.
- Codici di uscita: 0 = successo; `$?`; `exit n`; `&&` e `||`.
- `if [[ … ]]`, test `-f -d -z -n`, confronti numerici `-eq -gt` o `(( ))`; `case`.
- `for x in …`, `while read -r` con `IFS=,`; `$(( ))` solo interi.
- `set -euo pipefail`; errori su `>&2`; `bash -n` e ShellCheck.

## Esercizi guidati

::: esercizio spazi | Trova gli errori
Cosa c'è di sbagliato? `cartella = /srv/backup` e poi `if [ -d $cartella ] then echo ok fi`.
::: soluzione
Gli spazi intorno all'uguale: va scritto `cartella=/srv/backup`. Nell'`if` mancano i punti e virgola (o gli a capo) prima di `then` e di `fi`, e la variabile va tra virgolette: `if [[ -d "$cartella" ]]; then echo ok; fi`.
::: fine

::: esercizio codici | Cosa stampa?
`ls /nonesiste 2>/dev/null; echo "codice: $?"` e poi `mkdir -p /tmp/prova && echo "creata" || echo "errore"`.
::: soluzione
Il primo stampa `codice: 2` (o un altro numero diverso da 0): `ls` non trova la cartella e l'errore è nascosto da `2>/dev/null`, ma il codice resta. Il secondo stampa `creata`: `mkdir -p` riesce (anche se la cartella esiste già) e quindi viene eseguito il comando dopo `&&`.
::: fine

::: esercizio ciclo | Il ciclo dei servizi
Scrivi uno script che, per `ssh`, `nginx` e `cron`, stampi `OK` o `FERMO` accanto al nome.
::: soluzione
```bash
#!/usr/bin/env bash
# Controlla che i servizi indicati siano attivi
servizi=("ssh" "nginx" "cron")
for s in "${servizi[@]}"; do
    if systemctl is-active --quiet "$s"; then
        echo "OK      $s"
    else
        echo "FERMO   $s"
    fi
done
```
`servizi=(…)` è un **array**; `"${servizi[@]}"` lo scorre elemento per elemento. `--quiet` fa sì che `systemctl` non scriva nulla e risponda solo con il codice di uscita.
::: fine

## Esercizi autonomi

::: esercizio csv | Utenti da un CSV
Hai un file `utenti.csv` con intestazione `nome,reparto` e righe come `mrossi,contabilita`. Scrivi uno script che, **senza eseguire nulla**, stampi i comandi per creare ogni utente e aggiungerlo al gruppo del reparto, saltando righe vuote o che iniziano con `#` e segnalando reparti sconosciuti.
::: suggerimento
`tail -n +2` salta l'intestazione; `while IFS=, read -r nome reparto`; `continue` salta un giro del ciclo.
::: soluzione
```bash
#!/usr/bin/env bash
# Legge un CSV nome,reparto e mostra i comandi da eseguire (prova a secco)
set -euo pipefail
file="${1:?Uso: $0 file.csv}"

tail -n +2 "$file" | while IFS=, read -r nome reparto; do
    [[ -z "$nome" || "$nome" == \#* ]] && continue
    case "$reparto" in
        contabilita|magazzino)
            echo "sudo useradd -m -s /bin/bash $nome"
            echo "sudo usermod -aG $reparto $nome" ;;
        *)
            echo "Reparto sconosciuto per $nome: $reparto" >&2 ;;
    esac
done
```
La **prova a secco** (stampare i comandi invece di eseguirli) è una buona abitudine: controlli l'elenco e solo dopo lo esegui, per esempio con `./crea-utenti.sh utenti.csv | bash`.
::: fine

::: esercizio pericolo | Rendi sicura la pulizia
Riscrivi in modo sicuro: `rm -rf $TEMP/*`.
::: soluzione
```bash
#!/usr/bin/env bash
set -euo pipefail
temp="${1:?Uso: $0 cartella-temporanea}"
if [[ ! -d "$temp" || "$temp" == "/" ]]; then
    echo "Cartella non valida: $temp" >&2
    exit 1
fi
find "$temp" -mindepth 1 -mtime +7 -print -delete
```
`set -u` e `${1:?}` impediscono la variabile vuota; il controllo esclude la radice e cartelle inesistenti; `find … -mtime +7` cancella solo i file più vecchi di sette giorni e con `-print` mostra cosa cancella. Prima di usarlo davvero, prova senza `-delete`.
::: fine

## Laboratorio

Obiettivo: una cartella `~/bin` con tre script verificati e pianificati sul server `srv-lab`. Tempo: 150 minuti in due sessioni.

**Parte 1 — preparazione (15 minuti).**

1. `mkdir -p ~/bin` e installa ShellCheck: `sudo apt install shellcheck`.
2. Su Ubuntu, se `~/bin` esiste quando accedi, viene aggiunta al percorso dei comandi: esci e rientra, poi `echo "$PATH"`.

**Parte 2 — i primi script (40 minuti).**

3. Scrivi `saluta.sh`, rendilo eseguibile e provalo con e senza argomento.
4. Scrivi `servizi.sh` dagli esercizi guidati e provalo. Ferma nginx e riprova.
5. Passa entrambi a `shellcheck`: correggi ogni avviso, cercando sul sito di ShellCheck il codice `SC…` che ti mostra.

**Parte 3 — controllo disco e backup (50 minuti).**

6. Scrivi `controlla-disco.sh`. Provalo con soglia `80`, poi con soglia `1` (tutto risulta pieno), poi con `abc`. Dopo ogni prova guarda `echo $?`.
7. Scrivi `backup.sh`. Eseguilo cinque volte di seguito su `/var/www/html` tenendone `3`: alla fine in `/srv/backup` ci devono essere tre archivi.
8. Prova gli errori: senza argomenti, con una cartella che non esiste.

**Parte 4 — pianificazione (30 minuti).**

9. Con `sudo crontab -e` pianifica il backup ogni notte alle 2:30 e il controllo del disco ogni ora, salvando l'output in un file di log:

```text
30 2 * * * /home/seba/bin/backup.sh /var/www/html /srv/backup 7 >> /var/log/backup-lab.log 2>&1
0 * * * * /home/seba/bin/controlla-disco.sh 85 >> /var/log/disco-lab.log 2>&1
```

10. Per non aspettare la notte, aggiungi temporaneamente una riga che esegue il backup ogni minuto (`* * * * *`), controlla il log dopo due minuti, poi toglila.

**Parte 5 — portfolio (15 minuti).** Metti i tre script in un repository Git (Lezione 29) con un README che spiega cosa fa ognuno, come si usa e come si pianifica. Nessun dato reale, nessuna password.

::: esercizio lab-bash | Le domande del laboratorio
Rispondi: perché nel crontab c'è `2>&1` dopo il nome del file di log? Perché nel crontab si scrive il percorso completo dello script?
::: soluzione
`>> file` aggiunge al file l'output normale; `2>&1` manda **anche gli errori** nello stesso posto, altrimenti andrebbero persi e non sapresti perché il backup è fallito. Il percorso completo serve perché cron esegue i comandi con un ambiente minimo, con un `PATH` ridotto e senza la tua cartella `~/bin`.
::: fine

## Verifica finale

::: quiz l43

## Collegamenti

- Argomento: [Bash: script](#/topic/C27).
- Prima: [file, testo e pipe](#/lesson/l05), [script PowerShell](#/lesson/l17), [systemd e cron](#/lesson/l40), [Ubuntu Server](#/lesson/l42).
- Dopo: [Python per l'automazione](#/lesson/l44).
