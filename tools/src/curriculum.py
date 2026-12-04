"""Struttura del percorso: fasi, categorie, specializzazioni e argomenti.

Ogni argomento: id, nome, livello (0-4), fase, ore ideali, priorità (A/M/B), prerequisiti,
descrizione, obiettivo, eventuale verifica personalizzata, risorse, percorso (solo Fase 5).
Le ore minime, se non indicate, valgono circa il 60% di quelle ideali.
"""

START = "2026-12-05"
END = "2029-06-30"

PHASES = [
    dict(id="f0", name="Fase 0 · Avvio e laboratorio", short="Fase 0", start="2026-12-05", end="2026-12-31",
         goal="Prepari il laboratorio e il metodo, fai i primi passi su Linux e sulle reti.",
         outcomes=["Macchina virtuale Ubuntu funzionante con snapshot", "Terminale: muoversi tra le cartelle senza mouse",
                   "Il modello a livelli delle reti, con la prima rete simulata", "Test di posizionamento sull'hardware"],
         milestone="Ubuntu in VM, primi livelli di Bandit, prima rete in Packet Tracer."),
    dict(id="f1", name="Fase 1 · Fondamenta comuni", short="Fase 1", start="2027-01-01", end="2027-05-31",
         goal="Costruisci le basi che servono in ogni area: reti, Linux, Windows da amministratore, logica e Python.",
         outcomes=["Indirizzi IP, subnetting, DHCP, DNS e diagnosi di rete a livelli", "Linux: file, testo, pipe, utenti e permessi",
                   "Windows: processi, servizi, eventi, CMD e PowerShell", "Python: variabili, condizioni, cicli, liste",
                   "Primi progetti per il portfolio"],
         milestone="Test di conoscenze almeno all'85% e Bandit fino al livello 20."),
    dict(id="f2", name="Fase 2 · Pronto per l'helpdesk", short="Fase 2", start="2027-06-01", end="2027-09-30",
         goal="Completi le competenze di un tecnico di primo e secondo livello e prepari candidature, CV e portfolio.",
         outcomes=["Hardware: diagnostica, assemblaggio, compatibilità", "Windows Server, Active Directory, Microsoft 365 ed Entra ID",
                   "Python: funzioni, stringhe, file, errori; Git e GitHub", "SQL e basi di HTML/CSS",
                   "Come funziona il lavoro in helpdesk, CV, colloqui, portfolio"],
         milestone="Candidature per helpdesk, IT support e tecnico informatico da settembre 2027."),
    dict(id="f3", name="Fase 3 · Sistemi, reti e sicurezza di base", short="Fase 3", start="2027-10-01", end="2028-02-29",
         goal="Passi da utente esperto a sistemista junior: server Linux, reti aziendali, container e fondamenta di sicurezza.",
         outcomes=["Server Ubuntu con SSH, servizi, log e backup", "Script Bash e Python per automatizzare",
                   "VLAN, routing, firewall, VPN e Wi-Fi aziendale", "Docker e concetti di cloud",
                   "Crittografia, autenticazione, minacce e malware"],
         milestone="Server personale funzionante e documentato su GitHub."),
    dict(id="f4", name="Fase 4 · Esplorazione delle specializzazioni", short="Fase 4", start="2028-03-01", end="2028-09-30",
         goal="Provi le quattro aree avanzate con un modulo pratico ciascuna, poi scegli la tua direzione.",
         outcomes=["Cybersecurity: Nmap, Burp Suite, OWASP Top 10, log e difesa", "Sviluppo: JavaScript, Flask, API e database",
                   "Embedded: elettronica digitale, Arduino ed ESP32", "AI applicata: modelli linguistici, prompt e API",
                   "Una scelta motivata della specializzazione"],
         milestone="Quattro progetti esplorativi e la scelta del percorso per la Fase 5."),
    dict(id="f5", name="Fase 5 · Specializzazione e diploma", short="Fase 5", start="2028-10-01", end="2029-06-30",
         goal="Approfondisci la specializzazione scelta con un progetto importante, mentre affronti l'ultimo anno e la maturità.",
         outcomes=["Il percorso della specializzazione scelta", "Un progetto di portfolio di livello professionale",
                   "Candidature mirate verso ruoli specializzati", "Carico ridotto nel periodo della maturità"],
         milestone="Diploma a giugno 2029 con un portfolio specialistico."),
    dict(id="f6", name="Dopo il diploma", short="Dopo il diploma", start="2029-07-01", end=None,
         goal="Livelli avanzati e professionali, crescita nel lavoro, consulenza o un prodotto tuo.",
         outcomes=["Deep learning e reti neurali", "CI/CD e automazione avanzata", "Consulenza e lavoro autonomo",
                   "Dall'idea al prodotto: validazione, costi, vendita"],
         milestone=""),
]

CATEGORIES = [
    dict(id="A", name="Hardware e architettura", folder="hardware", goal="Saper assemblare, configurare, diagnosticare e mantenere un computer."),
    dict(id="B", name="Reti informatiche", folder="networks", goal="Capire cosa succede davvero quando un computer comunica con un altro dispositivo o naviga su Internet."),
    dict(id="C", name="Sistemi operativi", folder="windows-linux", goal="Essere autonomo nella gestione di Windows e Linux."),
    dict(id="D", name="Programmazione", folder="programming", goal="Ragionare per algoritmi e scrivere programmi in Python, poi in altri linguaggi."),
    dict(id="E", name="Sviluppo software", folder="software-development", goal="Riuscire a sviluppare applicazioni complete e funzionanti."),
    dict(id="F", name="Cybersecurity", folder="cybersecurity", goal="Prima le fondamenta, poi gli strumenti: difendere e attaccare (solo dove autorizzato)."),
    dict(id="G", name="Intelligenza artificiale", folder="artificial-intelligence", goal="Usare i modelli AI e costruire applicazioni che li sfruttano; capire la differenza con l'addestramento."),
    dict(id="H", name="Elettronica, embedded e IoT", folder="embedded", goal="Sfruttare l'esperienza elettrica per microcontrollori, firmware e dispositivi connessi."),
    dict(id="I", name="Sistemistica, cloud e infrastrutture", folder="systems-cloud", goal="Capire il lavoro del sistemista e le opportunità collegate."),
    dict(id="L", name="Lavoro, carriera e imprenditorialità", folder="career", goal="Entrare nel mercato, crescere e valutare un'attività propria, senza promesse di guadagni."),
]

TRACKS = [
    dict(id="sys", name="Sistemista e reti", desc="Server, Active Directory, cloud, monitoraggio, automazione."),
    dict(id="cyber", name="Cybersecurity", desc="Difesa (SOC) e penetration testing su laboratori autorizzati."),
    dict(id="dev", name="Sviluppo software", desc="Applicazioni web complete, test, sicurezza, pubblicazione."),
    dict(id="ai", name="AI applicata", desc="Dati, machine learning di base, RAG, agenti e automazioni."),
    dict(id="embedded", name="Embedded e IoT", desc="Firmware in C/C++, protocolli, dispositivi connessi e sicuri."),
]

_topics = []


def T(id, name, level, phase, ideal, prio, prereq, desc, objective, check=None, res=(), track=None, minh=None, skip=None):
    _topics.append(dict(id=id, name=name, level=level, phase=phase, ideal=ideal, priority=prio,
                        prereq=prereq.split() if prereq else [], desc=desc, objective=objective, check=check,
                        resources=list(res), track=track, min=minh, skipQuiz=skip))


HW = "posizionamento-hardware"

# ---------------------------------------------------------------- A · Hardware
T("A01", "Come funziona un computer", 0, "f1", 0.5, "A", "", "Input, elaborazione, memoria e output: il ciclo che sta sotto ogni programma.",
  "Saper descrivere il percorso di un dato dalla tastiera allo schermo.", res=["messer"], skip=HW)
T("A02", "Architettura di Von Neumann", 1, "f1", 0.5, "A", "A01", "CPU, memoria unica per dati e istruzioni, bus: il modello studiato in Sistemi e reti, con le sue conseguenze pratiche.",
  "Saper spiegare perché dati e istruzioni nella stessa memoria rendono possibili certi attacchi.", skip=HW)
T("A03", "CPU, core, thread e registri", 1, "f1", 1, "M", "A02", "Cosa distingue un processore da un altro: core, thread, frequenza, cache, generazione.",
  "Saper leggere la scheda tecnica di una CPU e capire se basta per un uso dato.", skip=HW)
