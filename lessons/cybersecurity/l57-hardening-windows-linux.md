---
id: l57
order: 57
title: Hardening: rafforzare Windows e Linux
category: F
topics: F11
level: 2
minutes: 150
objectives: Applicare i principi dell'hardening a un sistema | Usare le linee guida di riferimento (CIS, baseline Microsoft) | Verificare lo stato di sicurezza di un PC Windows da PowerShell | Misurare e migliorare un server Linux con Lynis | Ridurre servizi, programmi e privilegi inutili | Documentare modifiche ed eccezioni
---

**Hardening** significa rendere un sistema più difficile da attaccare togliendo ciò che non serve e stringendo ciò che resta. Molti passi li hai già fatti: aggiornamenti, SSH con chiavi, firewall, account separati, permessi minimi. Oggi li organizzi in un metodo, con strumenti che misurano il prima e il dopo.

## Perché ti serve

La maggior parte degli attacchi riusciti non usa tecniche sofisticate: sfrutta un servizio dimenticato, un aggiornamento mancante, un utente amministratore senza motivo. Un sistemista che sa rafforzare un PC o un server, e documentare cosa ha fatto, riduce il rischio molto più di qualsiasi prodotto costoso. Nei colloqui per ruoli di sistemi e sicurezza, «come metteresti in sicurezza un server nuovo?» è una domanda frequente.

## Spiegazione da zero

I principi dell'hardening sono pochi:

1. **superficie d'attacco minima**: meno servizi, programmi, porte e account ci sono, meno cose si possono attaccare;
2. **privilegio minimo**: utenti e programmi hanno solo i permessi che servono;
3. **aggiornamenti**: le vulnerabilità note si chiudono;
4. **configurazione sicura di partenza**: si parte da una linea guida riconosciuta, non da zero;
5. **registrazione**: se qualcosa succede, deve lasciare traccia (Lezione 56);
6. **un passo alla volta, misurando**: ogni modifica si prova, si documenta e si può annullare.

L'ultimo principio è il più trascurato: un hardening fatto in fretta che blocca il gestionale il lunedì mattina viene annullato tutto, e non si rifà più.

## Concetti fondamentali

### Le linee guida di riferimento

Nessuno inventa da zero l'elenco delle impostazioni:

- i **CIS Benchmarks** del Center for Internet Security sono raccolte dettagliate di impostazioni consigliate per sistemi operativi e programmi, scaricabili gratuitamente dal loro sito;
- Microsoft pubblica le **baseline di sicurezza** per Windows, distribuite con il *Security Compliance Toolkit* e applicabili con i criteri di gruppo;
- per Linux, oltre ai benchmark CIS, la documentazione di sicurezza della distribuzione (per Ubuntu, la guida di sicurezza su ubuntu.com).

Si applicano con giudizio: ogni impostazione va capita, perché alcune possono bloccare funzioni che in quel contesto servono. Le eccezioni si scrivono, con il motivo.

### Windows: i controlli essenziali

| Controllo | Come verificarlo |
| --- | --- |
| Aggiornamenti | Impostazioni → Windows Update; `Get-HotFix \| Sort-Object InstalledOn -Descending \| Select-Object -First 5` |
| Antivirus attivo e aggiornato | `Get-MpComputerStatus \| Select-Object AntivirusEnabled, RealTimeProtectionEnabled, AntivirusSignatureLastUpdated` |
| Firewall attivo su tutti i profili | `Get-NetFirewallProfile \| Select-Object Name, Enabled` |
| Disco cifrato | `manage-bde -status` (BitLocker, nelle edizioni Pro ed Enterprise) |
| Chi è amministratore | `Get-LocalGroupMember -SID S-1-5-32-544` |
| SMB versione 1 disattivato | `Get-WindowsOptionalFeature -Online -FeatureName SMB1Protocol` |
| Programmi installati | Impostazioni → App; da togliere ciò che nessuno usa |

Il gruppo degli amministratori si cerca per **SID** (`S-1-5-32-544`) perché il nome cambia con la lingua di Windows. **SMB 1** è una versione vecchissima del protocollo di condivisione file, sfruttata da worm famosi: va disattivata, e nelle versioni recenti di Windows non è installata di serie.

Altre misure tipiche in azienda: utenti **standard** per il lavoro quotidiano, LAPS per le password degli amministratori locali (Lezione 47), regole di riduzione della superficie d'attacco di Microsoft Defender (che bloccano, per esempio, le macro di Office che avviano programmi), registrazione dei comandi PowerShell, blocco delle chiavette sconosciute dove ha senso.

### Linux: i controlli essenziali

