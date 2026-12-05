---
id: l51
order: 51
title: Docker: servizi in container
category: I
topics: I03
level: 2
minutes: 210
objectives: Spiegare la differenza tra container e macchina virtuale | Avviare, ispezionare e fermare container | Conservare i dati con volumi e cartelle collegate | Costruire un'immagine con un Dockerfile | Descrivere più servizi con Docker Compose | Pubblicare le porte senza aggirare il firewall
---

Hai installato nginx sul server con `apt`, l'hai configurato, l'hai protetto. Funziona, ma se domani vuoi una seconda applicazione che richiede una versione diversa di Python, o vuoi spostare tutto su un altro server, ricominci da capo. I **container** risolvono questo problema: impacchettano un'applicazione con tutto ciò che le serve, e la fanno girare uguale ovunque. Docker è lo strumento con cui la maggior parte delle persone li usa.

## Perché ti serve

I container sono ovunque: nelle aziende che sviluppano software, nei servizi cloud, nei NAS di casa e nei piccoli server degli uffici, dove molte applicazioni si installano ormai solo così. Un sistemista junior che sa avviare un servizio in container, conservarne i dati e leggerne i log è subito utile. Docker è anche la porta d'ingresso a strumenti più grandi, come Kubernetes.

## Spiegazione da zero

Una **macchina virtuale** (Lezione 1) simula un computer intero, con il suo sistema operativo: pesante, ma completamente separata. Un **container** condivide il kernel del sistema che lo ospita e isola solo l'applicazione con le sue librerie: parte in un secondo e occupa poco.

| | Macchina virtuale | Container |
| --- | --- | --- |
| Contiene | un sistema operativo intero | un'applicazione e le sue librerie |
| Avvio | minuti | secondi |
| Dimensione | gigabyte | spesso decine o centinaia di megabyte |
| Isolamento | molto forte | buono, ma il kernel è condiviso |

Tre parole da sapere:

- un'**immagine** è il modello, in sola lettura (per esempio `nginx:stable`);
- un **container** è un'istanza in esecuzione di un'immagine: da una stessa immagine puoi avviarne molti;
- un **registro** è il magazzino da cui si scaricano le immagini; il più usato è Docker Hub.

## Concetti fondamentali

### Installazione