T("A04", "RAM, cache e memoria virtuale", 1, "f1", 1, "A", "A03", "Gerarchia delle memorie, file di paging e perché un PC con poca RAM rallenta.",
  "Saper riconoscere dal Task Manager un problema di memoria.", skip=HW)
T("A05", "Schede madri e chipset", 1, "f2", 0.5, "B", "A03", "Socket, chipset, slot, connettori: cosa si collega a cosa.",
  "Saper identificare i componenti di una scheda madre da una foto.", skip=HW)
T("A06", "BIOS e UEFI", 1, "f2", 1, "M", "A05", "Firmware di avvio, Secure Boot, ordine di boot, partizioni GPT e MBR.",
  "Saper entrare nel firmware, cambiare l'ordine di avvio e attivare la virtualizzazione.", skip=HW)
T("A07", "SSD, HDD e file system", 1, "f1", 1, "M", "A04", "SATA, NVMe, M.2, salute del disco (SMART) e file system (NTFS, ext4, FAT32).",
  "Saper scegliere un disco e controllarne lo stato di salute.", skip=HW)
T("A08", "GPU e accelerazione hardware", 1, "f4", 0.5, "B", "A03", "Scheda video integrata e dedicata, VRAM, perché le GPU servono anche per l'AI.",
  "Saper spiegare cosa accelera una GPU e quando serve.")
T("A09", "Alimentatori e consumi", 1, "f2", 0.5, "B", "A05", "Potenza, efficienza 80 PLUS, connettori: qui la tua esperienza elettrica conta.",
  "Saper dimensionare un alimentatore per una configurazione.", skip=HW)
T("A10", "Temperature e raffreddamento", 1, "f4", 0.5, "B", "A09", "Pasta termica, dissipatori, flusso d'aria, throttling termico.",
  "Saper diagnosticare un surriscaldamento.")
T("A11", "Periferiche e driver", 1, "f2", 0.5, "M", "A05", "Come Windows riconosce i dispositivi e perché un driver sbagliato crea problemi.",
  "Saper installare, aggiornare e ripristinare un driver.")
T("A12", "Assemblaggio PC", 2, "f2", 1, "M", "A06 A09", "Montaggio passo passo e precauzioni (antistatico, cavi, primo avvio).",
  "Saper assemblare un PC e farlo partire al primo colpo.")
T("A13", "Diagnostica hardware", 2, "f2", 1.5, "A", "A12 C09", "Metodo per isolare il guasto: POST, codici, test di RAM e disco, sostituzione incrociata.",
  "Saper isolare un guasto hardware con un metodo ripetibile.")
T("A14", "Benchmark e troubleshooting", 2, "f2", 1, "M", "A13", "Misurare prestazioni, confrontare prima e dopo, riconoscere colli di bottiglia.",
  "Saper documentare un problema di prestazioni con dati misurati.")
T("A15", "Compatibilità dei componenti", 2, "f4", 0.5, "M", "A12", "Socket, generazioni di RAM, dimensioni del case, potenza: errori tipici negli acquisti.",
  "Saper verificare una lista di componenti prima di comprarla.")

# ---------------------------------------------------------------- B · Reti
T("B01", "Cos'è una rete", 0, "f0", 0.5, "A", "", "Dispositivi, collegamenti e regole (protocolli): LAN, WAN, Internet, client e server.",
  "Saper descrivere una rete di casa e una d'ufficio.", res=["messer-net", "thm-presec"])
T("B02", "Modello OSI", 1, "f0", 1.25, "A", "B01", "I sette livelli della comunicazione, dal cavo all'applicazione, e l'incapsulamento.",
  "Saper collocare cavi, switch, router, IP, porte e protocolli al livello giusto.", res=["messer-net"])
T("B03", "Modello TCP/IP", 1, "f0", 0.5, "A", "B02", "I quattro livelli usati davvero su Internet e la corrispondenza con l'OSI.",
  "Saper passare dal modello OSI a quello TCP/IP.", res=["messer-net"])
T("B07", "MAC address", 1, "f0", 0.25, "A", "B02", "L'indirizzo fisico della scheda di rete: formato, produttore, uso nella rete locale.",
  "Saper trovare il MAC di un PC Windows e Linux e spiegare a cosa serve.")
T("B04", "Indirizzi IPv4 e IPv6", 1, "f1", 0.75, "A", "B03", "Struttura degli indirizzi, binario, indirizzi privati, pubblici e speciali; IPv6 a grandi linee.",
  "Saper riconoscere un indirizzo privato, pubblico, loopback o APIPA.", res=["messer-net"])
T("B05", "Subnet mask e subnetting", 1, "f1", 1.25, "A", "B04", "Parte di rete e parte host, notazione CIDR, calcolo di rete, broadcast e host.",
  "Saper calcolare a mano rete, broadcast e intervallo di host di una /24–/30.", check="Calcola senza aiuti rete, broadcast e host di 10.0.5.130/25 e dividi 192.168.1.0/24 in quattro sottoreti.")
T("B06", "Gateway", 1, "f1", 0.5, "A", "B05", "Il router che porta fuori dalla rete locale e come il PC decide se usarlo.",
  "Saper capire perché un PC con il gateway sbagliato non naviga.")
T("B08", "ARP", 1, "f1", 0.4, "A", "B04 B07", "Come un PC trova il MAC di un altro dispositivo partendo dal suo IP.",
  "Saper leggere la tabella ARP e spiegare a cosa serve.")
T("B09", "DHCP", 1, "f1", 0.5, "A", "B06", "Come un dispositivo riceve automaticamente IP, maschera, gateway e DNS.",
  "Saper riconoscere un problema di DHCP e rinnovare l'indirizzo.")
T("B10", "DNS", 1, "f1", 0.6, "A", "B06", "La rubrica di Internet: risoluzione dei nomi, record principali, cache.",
  "Saper diagnosticare un problema di DNS con nslookup.")
T("B11", "NAT", 1, "f1", 0.4, "A", "B06", "Come tanti dispositivi escono su Internet con un solo IP pubblico.",
  "Saper spiegare perché l'IP del PC è diverso da quello visto dai siti.")
T("B22", "Troubleshooting delle reti", 2, "f1", 0.6, "A", "B09 B10", "Il metodo a livelli per i guasti di rete, dal cavo all'applicazione.",
  "Saper diagnosticare «Internet non va» con una sequenza ordinata di prove.", check="Risolvi gli 8 scenari dell'allenamento «Diagnosi guasti» con almeno 7 risposte corrette.")
T("B12", "TCP e UDP", 1, "f1", 0.75, "A", "B03", "Connessione affidabile contro invio veloce senza garanzie; il three-way handshake.",
  "Saper dire quale protocollo usa un servizio e perché.")
T("B13", "Porte e protocolli", 1, "f1", 0.75, "A", "B12", "Numeri di porta, porte note e come vedere i servizi in ascolto.",
  "Saper associare a memoria le porte dei servizi più comuni.")
T("B14", "HTTP e HTTPS", 1, "f1", 1, "A", "B13", "Richieste, risposte, metodi, codici di stato, header, cookie e cosa aggiunge HTTPS.",
  "Saper leggere una richiesta HTTP negli strumenti per sviluppatori del browser.")
T("B16", "Router e switch", 1, "f1", 1.5, "A", "B06 B07", "Cosa fanno davvero: tabella MAC dello switch, tabella di routing del router.",
  "Saper configurare un router base in Packet Tracer.", res=["packettracer", "netacad"])
T("B24", "Cisco Packet Tracer", 1, "f1", 2, "M", "B16", "Il simulatore per costruire e provare reti: dispositivi, cavi, configurazione e modalità simulazione.",
  "Saper costruire da zero una rete con due sottoreti e DHCP.", res=["packettracer", "netacad"])
T("B23", "Wireshark", 2, "f1", 2, "M", "B12 B14", "Catturare e filtrare il traffico, leggere i pacchetti livello per livello.",
  "Saper isolare con un filtro una conversazione TCP e leggerne il contenuto.", res=["wireshark", "wireshark-guide"])
T("B25", "Diagnosi di rete: casi pratici", 2, "f1", 1.5, "A", "B22", "Casi reali da helpdesk: Wi-Fi che cade, stampante irraggiungibile, IP duplicato, DNS aziendale.",
  "Saper risolvere un ticket di rete descrivendo i passaggi in ordine.")
