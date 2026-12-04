"""I primi 12 weekend, pianificati nel dettaglio (dal 5 dicembre 2026 al 21 febbraio 2027).
Sabato: lezione (60') + esercizi e laboratorio (90'); la verifica (30') è una routine fissa.
Domenica: pratica (60'); ripasso (45') e progressi (15') sono routine fisse.
Il weekend 4 (26-27 dicembre) è di recupero.
"""

def W(week, lesson, lesson_title, lab_title, lab_at, sun):
    return dict(week=week, lesson=lesson, lesson_title=lesson_title, lab_title=lab_title, lab_at=lab_at, sun=sun)


DETAILED = [
    W(1, "l01", "Lezione 1 · Il laboratorio: macchine virtuali e Ubuntu", "Laboratorio: installa VirtualBox e Ubuntu 26.04 LTS", "laboratorio",
      dict(type="test", ref="quiz:posizionamento-hardware", title="Test di posizionamento: hardware e Windows",
           detail="Senza aiuti. Con almeno l'80% gli argomenti hardware di base risultano già consolidati e il calendario li salta.")),
    W(2, "l02", "Lezione 2 · Il terminale Linux e la struttura delle cartelle", "Laboratorio: navigazione e primo accesso a Bandit", "laboratorio",
      dict(type="practice", ref="lesson:l02", at="bandit-livelli-1-3", title="Pratica: Bandit livelli 1–3", detail="Un livello alla volta: annota comando e ragionamento.")),
    W(3, "l03", "Lezione 3 · Come comunicano i dispositivi: reti, OSI e TCP/IP", "Laboratorio: la prima rete in Packet Tracer", "laboratorio",
      dict(type="practice", ref="lesson:l03", at="wireshark-la-tua-prima-cattura", title="Pratica: Wireshark, la tua prima cattura", detail="Installa Wireshark sul PC e osserva i livelli di un ping.")),
    W(5, "l04", "Lezione 4 · Indirizzi IP, subnet mask e gateway", "Laboratorio: due reti collegate da un router", "laboratorio",
      dict(type="test", ref="quiz:pratica-subnetting", title="Allenamento: 12 esercizi di subnetting", detail="Prima in modalità allenamento, poi rifallo senza aiuti.")),
    W(6, "l05", "Lezione 5 · Linux: file, testo, pipe e redirezione", "Laboratorio: organizza file e analizza un log", "laboratorio",
      dict(type="practice", ref="lesson:l05", at="bandit-livelli-4-7", title="Pratica: Bandit livelli 4–7", detail="Usa i suggerimenti progressivi solo se resti bloccato più di 15 minuti.")),
    W(7, "l06", "Lezione 6 · DHCP, DNS, ARP, NAT e il metodo di diagnosi", "Laboratorio: diagnosi di rete sul tuo PC", "laboratorio",
      dict(type="test", ref="quiz:pratica-diagnosi", title="Allenamento: diagnosi guasti, 8 scenari", detail="Ragiona a livelli e usa ogni indizio dello scenario.")),
    W(8, "l07", "Lezione 7 · Dalla logica a Python: variabili, tipi e operatori", "Laboratorio: i primi programmi Python", "laboratorio",
      dict(type="practice", ref="lesson:l07", at="esercizi-autonomi", title="Pratica: esercizi autonomi di Python", detail="Scrivi il codice prima di aprire suggerimenti e soluzioni.")),
    W(9, "l08", "Lezione 8 · Linux: utenti, gruppi, permessi e sudo", "Laboratorio: utenti e cartella condivisa", "laboratorio",
      dict(type="practice", ref="lesson:l08", at="bandit-livelli-8-11", title="Pratica: Bandit livelli 8–11", detail="Livelli che usano sort, uniq, strings e base64.")),
    W(10, "l09", "Lezione 9 · TCP, UDP, porte, HTTP e HTTPS", "Laboratorio: Wireshark, handshake e HTTP", "laboratorio",
      dict(type="practice", ref="lesson:l09", at="wireshark-dns-e-https", title="Pratica: Wireshark, DNS e HTTPS", detail="Confronta una pagina in HTTP e una in HTTPS.")),
    W(11, "l10", "Lezione 10 · Windows da amministratore: processi, servizi, eventi, CMD e PowerShell", "Laboratorio: diagnosi di un PC lento", "laboratorio",
      dict(type="practice", ref="lesson:l10", at="powershell-il-tuo-primo-report", title="Pratica: PowerShell, il tuo primo report", detail="Un report di sistema salvato in un file di testo.")),
    W(12, "l11", "Lezione 11 · Python: condizioni e cicli", "Laboratorio: calcolatore di host con menu", "laboratorio",
      dict(type="test", ref="quiz:verifica-blocco-1", title="Verifica di fine blocco 1", detail="Riassume le lezioni 1–11. Obiettivo: almeno 70%, poi rifalla tra un mese.")),
]

RECOVERY_WEEKS = [4, 13]  # poi uno ogni 7 weekend dal 13
RECOVERY_EVERY = 7
SUMMER = ("06-15", "09-14")
MATURITA_FROM = "2029-05-15"