| Controllo | Comando |
| --- | --- |
| Aggiornamenti in sospeso | `apt list --upgradable` |
| Servizi abilitati all'avvio | `systemctl list-unit-files --type=service --state=enabled` |
| Porte in ascolto | `sudo ss -tlnp` |
| Chi può usare sudo | `getent group sudo` |
| Cosa puoi fare con sudo | `sudo -l` |
| File con SUID (si eseguono con i permessi del proprietario) | `sudo find / -xdev -perm -4000 -type f` |
| File scrivibili da tutti | `sudo find / -xdev -type f -perm -0002` |
| Pacchetti installati | `apt list --installed \| wc -l` |

I file con **SUID** di proprietà di root sono normali per alcuni programmi di sistema (`passwd`, `sudo`), ma uno inatteso, magari in una cartella utente, è un campanello d'allarme: è una delle vie classiche per ottenere i privilegi di root.

### Lynis: misurare un server Linux

**Lynis** è uno strumento open source che esegue centinaia di controlli e assegna un **indice di hardening**, con un elenco di avvisi e suggerimenti:

```bash
sudo apt install lynis
sudo lynis audit system
```

Alla fine indica l'indice, gli avvisi (*warnings*) e i suggerimenti, e salva i dettagli in `/var/log/lynis.log` e `/var/log/lynis-report.dat`. Il valore dello strumento non è il numero in sé, ma la lista di cose concrete da valutare. Non tutti i suggerimenti vanno applicati: per ognuno decidi «lo faccio», «non serve qui, perché…» o «più avanti».

## Esempi pratici

Un registro delle modifiche di hardening, una riga per intervento:

| Data | Sistema | Modifica | Motivo | Prova | Come annullare |
| --- | --- | --- | --- | --- | --- |
| 2028-04-08 | srv-lab | rimosso pacchetto `telnet` | non usato, protocollo in chiaro | `which telnet` vuoto | `apt install telnet` |
| 2028-04-08 | srv-lab | `ufw limit OpenSSH` | rallenta i tentativi ripetuti | accesso SSH funziona | `ufw allow OpenSSH` |
| 2028-04-08 | PC-Seba | SMB 1 verificato assente | protocollo obsoleto | `Get-WindowsOptionalFeature` | — |

È noioso solo finché non serve: quando qualcosa smette di funzionare, la prima domanda è «cosa è cambiato?», e la risposta è qui.

## Nella vita reale

::: vitareale
Un tecnico applica in un colpo solo, a tutti i PC di un ufficio, un pacchetto di impostazioni di sicurezza trovato online. Il lunedì nessuno riesce a stampare e il gestionale non si avvia: una delle impostazioni bloccava un vecchio protocollo usato dalle stampanti e dal programma. Il responsabile fa annullare tutto. Il mese dopo si riparte con metodo: baseline ufficiale, prima su due PC di prova, una settimana di osservazione, eccezioni scritte per le stampanti (con un piano per sostituirle), poi il resto dell'ufficio a gruppi. Stesso obiettivo, nessun disservizio.
:::

## Schema riassuntivo

- Principi: superficie minima, privilegio minimo, aggiornamenti, configurazione di partenza sicura, registrazione, un passo alla volta.
- Riferimenti: CIS Benchmarks, baseline di sicurezza Microsoft (Security Compliance Toolkit), guide della distribuzione. Eccezioni scritte.
- Windows: `Get-HotFix`, `Get-MpComputerStatus`, `Get-NetFirewallProfile`, `manage-bde -status`, `Get-LocalGroupMember -SID S-1-5-32-544`, SMB 1 disattivato; utenti standard, LAPS, regole ASR.
- Linux: `apt list --upgradable`, servizi abilitati, `ss -tlnp`, `getent group sudo`, `sudo -l`, file SUID e scrivibili da tutti.
- Lynis: `sudo lynis audit system`, indice, avvisi, suggerimenti da valutare uno per uno.
- Registro delle modifiche: data, sistema, modifica, motivo, prova, come annullare.

## Esercizi guidati

::: esercizio principio | Quale principio?
A quale principio corrisponde ciascuna azione? (a) Disinstallare un server FTP mai usato. (b) Togliere l'utente della contabilità dal gruppo degli amministratori locali. (c) Attivare la registrazione degli accessi falliti. (d) Partire dal benchmark CIS invece che da un elenco trovato su un forum.
::: soluzione
(a) Superficie d'attacco minima. (b) Privilegio minimo. (c) Registrazione. (d) Configurazione di partenza riconosciuta.
::: fine

::: esercizio suid | Il SUID inatteso
Nell'elenco dei file SUID trovi `/home/mario/.cache/aggiorna` di proprietà di root. Cosa pensi e cosa fai?
::: soluzione
Un eseguibile SUID di root in una cartella nascosta di un utente non ha alcun motivo di esistere: chiunque lo esegua ottiene i permessi di root. È un possibile segno di compromissione. Non lo cancelli subito: isoli il server se la procedura lo prevede, avvisi la sicurezza, conservi il file per l'analisi e verifichi nei log quando e da chi è stato creato (Lezione 56).
::: fine