T("B15", "TLS", 2, "f3", 1.5, "M", "B14 F05", "Come funziona la cifratura del web: certificati, autorità di certificazione, handshake.",
  "Saper leggere un certificato e capire un errore di certificato.")
T("B17", "VLAN", 2, "f3", 2, "M", "B16", "Dividere una rete fisica in reti logiche separate, porte access e trunk.",
  "Saper configurare due VLAN in Packet Tracer.", res=["packettracer"])
T("B18", "Firewall", 2, "f3", 2, "A", "B13 B16", "Regole, stati delle connessioni, firewall di rete e dell'host.",
  "Saper scrivere regole che permettono solo il traffico necessario.")
T("B19", "Wi-Fi", 1, "f3", 1, "M", "B16", "Standard, frequenze, canali, sicurezza WPA2/WPA3, reti ospiti.",
  "Saper diagnosticare una rete Wi-Fi lenta o instabile.")
T("B20", "VPN", 2, "f3", 1.5, "M", "B18 B15", "Collegarsi in modo sicuro a una rete remota: VPN da sede a sede e per i dipendenti.",
  "Saper spiegare quando serve una VPN e come si verifica che funzioni.")
T("B21", "Routing", 2, "f3", 2, "M", "B16 B05", "Rotte statiche e dinamiche, tabella di routing, più router in catena.",
  "Saper far comunicare tre reti con rotte statiche.", res=["packettracer"])

# ---------------------------------------------------------------- C · Sistemi operativi
T("C16", "Distribuzioni Linux", 0, "f0", 0.25, "A", "", "Kernel, distribuzioni, versioni LTS: perché si usa Ubuntu per imparare.",
  "Saper scegliere una distribuzione per un uso dato.")
T("C17", "Installazione di Ubuntu in macchina virtuale", 1, "f0", 1.5, "A", "I02", "VirtualBox, immagine ISO, risorse della VM, installazione e snapshot.",
  "Saper creare, installare e ripristinare una VM Ubuntu.", res=["virtualbox", "ubuntu-dl", "ubuntu-install"])
T("C18", "Terminale e shell", 1, "f0", 1.5, "A", "C17", "Prompt, comandi, opzioni e argomenti, completamento con Tab, cronologia, aiuto.",
  "Saper usare il terminale senza paura e trovare aiuto con man e --help.", res=["bandit", "explainshell"])
T("C19", "Struttura delle directory", 1, "f0", 1, "A", "C18", "La radice /, home, /etc, /var, /tmp; percorsi assoluti e relativi.",
  "Saper navigare ovunque con pwd, ls e cd.", res=["bandit"])
T("C20", "File e cartelle", 1, "f1", 1.25, "A", "C19", "Creare, copiare, spostare, eliminare e leggere file; caratteri jolly; editor nano.",
  "Saper organizzare file e cartelle solo da terminale.", res=["bandit", "explainshell"])
T("C28", "Pipe e redirezione", 1, "f1", 0.75, "A", "C20", "Collegare comandi con | e salvare l'output con > e >>; grep, wc, sort, uniq.",
  "Saper estrarre un'informazione da un file di log con una catena di comandi.", res=["bandit"])
T("C25", "Gestione pacchetti", 1, "f1", 0.5, "A", "C20", "Repository, apt update, install, remove e upgrade.",
  "Saper installare, aggiornare e rimuovere programmi con apt.")
T("C21", "Permessi", 1, "f1", 1.25, "A", "C20", "Lettura, scrittura, esecuzione per proprietario, gruppo e altri; chmod in simboli e numeri.",
  "Saper leggere e impostare i permessi di file e cartelle.", res=["bandit"])
T("C22", "Utenti e gruppi", 1, "f1", 1.25, "A", "C21", "Utenti, gruppi, sudo, /etc/passwd e /etc/group.",
  "Saper creare utenti e gruppi e preparare una cartella condivisa.")
T("C23", "Processi", 1, "f1", 1.5, "A", "C22", "Processi, PID, ps, top, kill, priorità, processi in background.",
  "Saper trovare e fermare un processo che blocca il sistema.")
T("C26", "SSH", 1, "f1", 1.5, "A", "C22 B13", "Collegarsi a un computer remoto in modo sicuro; chiavi pubbliche e private.",
  "Saper accedere via SSH con una chiave invece che con la password.")
T("C01", "Installazione e configurazione di Windows", 1, "f1", 1, "M", "", "Installazione pulita, account, aggiornamenti, impostazioni essenziali, chiavetta di installazione.",
  "Saper installare e configurare Windows 11 da zero.", res=["ms-learn"])
T("C02", "File system di Windows", 1, "f1", 1, "M", "C01", "NTFS, percorsi, unità, cartelle di sistema, file nascosti ed estensioni.",
  "Saper muoversi nei percorsi di Windows anche da terminale.")
T("C03", "Account e gruppi locali", 1, "f1", 0.4, "A", "", "Utenti standard e amministratori, gruppi locali, controllo dell'account utente (UAC).",
  "Saper creare un utente locale e capire i privilegi che ha.", res=["ms-commands"])
T("C05", "Processi e servizi", 1, "f1", 0.5, "A", "C03", "Processi, servizi e tipi di avvio; Gestione attività e services.msc.",
  "Saper capire quale processo o servizio rallenta il PC.")
T("C09", "Visualizzatore eventi", 1, "f1", 0.4, "A", "C05", "I registri di Windows: Applicazione, Sistema, Sicurezza; livelli ed ID evento.",
  "Saper trovare nei registri la causa di un riavvio imprevisto.")
T("C10", "CMD", 1, "f1", 0.5, "A", "", "Il prompt dei comandi: comandi essenziali per rete, processi e sistema.",
  "Saper usare a memoria i comandi di base del prompt.", res=["ms-commands"])
T("C11", "PowerShell", 1, "f1", 0.7, "A", "C10", "Cmdlet Verbo-Nome, pipeline di oggetti, filtri e ordinamenti.",
  "Saper ottenere con PowerShell processi, servizi e utenti, filtrati e ordinati.", res=["ms-powershell"])
T("C32", "PowerShell: script di base", 2, "f1", 1.5, "M", "C11", "Variabili, cicli e file .ps1 per automatizzare controlli ripetitivi.",
  "Saper scrivere uno script che crea un piccolo report di sistema.", res=["ms-powershell"])
T("C04", "Permessi NTFS e condivisioni", 2, "f2", 1.5, "A", "C03", "Permessi su file e cartelle, ereditarietà, condivisioni di rete.",
  "Saper preparare una cartella condivisa con accessi diversi per gruppi diversi.")
T("C06", "Registro di sistema", 2, "f3", 1, "M", "C05", "Struttura del registro, chiavi di avvio automatico, backup prima di modificare.",
  "Saper trovare un programma che parte all'avvio anche nel registro.")
T("C07", "Driver", 1, "f2", 0.5, "M", "A11", "Firma dei driver, ripristino della versione precedente, driver generici.",
  "Saper risolvere un problema causato da un driver.")
T("C08", "Gestione dispositivi", 1, "f2", 0.5, "M", "C07", "Dispositivi sconosciuti, errori, ID hardware.",
  "Saper identificare un dispositivo senza driver dal suo ID.")
T("C12", "Gestione remota", 2, "f2", 1.5, "A", "C11 B13", "Desktop remoto, assistenza remota, strumenti dei servizi IT, sicurezza dell'accesso.",
  "Saper assistere un utente a distanza in modo sicuro.")
T("C13", "Windows Server", 2, "f2", 3, "A", "C04 I02", "Ruoli e funzionalità, installazione in VM con licenza di valutazione, Server Manager.",
  "Saper installare Windows Server in VM e aggiungere un ruolo.", res=["ms-learn"])
T("C14", "Active Directory", 2, "f2", 4, "A", "C13 B10", "Dominio, controller di dominio, utenti, gruppi, unità organizzative, criteri di gruppo di base.",
  "Saper gestire utenti e gruppi di un dominio: creazione, reset password, sblocco account.", res=["ms-learn"])
T("C15", "Microsoft 365 ed Entra ID", 2, "f2", 3, "A", "C14", "Identità cloud, licenze, caselle di posta, autenticazione a più fattori.",
  "Saper gestire un utente Microsoft 365 dal centro di amministrazione.", res=["ms-entra", "ms-learn"])