Su Ubuntu si segue la guida ufficiale, [docs.docker.com/engine/install/ubuntu](https://docs.docker.com/engine/install/ubuntu/), con il metodo del repository `apt`: installa Docker Engine e il plugin di Docker Compose. Verifica con `sudo docker run hello-world`.

::: attenzione Il gruppo docker
Per usare `docker` senza `sudo` si aggiunge l'utente al gruppo `docker`. La documentazione ufficiale avverte che questo gruppo dà privilegi **equivalenti a root**: chi può avviare container può accedere a tutto il sistema. In laboratorio va bene; in azienda si decide con attenzione chi ci entra.
:::

### I comandi di ogni giorno

| Comando | Cosa fa |
| --- | --- |
| `docker run -d --name web -p 8080:80 nginx:stable` | avvia un container in background, con nome, porta 8080 dell'host verso la 80 del container |
| `docker ps` / `docker ps -a` | i container in esecuzione / tutti, anche fermi |
| `docker logs -f web` | i log del container, in tempo reale |
| `docker exec -it web sh` | apre una shell dentro il container |
| `docker stop web` / `docker start web` | ferma / riavvia |
| `docker rm web` | cancella il container (deve essere fermo) |
| `docker images` / `docker pull nginx:stable` | le immagini scaricate / scaricarne una |
| `docker system df` | quanto spazio occupa Docker |

Il **tag** dopo i due punti (`:stable`, `:1.27`) indica la versione. Senza tag, Docker usa `latest`, che cambia nel tempo: in produzione si indica sempre una versione precisa.

### I dati: volumi e cartelle collegate

Un container è **usa e getta**: se lo cancelli, tutto ciò che ha scritto al suo interno sparisce. I dati che devono sopravvivere vanno fuori:

- un **volume**, gestito da Docker: `-v dati_app:/var/lib/app`;
- una **cartella collegata** (*bind mount*) del server: `-v /srv/sito:/usr/share/nginx/html:ro` (il `:ro` la rende di sola lettura per il container).

Regola pratica: ogni volta che avvii un servizio in container, chiediti «dove sono i suoi dati?» e mettili nel **backup** (Lezione 42).

### Il Dockerfile: costruire un'immagine

Un Dockerfile è la ricetta di un'immagine:

```dockerfile
FROM python:3.13-slim
WORKDIR /app
COPY app.py .
RUN useradd --create-home appuser
USER appuser
EXPOSE 8000
CMD ["python", "app.py"]
```

Riga per riga: parti dall'immagine ufficiale di Python in versione ridotta; lavora nella cartella `/app`; copia il programma; crea un utente non privilegiato e usalo (mai root senza motivo, come per i servizi della Lezione 40); documenta la porta; indica il comando di avvio. Si costruisce con `docker build -t mia-app:1.0 .`.

### Docker Compose: più servizi in un file

Con Compose descrivi in un file `compose.yaml` tutti i servizi di un'applicazione, e li gestisci insieme:

```yaml
services:
  web:
    image: nginx:stable
    ports:
      - "8080:80"
    volumes:
      - ./sito:/usr/share/nginx/html:ro
    restart: unless-stopped

  app:
    build: ./app
    ports:
      - "127.0.0.1:8090:8000"
    environment:
      MESSAGGIO: "Ciao da srv-lab"
    restart: unless-stopped
```

| Comando | Cosa fa |
| --- | --- |
| `docker compose up -d` | crea e avvia tutti i servizi |
| `docker compose ps` | il loro stato |
| `docker compose logs -f app` | i log di un servizio |
| `docker compose down` | ferma e cancella i container (i volumi restano) |
| `docker compose pull` e poi `up -d` | aggiorna alle nuove versioni delle immagini |

`restart: unless-stopped` fa ripartire il servizio dopo un errore o un riavvio del server. I servizi dello stesso file si trovano tra loro **per nome**: dal container `app`, il server web si raggiunge come `http://web`.

### Container e firewall

Una sorpresa che coglie molti: quando pubblichi una porta con `-p 8080:80`, Docker scrive le proprie regole nel firewall del kernel, e il traffico verso quella porta **non passa dalle regole di ufw**. La porta è raggiungibile dalla rete anche se ufw non la consente. La documentazione di Docker lo segnala espressamente. Le difese:

- pubblicare sull'indirizzo locale, `-p 127.0.0.1:8090:8000`, quando il servizio deve essere raggiunto solo dal server stesso (per esempio da un nginx che fa da intermediario);
- controllare sempre dall'**esterno** quali porte rispondono davvero, invece di fidarsi della configurazione.

## Esempi pratici

Il metodo quando un container «non va»:

```bash
docker ps -a
docker logs --tail 50 app
docker inspect app --format '{{.State.Status}} {{.State.ExitCode}}'
docker exec -it app sh
```

1. È in esecuzione o è uscito? Con quale codice?
2. Cosa dicono i log? Spesso l'errore è lì: variabile mancante, porta occupata, permessi sulla cartella collegata.
3. Se gira ma non risponde, entra e guarda da dentro (processi, file, configurazione).
4. Dall'host: la porta è pubblicata (`docker ps` mostra la colonna *PORTS*) e in ascolto (`ss -tlnp`)?

## Nella vita reale

::: vitareale
Un piccolo studio professionale usa un gestionale web in container su un server Linux. Dopo un aggiornamento del sistema, il tecnico ricrea i container con `docker compose down` e `up -d`: il servizio riparte, ma **vuoto**, senza un solo cliente. Il file Compose era stato scritto in fretta, senza volume per il database: i dati vivevano dentro il container, e sono spariti con lui. Fortunatamente c'era un'esportazione notturna del database, fatta da uno script separato: si perde mezza giornata di lavoro, non anni. La correzione: volume dedicato per il database, inserito nel backup, e una prova di ripristino.
:::

## Schema riassuntivo

- Container: applicazione + librerie, kernel condiviso, avvio in secondi. VM: sistema intero.
- Immagine (modello), container (istanza), registro (Docker Hub). Tag espliciti, non `latest` in produzione.
- `run -d --name -p`, `ps -a`, `logs -f`, `exec -it … sh`, `stop`, `start`, `rm`, `images`, `pull`, `system df`.
- Dati fuori dal container: volumi o cartelle collegate (`:ro` se basta leggere); nel backup.
- Dockerfile: `FROM`, `WORKDIR`, `COPY`, `RUN`, `USER` non root, `EXPOSE`, `CMD`; `docker build -t nome:versione .`.
- Compose: `compose.yaml`, `up -d`, `ps`, `logs`, `down`, `pull`; `restart: unless-stopped`; servizi raggiungibili per nome.
- Le porte pubblicate da Docker aggirano ufw: `127.0.0.1:` quando basta l'accesso locale, verifica dall'esterno.
- Gruppo `docker` = privilegi da root.

## Esercizi guidati

::: esercizio porte | Leggi la porta
Cosa significano `-p 8080:80`, `-p 127.0.0.1:5432:5432` e `-p 443:8443`?
::: soluzione
`8080:80`: la porta 8080 del server, su tutte le interfacce, porta alla 80 del container. `127.0.0.1:5432:5432`: la porta 5432 è raggiungibile **solo dal server stesso**, non dalla rete (tipico per un database). `443:8443`: la 443 del server porta alla 8443 del container. La regola è sempre `host:container`.
::: fine

::: esercizio dati | Dove sono i dati?
Avvii un database con `docker run -d --name db postgres:17` senza `-v`. Lo usi per un mese, poi lo cancelli e lo ricrei con un'immagine aggiornata. Cosa trovi?
::: soluzione
Un database vuoto: i dati erano scritti **dentro** il container, e sono stati cancellati con lui. Andava avviato con un volume collegato alla cartella dei dati del database (per l'immagine ufficiale di PostgreSQL, la documentazione dell'immagine indica quale), e quel volume andava incluso nel backup.
::: fine

::: esercizio latest | Perché non latest?
Un collega usa `image: nginx:latest` in produzione. Cosa può succedere al prossimo `docker compose pull`?
::: soluzione
`latest` indica l'ultima versione pubblicata, che cambia nel tempo: un aggiornamento importante può arrivare senza che nessuno l'abbia deciso o provato, e cambiare il comportamento del servizio. Con un tag preciso, l'aggiornamento è una scelta: cambi il tag, provi, poi aggiorni.
::: fine

## Esercizi autonomi

::: esercizio uscito | Il container che si ferma
`docker ps` non mostra il container `app`, `docker ps -a` lo mostra con stato *Exited (1)*. Come procedi?
::: soluzione
`docker logs app` per leggere l'errore che l'ha fatto uscire: codice 1 indica un errore dell'applicazione. Cause tipiche: una variabile d'ambiente mancante, un file di configurazione non trovato nella cartella collegata, permessi sbagliati su un volume, la porta già usata da un altro processo. Corretta la causa, `docker start app` (o `docker compose up -d`) e di nuovo i log.
::: fine

::: esercizio ufw-docker | La porta che non doveva essere aperta
Sul server ufw consente solo SSH e la 80. Hai avviato un container con `-p 8080:80` e un collega ti dice che dal suo PC la porta 8080 risponde. Com'è possibile e cosa fai?
::: soluzione
Le porte pubblicate da Docker non passano dalle regole di ufw: Docker gestisce il traffico verso i container con regole proprie del firewall del kernel. Se il servizio non deve essere raggiungibile dalla rete, lo ripubblichi su `127.0.0.1:8080:80` e, se serve, lo rendi accessibile tramite il nginx del server (che fa da intermediario sulla porta 80, già controllata). Poi verifichi dall'esterno che la 8080 non risponda più.
::: fine

## Laboratorio

Obiettivo: servizi in container su `srv-lab`, con dati persistenti, un'immagine tua e Compose. Tempo: 150 minuti in due sessioni. Lavora via SSH dal PC.

**Parte 1 — installazione e primi container (35 minuti).**

1. Installa Docker seguendo la guida ufficiale per Ubuntu e verifica con `sudo docker run hello-world`. Leggi il messaggio: spiega cosa è appena successo.
2. Aggiungi il tuo utente al gruppo `docker` (`sudo usermod -aG docker $USER`), esci e rientra.
3. `docker run -d --name prova -p 8080:80 nginx:stable`, poi `curl http://localhost:8080`.
4. Prova `docker ps`, `docker logs prova`, `docker exec -it prova sh` (dentro: `ls /usr/share/nginx/html`, poi `exit`), `docker stop prova`, `docker rm prova`.

**Parte 2 — la sorpresa del firewall (20 minuti).**

5. Riavvia il container della Parte 1. Nella rete `LabServer` aggiungi un inoltro: porta host `8080` → `192.168.60.10:8080`.
6. Dal PC apri `http://localhost:8080`: la pagina risponde, anche se in `sudo ufw status` la 8080 non compare. Hai verificato con i tuoi occhi il comportamento descritto nei concetti fondamentali.
7. Cancella il container e ricrealo con `-p 127.0.0.1:8080:80`: dal PC non risponde più, dal server sì (`curl http://localhost:8080`). Cancellalo.

**Parte 3 — la tua immagine (30 minuti).**

8. Crea la cartella `~/lab-docker/app` con il file `app.py`:

```python
"""Piccola app web per il laboratorio Docker: risponde con un messaggio e il nome del container."""
import os
import socket
from http.server import BaseHTTPRequestHandler, HTTPServer

MESSAGGIO = os.environ.get("MESSAGGIO", "Ciao dal container")


class Gestore(BaseHTTPRequestHandler):
    def do_GET(self):
        testo = f"{MESSAGGIO}\nContainer: {socket.gethostname()}\n"
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        self.wfile.write(testo.encode("utf-8"))


if __name__ == "__main__":
    print("In ascolto sulla porta 8000", flush=True)
    HTTPServer(("0.0.0.0", 8000), Gestore).serve_forever()
```

9. Accanto, il `Dockerfile` dei concetti fondamentali. Costruisci con `docker build -t lab-app:1.0 ~/lab-docker/app` e avvia con `docker run -d --name app -e MESSAGGIO="Prova" -p 127.0.0.1:8090:8000 lab-app:1.0`. Prova con `curl http://localhost:8090` e controlla con `docker exec app whoami` che non giri come root. Poi cancella il container.

**Parte 4 — Compose (40 minuti).**

10. In `~/lab-docker` crea la cartella `sito` con un `index.html` e il file `compose.yaml` dei concetti fondamentali.
11. `docker compose up -d`, `docker compose ps`, prova le due porte con `curl`.
12. Dimostra la persistenza: modifica `sito/index.html` e ricarica (cambia subito, è una cartella collegata); poi `docker compose down` e `up -d`: la pagina modificata c'è ancora.
13. Dal container `app`, raggiungi `web` per nome: `docker compose exec app python -c "import urllib.request; print(urllib.request.urlopen('http://web').status)"`.
14. Riavvia il server e controlla che i servizi ripartano da soli.

**Parte 5 — documentazione (25 minuti).** Aggiungi al progetto P09 una sezione «Servizi in container»: schema, porte e perché alcune sono solo locali, dove sono i dati e come entrano nel backup, come si aggiorna. Il `compose.yaml` e il `Dockerfile` vanno nel repository; segreti e password, se in futuro serviranno, vanno in un file `.env` escluso con `.gitignore` (Lezione 47).

::: esercizio lab-docker | Le domande del laboratorio
Rispondi: cosa hai visto al punto 13 e perché funziona? Perché al punto 12 la pagina modificata sopravvive al `down`?
::: soluzione
Al punto 13 viene stampato `200`: Compose crea una rete per i servizi del progetto con un DNS interno, e ogni servizio è raggiungibile con il proprio nome. Al punto 12 la pagina sta in una **cartella del server** collegata al container, non dentro il container: `down` cancella i container, non i file dell'host (e neppure i volumi, a meno di chiederlo esplicitamente con `down -v`).
::: fine

## Verifica finale

::: quiz l51

## Collegamenti

- Argomento: [Docker](#/topic/I03). Progetto: [P09 · Piccolo server personale](#/project/P09).
- Prima: [macchine virtuali](#/lesson/l01), [systemd](#/lesson/l40), [Ubuntu Server](#/lesson/l42), [Python per l'automazione](#/lesson/l44).
- Dopo: [reti aziendali, cloud e amministrazione remota](#/lesson/l52).