::: esercizio lynis | Applicare tutto?
Lynis suggerisce, tra le altre cose, di cambiare la porta di SSH e di installare un antivirus. Li applichi automaticamente?
::: soluzione
No: ogni suggerimento si valuta. Cambiare porta riduce il rumore dei tentativi automatici ma non è una vera protezione (le chiavi e la limitazione degli accessi lo sono); va deciso con chi gestisce i sistemi e documentato. L'antivirus su un server Linux dipende dal ruolo (per esempio un file server con utenti Windows). Per ogni voce scrivi la decisione e il motivo nel registro.
::: fine

## Esercizi autonomi

::: esercizio server-nuovo | Il server nuovo
Elenca, in ordine, i dieci passi di hardening per un nuovo server Ubuntu che ospiterà solo un sito web.
::: soluzione
1. Aggiornamenti e unattended-upgrades. 2. Utente amministratore personale, root non accessibile. 3. SSH solo con chiavi, root disattivato, solo dalle reti di amministrazione. 4. ufw: deny in ingresso, aperti solo 22 (limitato) e 80/443. 5. Rimozione di pacchetti e servizi non necessari. 6. Il servizio web con un utente non privilegiato, configurazione verificata, HTTPS. 7. Controllo dei file SUID e dei permessi. 8. Log conservati e, se possibile, inviati a un sistema centrale. 9. Backup con prova di ripristino. 10. Lynis prima e dopo, e il registro delle modifiche.
::: fine

::: esercizio windows-ufficio | I PC dell'ufficio
Su 15 PC Windows di un ufficio, tutti gli utenti sono amministratori locali «perché altrimenti non riescono a installare la stampante». Cosa proponi?
::: soluzione
Utenti **standard** per tutti, con un piano: le stampanti installate dall'IT o distribuite con i criteri di gruppo; un account amministrativo separato per i tecnici, con password diverse su ogni PC tramite LAPS; un canale chiaro per chiedere programmi. Si parte da un gruppo di prova, si raccolgono i problemi reali, si risolvono, poi si estende. È uno degli interventi con il miglior rapporto tra costo e riduzione del rischio.
::: fine

## Laboratorio

Obiettivo: misurare, rafforzare e rimisurare `srv-lab` e controllare il tuo PC Windows. Tempo: 110 minuti in due sessioni.

**Parte 1 — la misura di partenza (25 minuti).**

1. Fai uno snapshot di `srv-lab` (così puoi tornare indietro).
2. `sudo apt install lynis` e `sudo lynis audit system`. Annota l'indice di hardening e copia avvisi e suggerimenti in un file.

**Parte 2 — l'inventario del server (25 minuti).**

3. Esegui tutti i comandi della tabella Linux. Per ogni servizio abilitato e ogni porta in ascolto, scrivi a cosa serve.
4. Confronta l'elenco dei file SUID con quello di un sistema appena installato (se hai ancora lo snapshot «Server pulito», avvialo e rifai il comando). Ci sono differenze?

**Parte 3 — gli interventi (35 minuti).** Scegli dai suggerimenti di Lynis almeno **cinque** interventi sensati per il tuo server e applicali **uno alla volta**: dopo ciascuno verifica che SSH, la pagina web, HTTPS e i container funzionino ancora, e scrivi la riga nel registro delle modifiche. Per i suggerimenti che scarti, scrivi il motivo. Poi rilancia Lynis: com'è cambiato l'indice?

**Parte 4 — il tuo PC Windows (25 minuti).** In PowerShell come amministratore esegui i controlli della tabella Windows e annota i risultati. Il tuo account quotidiano è amministratore? Se sì, valuta di creare un account amministrativo separato e usare quello standard per tutti i giorni.

Il registro delle modifiche, con le misure prima e dopo, entra nel progetto P12.

::: esercizio lab-hardening | Le domande del laboratorio
Rispondi: di quanti punti è cambiato l'indice di Lynis? Quale suggerimento hai scartato, e perché?
::: soluzione
La risposta dipende dal tuo server; conta il ragionamento. Un esempio di scarto ben motivato: «Non installo un antivirus su srv-lab: è un server di laboratorio senza utenti che caricano file, con accesso solo tramite chiave; in un file server aziendale la scelta sarebbe diversa». Un indice più alto è un buon segnale, ma la prova vera è che i servizi funzionino ancora e che ogni modifica sia documentata.
::: fine

## Verifica finale

::: quiz l57

## Collegamenti

- Argomento: [Sicurezza di Windows e Linux](#/topic/F11). Progetto: [P12 · Laboratorio di cybersecurity](#/project/P12).
- Prima: [utenti e permessi](#/lesson/l08), [Ubuntu Server](#/lesson/l42), [autenticazione e password](#/lesson/l47), [firewall](#/lesson/l49), [analisi dei log](#/lesson/l56).
- Dopo: [Burp Suite e OWASP Top 10](#/lesson/l58).