T("C24", "Servizi (systemd)", 2, "f3", 2, "A", "C23", "Avviare, fermare e abilitare servizi con systemctl; unità e dipendenze.",
  "Saper gestire un servizio e capire perché non parte.", res=["ubuntu-server"])
T("C27", "Bash: script", 2, "f3", 3.5, "A", "C28 D05", "Variabili, condizioni, cicli e argomenti negli script di shell.",
  "Saper automatizzare un compito ripetitivo con uno script Bash.")
T("C29", "Log", 2, "f3", 1.5, "A", "C24", "journalctl, /var/log, rotazione dei log, cercare l'errore giusto.",
  "Saper trovare nei log la causa di un problema.")
T("C30", "Networking su Linux", 2, "f3", 2, "A", "C23 B10", "ip, ss, ping, dig, /etc/hosts, configurazione di rete con Netplan.",
  "Saper configurare e diagnosticare la rete di un server Linux.", res=["ubuntu-server"])
T("C31", "Amministrazione di server Linux", 3, "f3", 3.5, "A", "C24 C26 C29", "Ubuntu Server: utenti, aggiornamenti, firewall ufw, servizi, backup.",
  "Saper mettere in servizio e mantenere un piccolo server.", res=["ubuntu-server"])

# ---------------------------------------------------------------- D · Programmazione
T("D01", "Algoritmi e problem solving", 0, "f1", 0.75, "A", "", "Dal problema ai passi: input, elaborazione, output; pseudocodice e diagrammi (Flowgorithm).",
  "Saper scomporre un problema in passi prima di scrivere codice.")
T("D02", "Variabili e tipi di dato", 1, "f1", 1, "A", "D01", "Numeri interi e decimali, testo, booleani; conversioni e input.",
  "Saper scegliere il tipo giusto e convertire l'input dell'utente.", res=["python-it", "cs50p"])
T("D03", "Operatori", 1, "f1", 0.75, "A", "D02", "Aritmetici, di confronto, logici; divisione intera e resto.",
  "Saper prevedere il risultato di un'espressione.", res=["python-it"])
T("D04", "Condizioni", 1, "f1", 1, "A", "D03", "if, elif, else, condizioni composte, indentazione.",
  "Saper scrivere scelte a più rami senza errori di logica.", res=["cs50p"])
T("D05", "Cicli", 1, "f1", 1.5, "A", "D04", "while e for, range, contatori e accumulatori, break e continue.",
  "Saper ripetere un'operazione il numero giusto di volte.", res=["cs50p", "exercism-py"])
T("D06", "Array e liste", 1, "f1", 2, "A", "D05", "Liste: creare, leggere, modificare, scorrere, ordinare; liste di liste.",
  "Saper gestire un elenco di dati con le liste.", res=["cs50p", "atbs"])
T("D07", "Funzioni", 1, "f2", 2.5, "A", "D06", "Parametri, valori di ritorno, visibilità delle variabili, riuso del codice.",
  "Saper dividere un programma in funzioni piccole e testabili.", res=["cs50p", "atbs"])
T("D08", "Stringhe", 1, "f2", 1.5, "A", "D06", "Metodi delle stringhe, slicing, formattazione, split e join.",
  "Saper estrarre informazioni da un testo, per esempio un indirizzo IP.", res=["atbs"])
T("D09", "File", 1, "f2", 1.5, "A", "D07 D08", "Leggere e scrivere file di testo e CSV, percorsi, with open.",
  "Saper leggere un file di log e salvare un risultato.", res=["atbs"])
T("D10", "Strutture dati", 2, "f2", 2, "A", "D06", "Dizionari, insiemi, tuple: quando usare cosa.",
  "Saper contare e raggruppare dati con un dizionario.", res=["cs50p"])
T("D11", "Gestione degli errori", 2, "f2", 1.5, "A", "D07", "Eccezioni, try/except, messaggi d'errore utili, validazione dell'input.",
  "Saper evitare che un programma si chiuda per un input sbagliato.", res=["cs50p"])
T("D13", "Debugging", 2, "f2", 1, "A", "D07", "Leggere un traceback, stampe di controllo, debugger dell'editor.",
  "Saper trovare un bug con un metodo invece che a tentativi.", res=["vscode"])
T("D14", "Git e GitHub", 1, "f2", 2.5, "A", "D01", "Repository, commit, branch, push; pubblicare un progetto con README.",
  "Saper versionare un progetto e pubblicarlo su GitHub.", res=["progit", "github-pages"])
T("D15", "Python: esercizi e mini-progetti", 1, "f2", 2, "M", "D07", "Allenamento guidato con esercizi graduati.",
  "Saper risolvere esercizi di base senza cercare la soluzione.", res=["exercism-py", "cs50p"])
T("D17", "HTML e CSS", 1, "f3", 2, "M", "", "Struttura di una pagina e stile: completa quello che fai a scuola con il CSS.",
  "Saper creare una pagina semplice e ordinata che si legge bene anche dal telefono.", res=["mdn", "fcc-it"])
T("D19", "SQL", 1, "f2", 3, "A", "D10", "SELECT, WHERE, ORDER BY, JOIN, GROUP BY; inserire e aggiornare dati.",
  "Saper interrogare un database per rispondere a una domanda concreta.", res=["sqlbolt"])
T("D20", "Python per l'automazione dei sistemi", 2, "f3", 3, "M", "D09 D11", "Script che controllano file, servizi e log; moduli os, pathlib, subprocess.",
  "Saper automatizzare un controllo di sistema con Python.", res=["atbs"])
T("D12", "Programmazione orientata agli oggetti", 2, "f4", 3, "M", "D07 D10", "Classi, oggetti, attributi, metodi: organizzare programmi più grandi.",
  "Saper modellare un problema con due o tre classi.", res=["cs50p"])
T("D16", "C e C++", 2, "f4", 3, "M", "D07", "Tipi, puntatori a grandi linee, compilazione: la programmazione vicina all'hardware (con la scuola).",
  "Saper leggere e modificare un programma C per microcontrollore.")
T("D18", "JavaScript", 1, "f4", 4, "M", "D07 D17", "Variabili, funzioni, eventi, DOM: rendere interattiva una pagina.",
  "Saper aggiungere interattività a una pagina web.", res=["mdn", "fcc-it"])
T("D21", "Pratica di programmazione", 2, "f5", 10, "A", "D12", "Esercizi regolari di difficoltà crescente per diventare fluente.",
  "Saper risolvere esercizi intermedi con codice pulito.", res=["exercism-py"], track="dev")

# ---------------------------------------------------------------- E · Sviluppo software
T("E01", "Come funziona un'applicazione", 0, "f4", 0.5, "M", "D01", "Interfaccia, logica e dati: i tre strati di ogni applicazione.",
  "Saper descrivere un'app che usi ogni giorno in termini di frontend, backend e dati.")
T("E07", "Database relazionali", 1, "f2", 1, "M", "D19", "Tabelle, chiavi primarie ed esterne, relazioni.",
  "Saper progettare tre tabelle collegate per un inventario.", res=["sqlbolt"])
T("E02", "Frontend e backend", 1, "f4", 1, "M", "E01 B14", "Chi fa cosa: browser, server, API, database.",
  "Saper disegnare il percorso di una richiesta in un'app web.")
T("E03", "HTML, CSS e JavaScript insieme", 1, "f4", 2.5, "M", "D18", "Una pagina completa e interattiva che legge dati e li mostra.",
  "Saper costruire una piccola interfaccia funzionante.", res=["mdn"])
T("E04", "Python per il backend", 2, "f4", 3.5, "M", "E02 D07", "Un server web con Flask: rotte, modelli di pagina, form.",
  "Saper creare un'app Flask con due pagine e un form.", res=["flask"])
T("E05", "API REST", 2, "f4", 2, "M", "E04", "Risorse, metodi HTTP, codici di stato, JSON; progettare e chiamare un'API.",
  "Saper esporre e consumare una piccola API.")
T("E06", "JSON", 1, "f4", 1, "M", "D10", "Il formato di scambio dati più usato: struttura, lettura e scrittura in Python e JS.",
  "Saper leggere e produrre JSON valido.")
T("E08", "SQL nelle applicazioni", 2, "f4", 1, "M", "D19 E04", "Collegare l'app al database con query parametrizzate.",
  "Saper salvare e leggere dati dall'app senza rischi di SQL injection.")
T("E09", "SQLite e introduzione a PostgreSQL", 2, "f4", 1.5, "M", "E08", "Database in un file per partire, database server per crescere.",
  "Saper scegliere tra SQLite e PostgreSQL.", res=["sqlite", "postgres"])
T("E10", "Autenticazione", 2, "f4", 1.5, "M", "E04 F06", "Login, sessioni, password salvate con hash.",
  "Saper aggiungere un login sicuro a un'app.")
T("E13", "Git nei progetti", 2, "f4", 1, "M", "D14", "Branch, pull request, revisione del codice, gitignore.",
  "Saper lavorare su una funzionalità in un branch e unirla.", res=["progit"])
T("E15", "Debugging delle applicazioni", 2, "f4", 0.5, "M", "D13", "Log dell'app, strumenti del browser, errori lato server.",
  "Saper capire se un errore nasce nel browser o sul server.")
T("E18", "Applicazioni web responsive", 2, "f4", 1.5, "M", "E03", "Layout che si adattano a telefono e computer.",
  "Saper rendere usabile un'app da smartphone.", res=["mdn"])
T("E11", "Gestione utenti", 2, "f5", 1.5, "M", "E10", "Ruoli, permessi, recupero password.", "Saper gestire utenti con ruoli diversi.", track="dev")
T("E12", "Sicurezza delle applicazioni", 3, "f5", 2.5, "A", "E10 F15", "OWASP Top 10 dal lato di chi sviluppa: validazione, autorizzazioni, segreti.",
  "Saper correggere le vulnerabilità più comuni nel proprio codice.", res=["owasp-top10", "portswigger"], track="dev")
T("E14", "Testing", 2, "f5", 2.5, "M", "D11", "Test automatici con pytest: unitari e di integrazione.", "Saper scrivere test che proteggono il codice dai regressi.", track="dev")
T("E16", "Deployment", 2, "f5", 2.5, "M", "E04 I03", "Portare l'app online: ambienti, variabili d'ambiente, container.", "Saper pubblicare un'app su un servizio di hosting.", track="dev")
T("E17", "Hosting", 2, "f5", 1.5, "M", "E16", "Hosting statico, servizi gestiti, server virtuali: costi e limiti.", "Saper scegliere dove ospitare un progetto.", res=["github-pages"], track="dev")
T("E19", "Progressive Web App", 3, "f5", 3, "M", "E18", "App web installabili e offline: manifest, service worker, archiviazione locale (come questa Accademia).",
  "Saper trasformare un'app web in un'app installabile.", res=["mdn"], track="dev")
T("E20", "Frontend: approfondimento", 2, "f5", 6, "M", "E03", "Componenti, stato, chiamate alle API, accessibilità.", "Saper costruire interfacce ordinate e accessibili.", res=["mdn"], track="dev")
T("E21", "Progettare un'applicazione", 3, "f5", 4, "M", "E05 E07", "Dai requisiti allo schema dei dati e delle API, prima di scrivere codice.",
  "Saper scrivere un documento di progetto di una pagina.", track="dev")

# ---------------------------------------------------------------- F · Cybersecurity
T("F01", "Principi CIA", 0, "f2", 0.5, "A", "", "Riservatezza, integrità, disponibilità: il criterio per valutare ogni rischio.",
  "Saper classificare un incidente secondo la triade CIA.", res=["thm-presec"])
T("F04", "Phishing", 1, "f2", 1, "A", "F01", "Riconoscere e segnalare messaggi fraudolenti: il rischio numero uno in azienda.",
  "Saper analizzare un'e-mail sospetta e spiegare all'utente cosa fare.")
T("F02", "Minacce e vulnerabilità", 1, "f3", 1, "A", "F01", "Minaccia, vulnerabilità, rischio; CVE e gravità.",
  "Saper distinguere minaccia, vulnerabilità e rischio con un esempio.")
T("F03", "Malware", 1, "f3", 1, "A", "F02", "Virus, worm, trojan, ransomware, infostealer: come entrano e come si contengono.",
  "Saper descrivere la risposta corretta a un PC infetto in azienda.")
T("F05", "Hash e crittografia", 1, "f3", 2, "A", "F01", "Hash, cifratura simmetrica e asimmetrica, firme digitali.",
  "Saper spiegare la differenza tra hash e cifratura con esempi.")
T("F06", "Autenticazione", 1, "f3", 1, "A", "F05", "Fattori di autenticazione, MFA, accesso singolo (SSO).", "Saper spiegare perché la MFA blocca gran parte degli attacchi alle password.")
T("F07", "Password e credenziali", 1, "f3", 1, "A", "F06", "Password manager, passphrase, riuso delle password, credenziali di servizio.",
  "Saper impostare una politica di password sensata.")
T("F08", "Firewall e segmentazione", 2, "f3", 1, "A", "B18", "Il firewall come strumento di sicurezza: segmentare per limitare i danni.",
  "Saper proporre una segmentazione di base per un piccolo ufficio.")
T("F09", "Sicurezza delle reti", 2, "f4", 1.5, "M", "F08 B17", "Attacchi di rete comuni (ARP spoofing, sniffing) e contromisure.", "Saper proteggere una piccola rete dagli attacchi più comuni.")
T("F10", "Analisi dei log", 2, "f4", 2.5, "A", "C29 C09", "Accessi falliti, eventi sospetti, correlazione nel tempo.",
  "Saper trovare in un log i segni di un tentativo di intrusione.")
T("F11", "Sicurezza di Windows e Linux", 2, "f4", 2.5, "A", "C31 C14", "Hardening: aggiornamenti, privilegi minimi, servizi inutili, registrazione degli eventi.",
  "Saper applicare una lista di controllo di hardening.")
T("F12", "Nmap", 2, "f4", 2, "M", "B13", "Scoprire host, porte e servizi — solo sulle tue reti di laboratorio.", "Saper interpretare l'output di una scansione Nmap.", res=["thm"])
T("F13", "Wireshark per la sicurezza", 2, "f4", 1, "M", "B23", "Riconoscere traffico in chiaro, scansioni e anomalie in una cattura.", "Saper trovare una credenziale in chiaro in una cattura di laboratorio.", res=["wireshark-guide"])
T("F14", "Burp Suite", 2, "f4", 1.5, "M", "B14", "Intercettare e modificare le richieste HTTP verso applicazioni di laboratorio.",
  "Saper intercettare e modificare una richiesta in un laboratorio PortSwigger.", res=["portswigger"])
T("F15", "OWASP Top 10", 2, "f4", 2, "A", "F14 B14", "I dieci rischi principali delle applicazioni web (edizione 2025).",
  "Saper spiegare e riconoscere i primi cinque rischi.", res=["owasp-top10", "portswigger"])
T("F24", "Laboratori introduttivi di cybersecurity", 1, "f4", 6, "M", "F01", "Stanze guidate su TryHackMe per mettere insieme reti, Linux e sicurezza.",
  "Saper completare in autonomia stanze di livello facile.", res=["thm", "thm-presec"])
T("F16", "Web security (laboratori)", 3, "f5", 10, "A", "F15", "SQL injection, XSS, controllo degli accessi sui laboratori PortSwigger.",
  "Saper sfruttare e correggere le vulnerabilità web più comuni in laboratorio.", res=["portswigger"], track="cyber")
T("F17", "SIEM", 3, "f5", 4, "A", "F10", "Raccogliere e correlare i log in un unico sistema: il lavoro dell'analista SOC.", "Saper scrivere una ricerca che trova un evento sospetto.", track="cyber")
T("F18", "Incident response", 3, "f5", 4, "A", "F17 F03", "Preparazione, identificazione, contenimento, eradicazione, ripristino, lezioni apprese.",
  "Saper gestire un incidente simulato seguendo le fasi.", track="cyber")
T("F19", "MITRE ATT&CK", 2, "f5", 1.5, "M", "F17", "Il catalogo delle tecniche degli attaccanti e come si usa per difendersi.", "Saper mappare un attacco sulle tecniche ATT&CK.", res=["mitre"], track="cyber")
T("F20", "Penetration testing", 3, "f5", 12, "A", "F12 F16", "Metodologia: ricognizione, scansione, sfruttamento, escalation, report — solo su sistemi autorizzati.",
  "Saper svolgere un test completo su una macchina di laboratorio.", res=["htb-academy", "thm"], track="cyber")
T("F21", "Report professionali", 3, "f5", 2, "A", "F20", "Scrivere un report chiaro: sintesi per il cliente, dettagli tecnici, rimedi.", "Saper scrivere un report che un responsabile non tecnico capisce.", track="cyber")
T("F22", "Laboratori TryHackMe e Hack The Box", 3, "f5", 12, "A", "F20", "Macchine e percorsi di difficoltà crescente, con appunti e writeup.",
  "Saper risolvere macchine di livello facile e medio con un metodo.", res=["thm", "htb-academy"], track="cyber")
T("F23", "Preparazione a una certificazione pratica", 3, "f5", 8, "M", "F22", "Ripasso mirato e simulazioni d'esame per una certificazione pratica entry-level.",
  "Saper affrontare un esame pratico di 24–48 ore con un piano.", track="cyber")

# ---------------------------------------------------------------- G · Intelligenza artificiale
T("G07", "Usare un modello oppure addestrarlo", 0, "f4", 0.5, "A", "", "Due strade diverse: usare modelli esistenti tramite API, o addestrare un modello tuo sui dati.",
  "Saper spiegare la differenza e quando serve ciascuna strada.")
T("G01", "Matematica di base per l'informatica", 1, "f4", 2, "M", "", "Percentuali, potenze, logaritmi, funzioni, notazione: il minimo per leggere i grafici e le formule.",
  "Saper interpretare un grafico e una formula semplice.", res=["khan-it"])
T("G06", "Usare API web da Python", 1, "f4", 1.5, "A", "D07 B14", "Richieste HTTP da codice, chiavi API, JSON, limiti e costi.", "Saper chiamare un'API e usarne la risposta.")
T("G08", "Cos'è il machine learning", 1, "f4", 1, "M", "G07", "Imparare dai dati invece di scrivere regole: esempi concreti.", "Saper dire se un problema si risolve meglio con regole o con il machine learning.", res=["kaggle"])
T("G15", "Modelli linguistici", 1, "f4", 1, "M", "G08", "Come funzionano a grandi linee gli LLM: previsione del testo, addestramento, limiti.", "Saper spiegare perché un LLM può sbagliare con sicurezza.")
T("G16", "Token ed embedding", 2, "f4", 1, "M", "G15", "Come il testo diventa numeri: token, contesto, vettori di significato.", "Saper stimare il costo di una richiesta in token.")
T("G17", "LLM: capacità e limiti", 1, "f4", 0.5, "A", "G15", "Allucinazioni, conoscenza datata, privacy dei dati inviati.", "Saper decidere quando non fidarsi della risposta di un modello.")
T("G18", "Prompt engineering", 1, "f4", 1.5, "A", "G17", "Istruzioni chiare, esempi, formato richiesto, verifica dell'output.", "Saper scrivere un prompt che dà risultati ripetibili.", res=["claude-docs"])
T("G19", "API di modelli AI", 2, "f4", 2.5, "A", "G06 G18", "Chiamare un modello da Python: messaggi, parametri, costi, gestione degli errori.",
  "Saper costruire un piccolo chatbot da terminale.", res=["claude-docs", "openai-docs", "gemini-docs"])
T("G02", "Algebra lineare introduttiva", 1, "f5", 3, "M", "G01", "Vettori, matrici, prodotto: la lingua dei modelli.", "Saper fare a mano un prodotto tra matrici piccole.", res=["khan-it"], track="ai")
T("G03", "Probabilità e statistica", 1, "f5", 3, "M", "G01", "Media, varianza, distribuzioni, probabilità condizionata.", "Saper descrivere un insieme di dati con le statistiche giuste.", res=["khan-it"], track="ai")
T("G04", "Manipolazione dei dati", 2, "f5", 2.5, "A", "D09 D10", "pandas: leggere, pulire, filtrare e raggruppare tabelle.", "Saper preparare un CSV disordinato per un'analisi.", res=["pandas", "kaggle"], track="ai")
T("G05", "Dati e database per l'AI", 2, "f5", 0.5, "M", "D19", "Dove stanno i dati di un progetto AI e come si interrogano.", "Saper estrarre da un database i dati per un modello.", track="ai")
T("G09", "Apprendimento supervisionato e non", 1, "f5", 1, "M", "G08", "Con etichette o senza: classificazione, regressione, clustering.", "Saper classificare un problema nel tipo di apprendimento giusto.", res=["kaggle"], track="ai")
T("G10", "Training e test", 1, "f5", 1, "A", "G09", "Dividere i dati, misurare su dati mai visti, metriche.", "Saper valutare un modello in modo onesto.", res=["sklearn"], track="ai")
T("G11", "Overfitting", 2, "f5", 0.5, "A", "G10", "Quando il modello impara a memoria invece di generalizzare.", "Saper riconoscere l'overfitting dai risultati.", track="ai")
T("G12", "Modelli predittivi", 2, "f5", 4, "M", "G10 G04", "Regressione e classificazione con scikit-learn.", "Saper addestrare e valutare un modello semplice.", res=["sklearn", "kaggle"], track="ai")
T("G20", "RAG e ricerca documentale", 3, "f5", 5, "A", "G16 G19", "Far rispondere un modello usando i tuoi documenti: indicizzazione, recupero, citazioni.",
  "Saper costruire un assistente che risponde citando i documenti.", track="ai")
T("G21", "Vector database", 3, "f5", 2, "M", "G20", "Archivi di embedding per la ricerca per significato.", "Saper scegliere e usare un archivio vettoriale semplice.", track="ai")
T("G22", "Agenti AI", 3, "f5", 4, "M", "G19", "Modelli che usano strumenti e fanno più passi; controllo e limiti.", "Saper costruire un agente con due strumenti e regole di sicurezza.", track="ai")
T("G23", "Automazioni intelligenti", 2, "f5", 3, "M", "G19", "Collegare un modello a e-mail, fogli, file per automatizzare un compito.", "Saper automatizzare un compito reale con verifica umana.", track="ai")
T("G24", "Valutazione e sicurezza dei sistemi AI", 3, "f5", 3, "A", "G20", "Misurare la qualità delle risposte, prompt injection, dati sensibili.", "Saper testare un assistente AI contro errori e abusi.", track="ai")
T("G25", "Deployment e costi di esecuzione", 3, "f5", 2, "M", "G19", "Pubblicare un'app AI e tenerne sotto controllo i costi.", "Saper stimare il costo mensile di un'app AI.", track="ai")
T("G13", "Reti neurali", 3, "f6", 4, "B", "G12 G02", "Neuroni artificiali, strati, addestramento con discesa del gradiente.", "Saper addestrare una piccola rete neurale.")
T("G14", "Deep learning", 4, "f6", 8, "B", "G13", "Reti profonde per immagini e testo, uso della GPU, fine-tuning.", "Saper adattare un modello pre-addestrato a un compito nuovo.")

# ---------------------------------------------------------------- H · Embedded e IoT
T("H01", "Elettronica digitale", 1, "f4", 1.5, "M", "", "Livelli logici, porte logiche, resistenze di pull-up: dall'elettrotecnica che conosci al digitale.",
  "Saper leggere uno schema digitale semplice.")
T("H02", "Segnali analogici e digitali", 1, "f4", 0.5, "M", "H01", "Tensioni continue e valori discreti; conversione analogico-digitale.", "Saper leggere un sensore analogico e interpretarne il valore.")
T("H03", "Microcontrollori", 1, "f4", 1, "M", "H01", "Un piccolo computer su un chip: memoria, ingressi, uscite.", "Saper scegliere un microcontrollore per un progetto.")
T("H04", "Arduino", 1, "f4", 2.5, "M", "H03 D05", "Ambiente di sviluppo, primo programma, alimentazione e collegamenti sicuri.", "Saper programmare un Arduino per leggere un ingresso e comandare un'uscita.", res=["arduino"])
T("H05", "ESP32", 2, "f4", 2.5, "M", "H04", "Microcontrollore con Wi-Fi e Bluetooth: il cuore dei progetti IoT.", "Saper collegare un ESP32 al Wi-Fi.", res=["esp-idf", "arduino"])
T("H06", "GPIO", 1, "f4", 1, "M", "H04", "Piedini di ingresso e uscita, livelli di tensione, protezione.", "Saper collegare pulsanti e LED in sicurezza.", res=["arduino"])
T("H07", "Sensori", 1, "f4", 1.5, "M", "H06", "Temperatura, umidità, luce, movimento: leggere e calibrare.", "Saper leggere un sensore e filtrare i valori anomali.", res=["arduino"])
T("H08", "Attuatori", 1, "f4", 1, "M", "H06", "Relè, motori, servomotori: comandare carichi con le giuste protezioni.", "Saper comandare un relè in sicurezza.")
T("H09", "PWM", 2, "f4", 0.5, "M", "H06", "Modulazione a larghezza d'impulso per luminosità e velocità.", "Saper regolare la luminosità di un LED con il PWM.")
T("H10", "Comunicazione seriale", 1, "f4", 0.5, "M", "H04", "Monitor seriale, baud rate, messaggi di debug.", "Saper usare il monitor seriale per capire cosa fa il programma.")
T("H11", "I2C", 2, "f5", 1.5, "M", "H10", "Bus a due fili con indirizzi: sensori e display.", "Saper collegare due dispositivi I2C sullo stesso bus.", track="embedded")
T("H12", "SPI", 2, "f5", 1, "M", "H10", "Bus veloce per display e memorie.", "Saper collegare un dispositivo SPI.", track="embedded")
T("H13", "UART", 2, "f5", 0.5, "M", "H10", "Comunicazione seriale tra dispositivi.", "Saper far parlare due schede via UART.", track="embedded")
T("H14", "C e C++ embedded", 2, "f5", 5, "A", "D16", "Memoria limitata, tipi a dimensione fissa, interrupt, macchine a stati.", "Saper scrivere firmware non bloccante.", track="embedded")
T("H15", "Firmware", 3, "f5", 3, "M", "H14", "Struttura del firmware, aggiornamenti via rete (OTA), versioni.", "Saper aggiornare un dispositivo a distanza in modo sicuro.", res=["esp-idf"], track="embedded")
T("H16", "Debugging hardware e software", 2, "f5", 2, "M", "H14", "Multimetro, oscilloscopio, log seriali: isolare un guasto misto.", "Saper capire se un problema è nel circuito o nel codice.", track="embedded")
T("H17", "IoT", 2, "f5", 1.5, "M", "H05", "Dispositivi connessi: architettura, cloud, consumi.", "Saper progettare l'architettura di un sistema IoT semplice.", track="embedded")
T("H18", "MQTT", 2, "f5", 2.5, "M", "H17 B13", "Pubblicazione e sottoscrizione di messaggi tra dispositivi e server.", "Saper inviare dati da un ESP32 a un broker MQTT.", res=["mqtt"], track="embedded")
T("H19", "Collegamento a server e API", 2, "f5", 2.5, "M", "H18 E05", "Inviare dati a un'applicazione e ricevere comandi.", "Saper mostrare in un'app web i dati di un sensore.", track="embedded")
T("H20", "Sicurezza dei dispositivi IoT", 3, "f5", 2.5, "A", "H19 F02", "Password di fabbrica, aggiornamenti, cifratura delle comunicazioni.", "Saper elencare e applicare le difese essenziali di un dispositivo IoT.", track="embedded")
T("H21", "Dal prototipo al prodotto", 3, "f5", 3, "M", "H17", "Alimentazione, contenitore, consumi, affidabilità e norme di sicurezza elettrica.", "Saper portare un prototipo su una scheda montata in un contenitore.", track="embedded")

# ---------------------------------------------------------------- I · Sistemistica e cloud
T("I02", "Virtualizzazione", 1, "f0", 0.75, "A", "", "Macchine virtuali, hypervisor, snapshot: il laboratorio di ogni informatico.",
  "Saper creare e ripristinare una macchina virtuale.", res=["virtualbox"])
T("I01", "Server: cos'è e cosa fa", 0, "f2", 0.5, "M", "", "Servizi, disponibilità, hardware dedicato e virtuale.", "Saper spiegare cosa fa un server in un piccolo ufficio.")
T("I05", "Backup", 1, "f2", 1, "A", "C02", "La regola 3-2-1, backup completi e incrementali, prove di ripristino.", "Saper impostare e verificare un backup.")
T("I03", "Docker", 2, "f3", 3.5, "M", "C24", "Container, immagini, volumi, docker compose.", "Saper avviare un servizio in container con i dati persistenti.", res=["docker"])
T("I04", "Reti aziendali", 2, "f3", 1.5, "M", "B17 B18", "Architettura tipica: LAN per reparti, server, Wi-Fi ospiti, DMZ.", "Saper disegnare la rete di una piccola azienda.")
T("I08", "Cloud computing", 1, "f3", 1, "M", "I01", "IaaS, PaaS, SaaS; costi e responsabilità condivisa.", "Saper dire cosa gestisce il cliente e cosa il fornitore cloud.", res=["ms-learn"])
T("I10", "Amministrazione remota", 2, "f3", 1, "M", "C26 C12", "SSH, desktop remoto, strumenti di gestione centralizzata.", "Saper amministrare più macchine a distanza in sicurezza.")
T("I06", "Active Directory avanzato", 3, "f5", 4, "A", "C14", "Unità organizzative, criteri di gruppo, deleghe, replica.", "Saper applicare criteri di gruppo a reparti diversi.", res=["ms-learn"], track="sys")
T("I07", "Microsoft Azure introduttivo", 2, "f5", 4, "M", "I08", "Macchine virtuali, reti e identità nel cloud Microsoft.", "Saper creare e mettere in sicurezza una VM nel cloud.", res=["ms-learn"], track="sys")
T("I09", "Linux server: servizi di rete", 3, "f5", 5, "A", "C31", "Server web, DNS e DHCP su Linux; certificati.", "Saper mettere in servizio un server web con HTTPS.", res=["ubuntu-server"], track="sys")
T("I11", "Monitoraggio", 2, "f5", 2.5, "M", "C29", "Metriche, soglie, allarmi: accorgersi dei problemi prima degli utenti.", "Saper impostare un allarme su disco pieno.", track="sys")
T("I12", "Automazione", 3, "f5", 4, "M", "C27 C32", "Script e strumenti per configurare molte macchine nello stesso modo.", "Saper automatizzare la configurazione di un nuovo PC o server.", track="sys")
T("I14", "Sicurezza delle infrastrutture", 3, "f5", 3, "A", "F11", "Privilegi minimi, segmentazione, patch, backup immutabili.", "Saper valutare la sicurezza di un'infrastruttura piccola.", track="sys")
T("I15", "Preparazione a una certificazione", 3, "f5", 15, "M", "B21 C14", "Studio mirato per una certificazione di reti o sistemi (per esempio CCNA di Cisco o una certificazione Microsoft).",
  "Saper affrontare l'esame con simulazioni superate.", res=["netacad", "ms-learn"], track="sys")
T("I13", "CI/CD introduttivo", 3, "f6", 3, "B", "E13", "Test e pubblicazione automatici a ogni modifica del codice.", "Saper impostare una pipeline che esegue i test.")

# ---------------------------------------------------------------- L · Carriera
T("L00", "Metodo di studio e uso dell'accademia", 0, "f0", 0.5, "A", "", "Come si impara davvero con poco tempo: richiamo attivo, ripasso dilazionato, pratica.",
  "Saper organizzare il proprio weekend di studio.")
T("L01", "Come diventare tecnico informatico", 0, "f1", 1, "A", "", "I ruoli d'ingresso (helpdesk, IT support, tecnico, sistemista junior) e cosa fanno davvero.",
  "Saper descrivere i ruoli junior e le competenze richieste.", res=["roadmap-sh"])
T("L02", "Come lavorare nell'helpdesk", 1, "f2", 2.5, "A", "L01", "Ticket, priorità, SLA, livelli di supporto, comunicazione con l'utente.", "Saper gestire un ticket dall'apertura alla chiusura.")
T("L03", "Come preparare un CV IT", 1, "f2", 1.5, "A", "L01", "Struttura, competenze, progetti, come valorizzare l'esperienza da elettricista.", "Saper scrivere un CV di una pagina per un ruolo junior.", res=["europass"])
T("L04", "Come affrontare colloqui tecnici", 1, "f2", 1.5, "A", "L03", "Domande tipiche, ragionare ad alta voce, cosa dire quando non sai.", "Saper rispondere a 10 domande tecniche tipiche.")
T("L05", "Come creare un portfolio", 1, "f2", 1, "A", "D14", "Progetti scelti, README chiari, immagini e risultati.", "Saper presentare tre progetti in modo convincente.", res=["github-pages"])
T("L06", "Come usare GitHub professionalmente", 1, "f2", 0.5, "M", "D14", "Profilo, repository fissati, commit leggibili.", "Saper rendere il profilo GitHub una vetrina.")
T("L07", "Come trovare opportunità junior", 1, "f2", 1, "A", "L01", "Portali, agenzie, aziende di assistenza IT, LinkedIn, contatti diretti.", "Saper costruire una lista di 30 aziende a cui candidarsi.")
T("L08", "Come leggere gli annunci di lavoro", 1, "f2", 0.5, "A", "L07", "Requisiti indispensabili e desiderati, sigle, tipi di contratto e retribuzione.", "Saper capire se un annuncio è adatto a te.")
T("L09", "Come valutare le competenze richieste", 1, "f2", 0.5, "M", "L08", "Confrontare le tue competenze con quelle richieste e colmare i vuoti.", "Saper creare un piano per una competenza mancante.")
T("L10", "Come crescere verso ruoli specializzati", 2, "f4", 1, "M", "L01", "Dall'helpdesk a sistemista, analista di sicurezza, sviluppatore: percorsi realistici.", "Saper tracciare il proprio prossimo passo di carriera.", res=["roadmap-sh"])
T("L18", "Scegliere la specializzazione", 2, "f4", 1, "A", "L10", "Confrontare i quattro moduli esplorativi: risultati, motivazione, mercato.", "Saper motivare per iscritto la scelta del percorso.")
T("L11", "Come lavorare da remoto", 2, "f5", 1, "M", "L02", "Strumenti, organizzazione, comunicazione e limiti del lavoro a distanza.", "Saper organizzare una giornata di lavoro da remoto.")
T("L13", "Problemi che possono diventare prodotti", 2, "f5", 1.5, "M", "L01", "Osservare i problemi ricorrenti (anche nel tuo vecchio lavoro) come possibili prodotti.", "Saper descrivere un problema concreto e chi lo pagherebbe per risolverlo.")
T("L19", "Candidature mirate e colloqui", 2, "f5", 1.5, "A", "L04", "Candidarsi a ruoli specializzati con il portfolio della Fase 5.", "Saper adattare CV e portfolio a un annuncio specifico.")
T("L12", "Come diventare consulente", 3, "f6", 2, "B", "L11", "Partita IVA, contratti, tariffe: aspetti da verificare con un commercialista.", "Saper valutare pro e contro della consulenza rispetto al lavoro dipendente.")
T("L14", "Creare un piccolo prodotto software", 3, "f6", 3, "B", "L13", "Dal prototipo alla prima versione usata da persone reali.", "Saper definire il prodotto minimo per una prima prova.")
T("L15", "Validare un'idea commerciale", 3, "f6", 2, "B", "L13", "Parlare con i potenziali clienti prima di costruire.", "Saper verificare con 10 interviste se un problema è reale.")
T("L16", "Costi, prezzi e margini", 2, "f6", 2, "B", "L15", "Calcolare costi fissi e variabili, prezzo e margine.", "Saper fare un calcolo di sostenibilità su un foglio.")
T("L17", "Vendere un prodotto digitale", 3, "f6", 2, "B", "L16", "Canali, pagamenti, aspetti fiscali da verificare, assistenza ai clienti.", "Saper descrivere come un cliente scopre, compra e usa il prodotto.")

TOPICS = _topics

# Ordine di studio del sabato, fase per fase (gli argomenti già coperti da lezioni complete sono esclusi automaticamente).
STUDY_ORDER = {
    "f0": [],
    "f1": ["A01", "A02", "B16", "B24", "C01", "C02", "A03", "A04", "C23", "B25", "C32", "D06", "A07", "B23", "C26", "L01", "VERIFY-f1"],
    "f2": ["F01", "F04", "L02", "A05", "A06", "A09", "A11", "A12", "A13", "A14", "C07", "C08", "C04", "D07", "D08", "D10", "D09", "D11", "D13",
           "D14", "C12", "I01", "I05", "C13", "C14", "C15", "D15", "D19", "E07", "L03", "L04", "L05", "L06", "L07", "L08", "L09", "VERIFY-f2"],
    "f3": ["C06", "C24", "C29", "C30", "C31", "C27", "D20", "D17", "F02", "F03", "F05", "F06", "F07", "B15", "B17", "B18", "F08", "B19", "B20", "B21", "I03", "I04", "I08", "I10", "VERIFY-f3"],
    "f4": ["F24", "F12", "F13", "F09", "F10", "F11", "F14", "F15", "D18", "E01", "E02", "E03", "E06", "E04", "E05", "E08", "E09", "E10", "E13", "E15", "E18", "D12",
           "D16", "H01", "H02", "H03", "H04", "H06", "H07", "H08", "H09", "H10", "H05", "A08", "A10", "A15", "G07", "G01", "G06", "G08", "G15", "G16", "G17", "G18", "G19", "L10", "L18"],
    "f5_start": ["L11", "L13"],
    "f5_end": ["L19", "VERIFY-f5"],
    "tracks": {
        "sys": ["I06", "I07", "I09", "I11", "I12", "I14", "I15"],
        "cyber": ["F16", "F17", "F18", "F19", "F20", "F21", "F22", "F23"],
        "dev": ["E21", "E20", "E11", "E12", "E14", "E19", "E16", "E17", "D21"],
        "ai": ["G02", "G03", "G04", "G05", "G09", "G10", "G11", "G12", "G20", "G21", "G22", "G23", "G24", "G25"],
        "embedded": ["H11", "H12", "H13", "H14", "H15", "H16", "H17", "H18", "H19", "H20", "H21"],
    },
}

# Verifiche di fine fase (attività del sabato, 60 minuti)
VERIFY = {
    "f1": dict(title="Verifica di fine Fase 1: rifai il test di conoscenze", ref="quiz:test-conoscenze", type="test",
               detail="Senza aiuti. Obiettivo: almeno 85%. A dicembre 2026, su un test simile, eri al 45%."),
    "f2": dict(title="Verifica di fine Fase 2: autovalutazione helpdesk", url="#/roadmap?tab=fasi&phase=f2", type="practice",
               detail="Per ogni argomento della fase: spiegalo a voce in 2 minuti e aggiorna lo stato nella Roadmap."),
    "f3": dict(title="Verifica di fine Fase 3: autovalutazione sistemi e sicurezza", url="#/roadmap?tab=fasi&phase=f3", type="practice",
               detail="Ripassa la fase, rifai le schede più difficili, aggiorna lo stato degli argomenti."),
    "f5": dict(title="Verifica finale del percorso", url="#/stats", type="practice",
               detail="Rifai il test di conoscenze, confronta le statistiche con dicembre 2026 e aggiorna il CV."),
}

# Pratica e progetti della domenica (60 minuti), fase per fase
PRACTICE_ORDER = {
    "f1": ["P02", "PR-bandit", "P03", "P04", "P05"],
    "f2": ["P01", "P06", "P07", "P08"],
    "f3": ["P09", "P10", "P11"],
    "f4": ["P12", "P13", "P14", "P15"],
    "f5_start": [],
    "f5_end": [],
    "tracks": {
        "sys": ["P22", "PR-netlab"],
        "cyber": ["PR-labs", "P16"],
        "dev": ["P17"],
        "ai": ["P18", "P19"],
        "embedded": ["P20", "P21"],
    },
}

PRACTICE = {
    "PR-bandit": dict(title="Pratica: Bandit livelli 12–20", hours=2, ref="topic:C28", detail="Un livello alla volta, con appunti. Obiettivo della Fase 1: livello 20."),
    "PR-labs": dict(title="Pratica: laboratori TryHackMe e Hack The Box", hours=12, ref="topic:F22", detail="Una macchina o una stanza alla volta, con writeup nei tuoi appunti."),
    "PR-netlab": dict(title="Pratica: laboratori di rete in Packet Tracer", hours=4, ref="topic:B21", detail="Scenari di routing e VLAN per la certificazione."),
}
